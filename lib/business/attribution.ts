/**
 * First-party campaign attribution. Remembers how a visitor found the site so it can be saved with THEIR consultation
 * request. It is never sent to analytics, and nothing is stored when the browser sends Global Privacy Control.
 *
 * The first visit is kept for 90 days. A later visit that carries campaign tags replaces it (the last campaign wins);
 * a later visit without tags never does.
 */
import { cleanAttribution, type Attribution } from './consultation';

export const STORAGE_KEY = 'vx_attribution';
export const MAX_AGE_MS = 90 * 86400_000;
export interface Stored { at: number; data: Attribution }

const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

/** What this visit says about itself. Query strings are dropped from the referrer and the landing page. */
export function readVisit(href: string, referrer: string): Attribution {
  const url = new URL(href);
  const out: Record<string, string> = { landing_page: url.pathname };
  for (const key of UTM) { const v = url.searchParams.get(key); if (v) out[key] = v; }
  try {
    const from = new URL(referrer);
    if (from.origin !== url.origin) out.referrer = from.origin + from.pathname;
  } catch { /* no referrer */ }
  return cleanAttribution(out);
}

export function mergeVisit(stored: Stored | null, visit: Attribution, now: number): Stored {
  const valid = stored && typeof stored.at === 'number' && now - stored.at < MAX_AGE_MS;
  const tagged = UTM.some((k) => visit[k]);
  return valid && !tagged ? stored : { at: now, data: visit };
}

export function loadAttribution(): Attribution {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Stored | null;
    return s && Date.now() - s.at < MAX_AGE_MS ? cleanAttribution(s.data) : {};
  } catch { return {}; }
}

export function rememberVisit(): void {
  try {
    if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) { localStorage.removeItem(STORAGE_KEY); return; }
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Stored | null;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mergeVisit(stored, readVisit(location.href, document.referrer), Date.now())));
  } catch { /* storage is unavailable: the request is simply saved without attribution */ }
}
