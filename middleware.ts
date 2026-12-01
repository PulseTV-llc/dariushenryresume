import { NextResponse, type NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE, LOCALE_COOKIE, SUGGEST_COOKIE, fromAcceptLanguage, fromCountry, isEnglishOnly, isLocale, localePath, stripLocale,
} from '@/lib/i18n/config';
import { REGION_COOKIE, regionOf } from '@/lib/i18n/regions';

/**
 * Locale routing.
 *
 *  /th/..., /vi/..., /id/..., /fil/...  served as they are.
 *  /en/...                              redirected to the unprefixed URL.
 *  everything else                      is English, served from /en internally.
 *
 * Detection (first visit only, humans only):
 *  1. A saved choice (cookie) always wins. Nothing is redirected.
 *  2. If the browser's Accept-Language asks for a supported language other
 *     than English, redirect once to that language and remember it.
 *  3. Otherwise, if the visitor's country suggests another language, set a
 *     cookie so the page can OFFER it. The visitor is never moved.
 *
 * Crawlers and link previewers are never redirected and never get cookies, so
 * every URL returns the same language to them. hreflang does the rest.
 */
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|whatsapp|telegram|discord|slack|linkedin|twitter|lighthouse|pagespeed|headless|gtmetrix|preview/i;

/**
 * The store admin has its own host (admin.vexaos.io, or ADMIN_HOST). On that host:
 *   /            shows the store admin (served from /admin/store)
 *   /fleet/...   goes to the fleet admin at /admin/fleet/...
 *   /admin/...   and /api/... are served as they are (they never reach this middleware: see the matcher)
 *   anything else goes back to the admin's front page
 * Nothing there is for search engines, and no language detection runs. /admin on the main site keeps working.
 */
export const ADMIN_HOST = (process.env.ADMIN_HOST ?? 'admin.vexaos.io').toLowerCase();

function adminHost(req: NextRequest): NextResponse {
  const url = req.nextUrl.clone();
  let res: NextResponse;
  if (url.pathname === '/') {
    url.pathname = '/admin/store';
    res = NextResponse.rewrite(url);
  } else if (url.pathname === '/fleet' || url.pathname.startsWith('/fleet/')) {
    // admin.vexaos.io/fleet/... is the fleet admin (served from /admin/fleet/...)
    url.pathname = `/admin${url.pathname}`;
    res = NextResponse.redirect(url, 307);
  } else {
    url.pathname = '/';
    url.search = '';
    res = NextResponse.redirect(url, 307);
  }
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if ((req.headers.get('host') ?? '').toLowerCase().split(':')[0] === ADMIN_HOST) return adminHost(req);
  const first = pathname.split('/')[1];

  // /en/... is never a public URL.
  if (first === DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = stripLocale(pathname).path;
    return NextResponse.redirect(url, 308);
  }

  const prefixed = isLocale(first);
  const current = prefixed ? first : DEFAULT_LOCALE;
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  const isBot = BOT.test(req.headers.get('user-agent') ?? '');

  const serve = () => {
    if (prefixed) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  };

  // English-only pages: one URL for everyone, whatever the browser's language. Their prefixed versions lead back to it.
  const bare = stripLocale(pathname).path;
  if (isEnglishOnly(bare)) {
    if (!prefixed) return serve();
    const url = req.nextUrl.clone();
    url.pathname = bare;
    return NextResponse.redirect(url, 307);
  }

  if (isBot) return serve();

  // Region (not language): lets the page show a regional contact channel, e.g. WhatsApp in Africa.
  const region = regionOf(req.headers.get('x-vercel-ip-country'));
  const withRegion = (res: NextResponse) => {
    if (region && req.cookies.get(REGION_COOKIE)?.value !== region) res.cookies.set(REGION_COOKIE, region, { path: '/', maxAge: 2592000, sameSite: 'lax' });
    return res;
  };
  if (isLocale(saved)) return withRegion(serve());

  const wanted = fromAcceptLanguage(req.headers.get('accept-language'));

  // 2. One redirect, from the English URL only, when the browser asks for it.
  if (!prefixed && wanted && wanted !== DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = localePath(wanted, pathname);
    const res = NextResponse.redirect(url, 307);
    res.cookies.set(LOCALE_COOKIE, wanted, { path: '/', maxAge: 31536000, sameSite: 'lax' });
    return res;
  }

  // 3. Offer, do not move.
  const res = serve();
  const geo = fromCountry(req.headers.get('x-vercel-ip-country'));
  if (geo && geo !== current && !req.cookies.get(SUGGEST_COOKIE)) {
    res.cookies.set(SUGGEST_COOKIE, geo, { path: '/', maxAge: 86400, sameSite: 'lax' });
  }
  return withRegion(res);
}

export const config = {
  // Pages only: skip Next internals, the API, admin, and anything with a file extension.
  matcher: ['/((?!_next|api|admin|opengraph-image|.*\\..*).*)'],
};
