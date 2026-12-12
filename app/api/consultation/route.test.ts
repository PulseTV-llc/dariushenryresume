import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let POST: (req: Request) => Promise<Response>;
const KEY = 'service-key-for-tests';
const calls: { url: string; headers: Record<string, string>; body: any }[] = [];
let saved: { status: number; body: unknown };
let mail: number | 'throw';

const request = (body: unknown, headers: Record<string, string> = {}) => new Request('https://www.vexaos.io/api/consultation', {
  method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { 'content-type': 'application/json', host: 'www.vexaos.io', origin: 'https://www.vexaos.io', 'x-forwarded-for': '203.0.113.7, 10.0.0.1', ...headers },
});
const form = (o: object = {}) => ({
  submission_id: '3f0c1d52-8a59-4c7e-9a55-0d4f1f2b7c11', first_name: 'Pat', last_name: 'Example', company: 'Example Cleaning', email: 'Pat@Example.com',
  industry: 'commercial-cleaning', challenges: ['ai-integration'], privacy: true, message: 'private words about our new customer portal',
  budget: 'monthly-2000', timeline: 'asap', ...o,
});
const emails = () => calls.filter((c) => c.url.includes('resend.com'));
const rpcs = () => calls.filter((c) => c.url.includes('/rpc/')).map((c) => c.url.split('/rpc/')[1]);
const production = () => Object.assign(process.env, {
  VERCEL_ENV: 'production', RESEND_API_KEY: 're_test', CONSULTATION_EMAIL_FROM: 'VexaOs <hello@example.com>',
  CONSULTATION_NOTIFY_EMAIL: 'owner@example.com', CONSULTATION_CONFIRMATION_EMAIL: 'on',
});

beforeEach(async () => {
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: KEY });
  saved = { status: 200, body: { ok: true, id: 'lead-1', result: 'created' } };
  mail = 200;
  // No test can reach the network: every fetch is answered here.
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    calls.push({ url: String(url), headers: init?.headers as Record<string, string>, body: typeof init?.body === 'string' ? JSON.parse(init.body) : Object.fromEntries(init?.body as URLSearchParams) });
    if (String(url).includes('resend.com')) { if (mail === 'throw') throw new Error('pat@example.com timed out'); return new Response('{}', { status: mail }); }
    if (String(url).includes('turnstile')) return new Response('{"success":false}');
    if (String(url).endsWith('marketing_consulting_submit')) return new Response(JSON.stringify(saved.body), { status: saved.status });
    return new Response('null');
  });
  ({ POST } = await import('./route'));
});
afterEach(() => {
  vi.restoreAllMocks(); calls.length = 0;
  for (const k of ['VERCEL_ENV', 'RESEND_API_KEY', 'CONSULTATION_EMAIL_FROM', 'CONSULTATION_NOTIFY_EMAIL', 'CONSULTATION_CONFIRMATION_EMAIL', 'TURNSTILE_SECRET_KEY']) delete process.env[k];
});

describe('POST /api/consultation: saving', () => {
  it('saves through the server-only function, with a keyed hash instead of the IP address, and answers only ok', async () => {
    const res = await POST(request(form()));
    expect([res.status, await res.json()]).toEqual([200, { ok: true }]);
    expect(rpcs()).toEqual(['marketing_consulting_submit', 'marketing_consulting_notified']);
    expect(calls[0].headers).toMatchObject({ apikey: KEY, authorization: `Bearer ${KEY}` });
    expect(calls[0].body.p).toMatchObject({ email: 'pat@example.com', challenges: ['ai-integration'], inquiry_type: 'project', timeline: 'asap', privacy_version: expect.any(String) });
    expect(calls[0].body.p_client).toMatch(/^[0-9a-f]{32}$/);
    expect(JSON.stringify(calls)).not.toContain('203.0.113.7');
  });
  it('gives the same answer for a new, a known and a repeated form, so nobody can find out who is a lead', async () => {
    for (const result of ['created', 'repeated', 'duplicate']) {
      saved.body = { ok: true, id: 'lead-1', result };
      const res = await POST(request(form()));
      expect([res.status, await res.text()]).toEqual([200, '{"ok":true}']);
    }
  });
  it('ignores fields a visitor must not set', async () => {
    await POST(request(form({ status: 'closed_won', source: 'manual', privacy_version: 'mine', id: 'x' })));
    expect(calls[0].body.p).not.toHaveProperty('status');
    expect(calls[0].body.p).not.toHaveProperty('source');
    expect(calls[0].body.p.privacy_version).not.toBe('mine');
  });
});

describe('POST /api/consultation: refusals', () => {
  it('refuses bad input, with a message per field, before anything is saved', async () => {
    const res = await POST(request(form({ email: 'nope', challenges: [], privacy: false })));
    expect(res.status).toBe(400);
    expect(Object.keys((await res.json()).fields).sort()).toEqual(['challenges', 'email', 'privacy']);
    for (const bad of ['not json', '[]', 'null', '"x"']) expect((await POST(request(bad))).status, bad).toBe(400);
    expect(calls).toEqual([]);
  });
  it('refuses other websites, other content types and oversized bodies', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await POST(request(form(), { origin: 'https://evil.example' }))).status).toBe(403);
    expect((await POST(request(form(), { origin: 'null' }))).status).toBe(403);
    expect((await POST(request(form(), { 'content-type': 'text/plain' }))).status).toBe(415);
    expect((await POST(request(form({ message: 'x'.repeat(25_000) })))).status).toBe(413);
    expect(calls).toEqual([]);
  });
  it('a bot that fills the hidden field gets the usual answer, and nothing is saved', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await POST(request(form({ fax_extension: '123' })));
    expect([res.status, await res.json(), calls.length]).toEqual([200, { ok: true }, 0]);
  });
  it('requires Turnstile once its secret is set', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    expect((await POST(request(form()))).status).toBe(403);
    expect((await POST(request(form({ turnstile: 'token' })))).status).toBe(403);
    expect(rpcs()).toEqual([]);
  });
  it('reports rate limits, database refusals, outages and missing configuration, and never logs what was typed', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const status = async (s: number, body: unknown) => { saved = { status: s, body }; return (await POST(request(form()))).status; };
    expect(await status(400, { code: 'P0001', message: 'Too many requests right now. Please try again later.' })).toBe(429);
    expect(await status(400, { code: 'P0001', message: 'Choose a business challenge.' })).toBe(400);
    expect(await status(500, { message: 'row contains (pat@example.com)' })).toBe(502);
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect((await POST(request(form()))).status).toBe(503);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/pat@example|Example Cleaning|private words/i);
  });
});

describe('POST /api/consultation: emails', () => {
  it('sends nothing outside production, even when everything is configured', async () => {
    for (const env of ['preview', 'development', undefined]) {
      production();
      if (env) process.env.VERCEL_ENV = env; else delete process.env.VERCEL_ENV;
      await POST(request(form()));
    }
    expect(emails()).toEqual([]);
    expect(calls.at(-1)!.body.p_detail).toEqual({ internal: 'not production', customer: 'not production' });
  });
  it('tells the owner everything, and the customer only the standard message', async () => {
    production();
    await POST(request(form({ company: 'Ex\r\nBcc: victim@example.com', preferred_time: '10:00', time_zone: 'America/Chicago' })));
    const [owner, customer] = emails().map((e) => e.body);
    expect(owner).toMatchObject({ to: ['owner@example.com'], reply_to: 'pat@example.com', subject: 'New inquiry (project) — Ex Bcc: victim@example.com' });
    for (const part of ['Pat Example', 'Commercial cleaning', 'AI integration', 'private words', 'Central Time', 'not a booked meeting',
      'https://admin.vexaos.io/admin/business-solutions/leads?lead=lead-1']) expect(owner.text).toContain(part);
    expect(customer).toMatchObject({ to: ['pat@example.com'], subject: 'We’ve Received Your Inquiry | VexaOs' });
    expect(JSON.stringify([customer.subject, customer.text])).not.toMatch(/Pat|victim|private words/);
    expect(new Set(emails().map((e) => e.headers['idempotency-key'])).size).toBe(2);
    expect(calls.at(-1)!.body.p_detail).toEqual({ internal: 'sent', customer: 'sent' });
  });
  it('a known prospect triggers only the internal email, and a duplicate form triggers none', async () => {
    production();
    saved.body = { ok: true, id: 'lead-1', result: 'repeated' };
    await POST(request(form()));
    expect(emails().map((e) => e.body.to[0])).toEqual(['owner@example.com']);
    expect(emails()[0].body.text).toContain('already has an open lead');
    calls.length = 0;
    saved.body = { ok: true, id: 'lead-1', result: 'duplicate' };
    await POST(request(form()));
    expect([emails().length, rpcs()]).toEqual([0, ['marketing_consulting_submit']]);
  });
  it('the customer confirmation is off unless it is switched on', async () => {
    production();
    delete process.env.CONSULTATION_CONFIRMATION_EMAIL;
    await POST(request(form()));
    expect(emails().map((e) => e.body.to[0])).toEqual(['owner@example.com']);
  });
  it('a failed or missing email provider never loses the request', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    production();
    for (const m of [500, 'throw'] as const) {
      mail = m;
      expect((await POST(request(form()))).status).toBe(200);
      expect(calls.at(-1)!.body.p_detail).toEqual({ internal: 'failed', customer: 'failed' });
    }
    expect(JSON.stringify(log.mock.calls)).not.toContain('pat@example.com');
    delete process.env.RESEND_API_KEY;
    expect((await POST(request(form()))).status).toBe(200);
    expect(calls.at(-1)!.body.p_detail).toEqual({ internal: 'not configured', customer: 'not configured' });
  });
});
