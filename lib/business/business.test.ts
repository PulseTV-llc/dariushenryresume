import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';
import { isEnglishOnly, localePath } from '@/lib/i18n/config';
import { localeSitemapXml } from '@/lib/i18n/sitemap';
import { MAX_AGE_MS, mergeVisit, readVisit } from './attribution';
import { PARTNERSHIP, PROJECTS } from './config';
import { availabilityText, callSlots, formatInZone, isTimeZone, validateConsultation, zoneName } from './consultation';
import * as content from './content';
import * as services from './services';
import { BUSINESS_PATHS } from './paths';
import { THANK_YOU, consultationHref } from './routes';

const NOW = new Date('2026-12-01T12:00:00Z');
const base = {
  submission_id: '3f0c1d52-8a59-4c7e-9a55-0d4f1f2b7c11', first_name: ' Pat ', last_name: 'Example', company: 'Example  Cleaning', email: ' Pat@Example.com ',
  industry: 'commercial-cleaning', challenges: ['ai-integration', 'ai-integration', 'nonsense'], privacy: true,
  budget: 'monthly-2000', timeline: '1-3-months', message: 'We need a customer portal for our cleaning crews.',
};
const errors = (o: object) => { const r = validateConsultation({ ...base, ...o }, NOW); return r.ok ? [] : Object.keys(r.errors); };

describe('consultation rules', () => {
  it('cleans a minimal request and leaves the optional fields empty', () => {
    const r = validateConsultation(base, NOW);
    expect(r).toMatchObject({ ok: true, value: { first_name: 'Pat', company: 'Example Cleaning', email: 'pat@example.com', challenges: ['ai-integration'], phone: null, website: null, budget: 'monthly-2000', timeline: '1-3-months', inquiry_type: 'project', time_zone: null } });
  });
  it('requires every required field', () => {
    const r = validateConsultation({}, NOW);
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['budget', 'challenges', 'company', 'email', 'first_name', 'industry', 'last_name', 'message', 'privacy', 'submission_id', 'timeline']);
    expect(errors({ privacy: 'true' })).toEqual(['privacy']);
    expect(errors({ industry: 'constructor' })).toEqual(['industry']);   // not fooled by built-in property names
    expect(errors({ first_name: { a: 1 } })).toEqual(['first_name']);
  });
  it('checks phone numbers and websites without being fussy', () => {
    for (const phone of ['(248) 555-0100', '+1 248.555.0100', '248-555-0100 x12', '248-555-0100 ext. 12']) expect(errors({ phone }), phone).toEqual([]);
    for (const phone of ['call me', '123', '<script>5550100555</script>']) expect(errors({ phone }), phone).toEqual(['phone']);
    const site = (website: string) => { const r = validateConsultation({ ...base, website }, NOW); return r.ok ? r.value.website : 'refused'; };
    expect([site('example.com'), site('http://example.com/a')]).toEqual(['https://example.com/', 'http://example.com/a']);
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'https://user:pass@example.com', 'nodots', 'ftp://example.com']) expect(site(bad), bad).toBe('refused');
  });
  it('checks preferred dates, times and zones', () => {
    expect(errors({ preferred_date: '2026-12-10', preferred_time: '10:30', time_zone: 'America/New_York' })).toEqual([]);
    expect(errors({ preferred_date: '2026-12-01' })).toEqual([]);
    for (const preferred_date of ['2026-11-29', '2027-02-30', '2028-01-01', 'tomorrow']) expect(errors({ preferred_date }), preferred_date).toEqual(['preferred_date']);
    expect(errors({ preferred_time: '25:00', time_zone: 'America/New_York' })).toEqual(['preferred_time']);
    expect(errors({ preferred_time: '10:00' })).toEqual(['time_zone']);
    expect([isTimeZone('Asia/Bangkok'), isTimeZone('Mars/Olympus'), isTimeZone("x'; drop")]).toEqual([true, false, false]);
  });
  it('shows the same moment correctly to the prospect and to the founder', () => {
    const iso = '2027-01-12T15:00:00Z';
    expect(formatInZone(iso, 'America/New_York')).toMatch(/Tue, Jan 12, 2027.*10:00.AM.*EST/);
    expect(formatInZone(iso, 'Asia/Bangkok')).toMatch(/Tue, Jan 12, 2027.*10:00.PM/);
    expect(availabilityText({ preferred_date: '2027-01-12', preferred_time: '10:00', time_zone: 'America/New_York' })).toBe('2027-01-12 10:00 (Eastern Time, America/New_York)');
    expect([zoneName('America/New_York'), zoneName('America/Detroit')]).toEqual(['Eastern Time', 'Eastern Time (Detroit)']);
    expect(availabilityText({ preferred_date: null, preferred_time: null, time_zone: 'America/New_York' })).toBe('No preference given');
  });
});

describe('call hours: 9 AM to 4 PM ET', () => {
  const ends = (date: string, zone: string) => { const s = callSlots(date, zone); return [s.length, s[0]?.label, s.at(-1)?.label]; };
  it('offers half-hour starts, and every call ends by 4 PM ET', () => {
    expect(ends('2027-01-12', 'America/New_York')).toEqual([14, '9:00 AM ET', '3:30 PM ET']);
    expect(ends('2027-01-12', 'America/Detroit')).toEqual([14, '9:00 AM ET', '3:30 PM ET']);
  });
  it('shows them in the visitor’s own time zone', () => {
    expect(ends('2027-01-12', 'America/Chicago')).toEqual([14, '8:00 AM (9:00 AM ET)', '2:30 PM (3:30 PM ET)']);
    expect(ends('2027-01-12', 'America/Los_Angeles')).toEqual([14, '6:00 AM (9:00 AM ET)', '12:30 PM (3:30 PM ET)']);
  });
  it('follows daylight saving, also for zones that do not have it, and on the day the clocks change', () => {
    expect([ends('2027-01-12', 'America/Phoenix')[1], ends('2027-07-13', 'America/Phoenix')[1]]).toEqual(['7:00 AM (9:00 AM ET)', '6:00 AM (9:00 AM ET)']);
    expect([ends('2027-01-12', 'Pacific/Honolulu')[1], ends('2027-07-13', 'Pacific/Honolulu')[1]]).toEqual(['4:00 AM (9:00 AM ET)', '3:00 AM (9:00 AM ET)']);
    expect([ends('2027-03-14', 'America/New_York'), ends('2027-11-07', 'America/New_York')]).toEqual([[14, '9:00 AM ET', '3:30 PM ET'], [14, '9:00 AM ET', '3:30 PM ET']]);
  });
  it('keeps the right date on the other side of the world', () => {
    const bangkok = callSlots('2027-01-12', 'Asia/Bangkok');
    expect(bangkok).toHaveLength(14);
    expect([bangkok[0].label, bangkok.at(-1)!.label]).toEqual(['12:00 AM (12:00 PM ET)', '11:30 PM (11:30 AM ET)']);
  });
  it('offers nothing without a valid date and zone', () => {
    expect([callSlots('', 'America/New_York'), callSlots('2027-02-30', 'America/New_York'), callSlots('2027-01-12', 'Mars/Olympus')]).toEqual([[], [], []]);
  });
});

describe('attribution', () => {
  it('keeps campaign tags and drops every other part of a query string', () => {
    expect(readVisit('https://www.vexaos.io/business-solutions?utm_source=linkedin&utm_campaign=q1&email=a@b.co', 'https://news.example/story?user=7'))
      .toEqual({ utm_source: 'linkedin', utm_campaign: 'q1', landing_page: '/business-solutions', referrer: 'https://news.example/story' });
    expect(readVisit('https://www.vexaos.io/', 'https://www.vexaos.io/about')).toEqual({ landing_page: '/' });
  });
  it('keeps the first visit until a tagged visit or 90 days', () => {
    const first = { at: 1000, data: { landing_page: '/', utm_source: 'google' } };
    expect(mergeVisit(first, { landing_page: '/about' }, 2000)).toBe(first);
    expect(mergeVisit(first, { landing_page: '/x', utm_source: 'email' }, 2000).data.utm_source).toBe('email');
    expect(mergeVisit(first, { landing_page: '/about' }, 1000 + MAX_AGE_MS).data).toEqual({ landing_page: '/about' });
    expect(mergeVisit(null, { landing_page: '/' }, 5)).toEqual({ at: 5, data: { landing_page: '/' } });
  });
});

describe('English-only pages', () => {
  const go = (path: string, lang = 'th-TH', ua = 'Mozilla/5.0 Safari') => middleware(new NextRequest(`https://www.vexaos.io${path}`, { headers: { 'accept-language': lang, 'user-agent': ua, 'x-vercel-ip-country': 'TH' } }));
  it('are served at one URL whatever the browser language, with no cookies and no redirect loop', () => {
    for (const { path } of BUSINESS_PATHS) {
      const res = go(path);
      expect([path, res.headers.get('location'), res.headers.get('x-middleware-rewrite'), res.headers.get('set-cookie')]).toEqual([path, null, `https://www.vexaos.io/en${path}`, null]);
    }
  });
  it('prefixed versions lead back to them, for people and crawlers, keeping campaign tags', () => {
    for (const ua of ['Mozilla/5.0 Safari', 'Googlebot/2.1']) expect(go('/th/consultation?utm_source=x', 'th', ua).headers.get('location')).toBe('https://www.vexaos.io/consultation?utm_source=x');
  });
  it('other pages keep their language behaviour', () => {
    expect(go('/platform').headers.get('location')).toBe('https://www.vexaos.io/th/platform');
    expect([isEnglishOnly('/privacy'), isEnglishOnly('/consultation?x=1'), isEnglishOnly('/business-solutions#faq'), isEnglishOnly('/privacy-tools'), isEnglishOnly('/')]).toEqual([true, true, true, false, false]);
    expect([localePath('th', '/consultation'), localePath('th', '/contact')]).toEqual(['/consultation', '/th/contact']);
  });
  it('are listed once, in the English sitemap only, and never the thank-you page', () => {
    const paths = BUSINESS_PATHS.map((p) => ({ ...p, englishOnly: true }));
    const xml = (l: 'en' | 'th') => localeSitemapXml('https://www.vexaos.io', l, paths, ['en', 'th'], NOW);
    expect(xml('en').match(/<loc>/g)).toHaveLength(BUSINESS_PATHS.length);
    expect(xml('en')).not.toContain('hreflang');
    expect(xml('en')).not.toContain(THANK_YOU);
    expect(xml('th')).not.toContain('<loc>');
  });
});

describe('what the pages promise', () => {
  const all = JSON.stringify([content, services]);
  it('states the agreed price and every boundary', () => {
    expect(PARTNERSHIP).toEqual({ name: 'Dedicated Development Partner', monthly: 2000, hours: 20, additionalHourly: 100 });
    expect(PROJECTS).toHaveLength(6);
    expect(JSON.stringify(PROJECTS)).not.toMatch(/\$|\d/);
    const limits = content.PARTNERSHIP_BOUNDARIES.join(' ');
    for (const phrase of ['up to 20 hours', 'not unlimited', 'after you approve', '$100 per hour', 'quoted separately', 'undefined projects', 'not a 24/7', 'not included', 'service agreement']) expect(limits).toContain(phrase);
    expect(content.PARTNERSHIP_INCLUDES.join(' ')).toContain('Additional approved development hours at $100 per hour');
    expect([content.PARTNERSHIP_INCLUDES.length, content.PARTNERSHIP_BOUNDARIES.length, content.PARTNERSHIP_FAQ.length, services.SERVICE_LIST.length, content.BUSINESS_INDUSTRY_LIST.length]).toEqual([9, 7, 8, 11, 6]);
  });
  it('writes the brand correctly and makes no guarantees or invented claims', () => {
    expect(all).not.toMatch(/VexaOS|Vexaos|VEXAOS/);
    expect(all).not.toMatch(/\bguarantee|\b\d+%|trusted by|award|testimonial|24\/7 support|unlimited (support|hours|revisions)/i);
  });
  it('never presents our own projects as client work', () => {
    expect(content.WORK.map((w) => w.slug)).toEqual(['voyakin', 'shyftgrid', 'industrial-iot', 'formyq']);
    for (const w of content.WORK) expect(w.kind, w.name).toMatch(/^(Founder-built product|Affiliated business|VexaOs platform)$/);
    for (const sv of services.SERVICE_LIST) if (sv.proof) expect(content.WORK.map((w) => w.slug), sv.slug).toContain(sv.proof);
    expect(content.WORK.find((w) => w.slug === 'shyftgrid')!.planned).toContain('not yet released');
  });
  it('builds consultation links', () => {
    expect([consultationHref(), consultationHref({ interest: 'partnership' }), consultationHref({ type: 'agency' })]).toEqual(['/consultation', '/consultation?interest=partnership', '/consultation?type=agency']);
  });
});
