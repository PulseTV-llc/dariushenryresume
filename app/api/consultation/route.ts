import { createHmac } from 'node:crypto';
import { NextResponse } from 'next/server';
import { PRIVACY_VERSION, validateConsultation } from '@/lib/business/consultation';
import { notify } from '@/lib/business/email';
import { callerIp, verifyTurnstile } from '@/lib/mobile-gateway/server';
import { StoreError, rpc } from '@/lib/store/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 20_000;
const refuse = (error: string, status: number, extra: object = {}) => NextResponse.json({ error, ...extra }, { status });

/**
 * A consultation request. Checks where it came from, drops bots (hidden field, optional Turnstile), validates it, and
 * saves it through public.marketing_consulting_submit, which only this server may call (service role key). That
 * function validates again, applies the rate limits and ignores a form sent twice. Then the emails go out.
 *
 * Every accepted request gets the same answer, {ok: true}: never an id, nor whether we already know the prospect.
 * Logs never contain anything the visitor typed.
 */
export async function POST(req: Request) {
  // JSON only, from this site only: another website cannot post this form through a visitor's browser.
  if (!(req.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) return refuse('bad_request', 415);
  const origin = req.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* "null" or malformed */ }
    if (host !== (req.headers.get('host') ?? new URL(req.url).host)) return refuse('bad_request', 403);
  }
  let body: Record<string, unknown>;
  try {
    if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return refuse('too_large', 413);
    const raw = await req.text();
    if (Buffer.byteLength(raw) > MAX_BYTES) return refuse('too_large', 413);
    body = JSON.parse(raw);
  } catch { return refuse('bad_request', 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return refuse('bad_request', 400);

  // A filled hidden field is a bot: it gets the same answer as a person, and nothing is saved.
  if (typeof body.fax_extension === 'string' && body.fax_extension.trim() !== '') {
    console.warn('consultation.honeypot');
    return NextResponse.json({ ok: true });
  }
  const checked = validateConsultation(body);
  if (!checked.ok) return refuse('invalid', 400, { fields: checked.errors });

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    console.error('consultation.not_configured');
    return refuse('unavailable', 503);
  }
  const ip = callerIp(req);
  if (!(await verifyTurnstile(body.turnstile, ip))) return refuse('verification', 403);

  const { value } = checked;
  let saved: { id: string; result: 'created' | 'repeated' | 'duplicate' };
  try {
    saved = await rpc('marketing_consulting_submit', {
      p: { ...value, privacy_version: PRIVACY_VERSION },
      // A keyed one-way hash, used only for rate limiting. The IP address itself is never stored.
      p_client: createHmac('sha256', key).update(`consultation:${ip ?? 'unknown'}`).digest('hex').slice(0, 32),
    }, { token: key });
  } catch (e) {
    if (e instanceof StoreError && e.readable) return /Too many/.test(e.message) ? refuse('rate_limited', 429) : refuse('invalid', 400);
    console.error('consultation.save_failed', e instanceof StoreError ? `${e.status} ${e.code ?? ''}` : 'network');
    return e instanceof StoreError && e.status === 503 ? refuse('unavailable', 503) : refuse('failed', 502);
  }

  if (saved.result !== 'duplicate') {
    const detail = await notify(value, saved.id, saved.result);
    try {
      await rpc('marketing_consulting_notified', { p_lead: saved.id, p_detail: detail }, { token: key });
    } catch { console.error('consultation.notification_record_failed'); }
  }
  return NextResponse.json({ ok: true });
}
