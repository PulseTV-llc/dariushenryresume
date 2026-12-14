/**
 * The consultation request: choices and rules shared by the form (client), the API route (server) and the admin.
 * Pure: no I/O. The database (public.marketing_consulting_submit) checks everything again.
 */
import { cleanEmail } from '@/lib/store/waitlist';
import { CALL_HOURS, CONSULTATION_MINUTES } from './config';

/** Bump when the privacy notice changes in a way that matters; stored with every request. */
export const PRIVACY_VERSION = '2026-12-01';

/** What the visitor is asking about. The agency form sends `agency`; the project form lets the visitor choose. */
export const INQUIRY_OPTIONS = {
  project: 'A software project',
  partnership: 'A monthly development partnership',
  agency: 'An agency partnership',
} as const;

/** Company type. The first-release keys stay valid in the database for older requests. */
export const INDUSTRY_OPTIONS = {
  'digital-agency': 'Digital or marketing agency',
  'creative-agency': 'Creative, design or web agency',
  'technology-consulting': 'Technology consulting firm',
  'software-company': 'Software or SaaS company',
  'professional-services': 'Professional services',
  'retail-ecommerce': 'Retail and e-commerce',
  manufacturing: 'Manufacturing and industrial',
  'property-management': 'Property management',
  'commercial-cleaning': 'Commercial cleaning and facility services',
  hospitality: 'Restaurants and hospitality',
  staffing: 'Staffing and workforce management',
  other: 'Other',
} as const;

/** Services of interest (stored in the `challenges` column). Keys are service slugs where there is one. */
export const CHALLENGE_OPTIONS = {
  'custom-software-development': 'Custom software development',
  'mobile-app-development': 'iOS and Android apps',
  'web-application-development': 'Web application development',
  'ai-integration': 'AI integration',
  'business-process-automation': 'Business process automation',
  'saas-development': 'SaaS platform development',
  'api-integrations': 'APIs and integrations',
  'admin-dashboards': 'Admin dashboards',
  'database-cloud-infrastructure': 'Database and cloud infrastructure',
  'industrial-iot': 'Industrial IoT',
  'white-label-development': 'White-label development',
  'maintenance-support': 'Maintenance of existing software',
  other: 'Something else',
} as const;

export const EMPLOYEE_OPTIONS = {
  '1-9': '1–9 employees', '10-25': '10–25 employees', '26-50': '26–50 employees',
  '51-100': '51–100 employees', '101-250': '101–250 employees', '250+': '250+ employees',
} as const;

export const BUDGET_OPTIONS = {
  'monthly-2000': '$2,000 per month (development partnership)',
  'under-5000': 'Project under $5,000',
  '5000-15000': 'Project $5,000–$15,000',
  '15000-50000': 'Project $15,000–$50,000',
  '50000+': 'Project $50,000+',
  unsure: 'Not sure yet',
} as const;

export const TIMELINE_OPTIONS = {
  asap: 'As soon as possible',
  '1-month': 'Within a month',
  '1-3-months': 'In 1–3 months',
  '3-6-months': 'In 3–6 months',
  exploring: 'Just exploring',
} as const;

export const TIME_ZONES: Record<string, string> = {
  'America/New_York': 'Eastern Time', 'America/Chicago': 'Central Time', 'America/Denver': 'Mountain Time',
  'America/Phoenix': 'Arizona Time', 'America/Los_Angeles': 'Pacific Time', 'America/Anchorage': 'Alaska Time',
  'Pacific/Honolulu': 'Hawaii Time',
};

export const LIMITS = { name: 80, company: 160, phone: 40, website: 200, message: 2000, messageMin: 20 } as const;
/** How far ahead a preferred date may be. */
export const MAX_DAYS_AHEAD = 120;

export type FieldName =
  | 'inquiry_type' | 'first_name' | 'last_name' | 'company' | 'email' | 'industry' | 'challenges' | 'budget' | 'timeline'
  | 'phone' | 'website' | 'preferred_date' | 'preferred_time' | 'time_zone' | 'message' | 'privacy' | 'submission_id';
export type FieldErrors = Partial<Record<FieldName, string>>;

export interface Attribution {
  utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string; utm_term?: string;
  referrer?: string; landing_page?: string;
}
export const ATTRIBUTION_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'referrer', 'landing_page'] as const;

export interface ConsultationRequest {
  submission_id: string;
  inquiry_type: keyof typeof INQUIRY_OPTIONS;
  timeline: keyof typeof TIMELINE_OPTIONS;
  first_name: string; last_name: string; company: string; email: string;
  industry: keyof typeof INDUSTRY_OPTIONS;
  challenges: (keyof typeof CHALLENGE_OPTIONS)[];
  phone: string | null; website: string | null;
  employees: keyof typeof EMPLOYEE_OPTIONS | null;
  budget: keyof typeof BUDGET_OPTIONS;
  preferred_date: string | null; preferred_time: string | null; time_zone: string | null;
  message: string; interest: string | null;
  attribution: Attribution;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
/** One line of text: no control characters or line breaks, so it is safe in an email subject. */
const line = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').replace(CONTROL, '').trim() : '');
const block = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim() : '');
const pick = <T extends object>(v: unknown, options: T): keyof T | null =>
  (typeof v === 'string' && Object.prototype.hasOwnProperty.call(options, v) ? (v as keyof T) : null);

export function isTimeZone(tz: unknown): tz is string {
  if (typeof tz !== 'string' || !/^[A-Za-z][A-Za-z0-9_+\-/]{1,63}$/.test(tz)) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; }
}

/** "Eastern Time" for the zones we list; "Eastern Time (Detroit)" for any other, so nobody sees a raw zone code. */
export function zoneName(tz: string): string {
  if (TIME_ZONES[tz]) return TIME_ZONES[tz];
  const city = tz.split('/').pop()!.replace(/_/g, ' ');
  try {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longGeneric' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value;
    return name && !name.includes(city) ? `${name} (${city})` : name ?? city;
  } catch { return city; }
}

/** A real calendar date (2027-02-30 is not one). */
function isDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** "example.com" and "https://example.com/about" are fine; anything that is not http(s) is not. */
function cleanWebsite(v: string): string | null {
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function cleanAttribution(v: unknown): Attribution {
  const src = v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  const out: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = line(src[key]).slice(0, 200);
    if (value) out[key] = value;
  }
  return out;
}

/** Same rules in the browser (for messages) and on the server (for safety). */
export function validateConsultation(input: Record<string, unknown>, now = new Date()):
  { ok: true; value: ConsultationRequest } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const required = (key: 'first_name' | 'last_name' | 'company', label: string, max: number) => {
    const v = line(input[key]);
    if (!v) errors[key] = `Enter your ${label}.`;
    else if (v.length > max) errors[key] = `Keep your ${label} under ${max} characters.`;
    return v;
  };
  const first_name = required('first_name', 'first name', LIMITS.name);
  const last_name = required('last_name', 'last name', LIMITS.name);
  const company = required('company', 'company name', LIMITS.company);
  const inquiry_type = pick(input.inquiry_type, INQUIRY_OPTIONS) ?? 'project';

  const email = cleanEmail(input.email);
  if (!email) errors.email = 'Enter a valid email address, such as name@company.com.';
  const industry = pick(input.industry, INDUSTRY_OPTIONS);
  if (!industry) errors.industry = 'Choose your type of company.';
  const challenges = Array.isArray(input.challenges)
    ? Array.from(new Set(input.challenges.map((c) => pick(c, CHALLENGE_OPTIONS)).filter((c): c is keyof typeof CHALLENGE_OPTIONS => !!c))) : [];
  if (!challenges.length) errors.challenges = 'Choose at least one service.';
  const budget = pick(input.budget, BUDGET_OPTIONS);
  if (!budget) errors.budget = 'Choose an estimated budget, or “Not sure yet”.';
  const timeline = pick(input.timeline, TIMELINE_OPTIONS);
  if (!timeline) errors.timeline = 'Choose when you would like to start.';

  const phone = line(input.phone);
  if (phone && (phone.length > LIMITS.phone || !/^[0-9+().\-\s]*(?:(?:x|ext\.?)\s*\d+)?$/i.test(phone) || phone.replace(/\D/g, '').length < 7)) {
    errors.phone = 'Enter a valid phone number, or leave it blank.';
  }
  const rawWebsite = line(input.website);
  const website = rawWebsite ? cleanWebsite(rawWebsite) : null;
  if (rawWebsite && (!website || website.length > LIMITS.website)) errors.website = 'Enter a web address such as company.com, or leave it blank.';

  const message = block(input.message);
  if (message.length < LIMITS.messageMin) errors.message = 'Tell us a little about the project (at least a sentence or two).';
  else if (message.length > LIMITS.message) errors.message = `Keep this under ${LIMITS.message.toLocaleString('en-US')} characters.`;

  const preferred_date = line(input.preferred_date) || null;
  const preferred_time = line(input.preferred_time) || null;
  const rawZone = line(input.time_zone) || null;
  if (preferred_date) {
    // Anywhere on Earth: a date is only "past" once it has ended in every time zone.
    const earliest = new Date(now.getTime() - 12 * 3600_000).toISOString().slice(0, 10);
    const latest = new Date(now.getTime() + MAX_DAYS_AHEAD * 86400_000).toISOString().slice(0, 10);
    if (!isDate(preferred_date)) errors.preferred_date = 'Enter a valid date.';
    else if (preferred_date < earliest) errors.preferred_date = 'Choose a date that has not passed.';
    else if (preferred_date > latest) errors.preferred_date = `Choose a date within the next ${MAX_DAYS_AHEAD} days.`;
  }
  if (preferred_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(preferred_time)) errors.preferred_time = 'Enter a valid time.';
  if (rawZone && !isTimeZone(rawZone)) errors.time_zone = 'Choose a time zone from the list.';
  else if (preferred_time && !rawZone) errors.time_zone = 'Choose your time zone so we read your preferred time correctly.';

  if (input.privacy !== true) errors.privacy = 'Please confirm that you have read the privacy notice.';
  const submission_id = typeof input.submission_id === 'string' && UUID.test(input.submission_id) ? input.submission_id.toLowerCase() : '';
  if (!submission_id) errors.submission_id = 'Refresh the page and try again.';

  if (Object.keys(errors).length || !email || !industry || !budget || !timeline) return { ok: false, errors };
  const interest = line(input.interest);
  return {
    ok: true,
    value: {
      submission_id, inquiry_type, timeline, budget, message, first_name, last_name, company, email, industry, challenges, website,
      preferred_date, preferred_time, phone: phone || null, time_zone: rawZone,
      employees: pick(input.employees, EMPLOYEE_OPTIONS),
      interest: /^[a-z0-9-]{1,60}$/.test(interest) ? interest : null,
      attribution: cleanAttribution(input.attribution),
    },
  };
}

const inZone = (at: number, timeZone: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(at)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};
const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/**
 * The call times we can offer on `date` (a calendar date in `zone`), as local times there. Worked out for that date, so
 * daylight saving is right even where the zone does not follow it (Arizona, Hawaii). Far from the US, one local date
 * can overlap two Eastern dates, so the days on either side are checked too.
 */
export function callSlots(date: string, zone: string): { value: string; label: string }[] {
  if (!isDate(date) || !isTimeZone(zone)) return [];
  const slots: { value: string; label: string }[] = [];
  for (const day of [-1, 0, 1]) {
    const et = new Date(Date.parse(`${date}T00:00:00Z`) + day * 86400_000).toISOString().slice(0, 10);
    for (let min = CALL_HOURS.start * 60; min + CONSULTATION_MINUTES <= CALL_HOURS.end * 60; min += 30) {
      const time = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
      // Eastern Time is 4 or 5 hours behind UTC: use whichever one gives this clock time on this date.
      const at = [4, 5].map((h) => Date.parse(`${et}T${time}:00Z`) + h * 3600_000)
        .find((t) => { const l = inZone(t, CALL_HOURS.zone); return l.date === et && l.time === time; });
      if (at === undefined) continue;
      const local = inZone(at, zone);
      if (local.date === date) slots.push({ value: local.time, label: local.time === time ? `${clock(time)} ET` : `${clock(local.time)} (${clock(time)} ET)` });
    }
  }
  return slots.sort((a, b) => a.value.localeCompare(b.value));
}

/** A moment in one time zone, e.g. "Tue, Jan 12, 2027, 10:00 AM EST". */
export function formatInZone(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone, timeZoneName: 'short',
  }).format(new Date(iso));
}

/** What the visitor asked for, in their own words. This is a preference, never a booked meeting. */
export function availabilityText(r: Pick<ConsultationRequest, 'preferred_date' | 'preferred_time' | 'time_zone'>): string {
  const parts = [r.preferred_date, r.preferred_time, r.time_zone && `(${zoneName(r.time_zone)}, ${r.time_zone})`].filter(Boolean);
  return r.preferred_date || r.preferred_time ? parts.join(' ') : 'No preference given';
}
