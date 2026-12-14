'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { loadAttribution } from '@/lib/business/attribution';
import {
  BUDGET_OPTIONS, CHALLENGE_OPTIONS, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS, INQUIRY_OPTIONS, LIMITS, MAX_DAYS_AHEAD, TIMELINE_OPTIONS, TIME_ZONES, callSlots, isTimeZone,
  validateConsultation, zoneName, type FieldErrors, type FieldName,
} from '@/lib/business/consultation';
import { CALL_HOURS } from '@/lib/business/config';
import { PRIVACY, THANK_YOU } from '@/lib/business/routes';
import { trackEvent } from '@/lib/analytics';
import { CONTACT_EMAIL } from '@/lib/site';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
const INPUT = 'min-h-[3rem] w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-950 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/30';
/** Fields in the order they appear, so the first problem gets the focus. */
const ORDER: FieldName[] = ['inquiry_type', 'first_name', 'last_name', 'company', 'email', 'industry', 'challenges', 'budget', 'timeline', 'message', 'phone', 'website', 'preferred_date', 'preferred_time', 'time_zone', 'privacy'];

const PROBLEM: Record<string, string> = {
  rate_limited: 'We have received several requests from this address or connection. Please wait an hour, then try again.',
  verification: 'We could not complete the security check. Please try it again.',
  invalid: 'Some details could not be accepted. Please check the form and try again.',
};

/** A calendar date where the visitor is, for the date picker's limits. */
const localDay = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function Field({ name, label, required, hint, error, children }: {
  name: FieldName | 'employees'; label: string; required?: boolean; hint?: string; error?: string;
  children: (a11y: { id: string; name: string; 'aria-invalid'?: true; 'aria-describedby'?: string; 'aria-required'?: true; className: string }) => ReactNode;
}) {
  const id = `cf-${name}`;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium text-slate-900">
        {label} <span className="font-normal text-slate-600">{required ? '(required)' : '(optional)'}</span>
      </label>
      {children({
        id, name, 'aria-describedby': described, className: `${INPUT} ${error ? 'border-red-600' : 'border-slate-400'}`,
        ...(error ? { 'aria-invalid': true as const } : {}), ...(required ? { 'aria-required': true as const } : {}),
      })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate-600">{hint}</p>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{children}
    </p>
  );
}

const Options = ({ from }: { from: Record<string, string> }) => <>{Object.entries(from).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</>;

/** The inquiry form. `kind="agency"` is the agency partnership application; otherwise a project or partnership inquiry. */
export default function ConsultationForm({ kind }: { kind?: 'agency' } = {}) {
  const agency = kind === 'agency';
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const sending = useRef(false);          // set at once, so a double click cannot get past the re-render
  const submissionId = useRef('');        // the same for every retry of this form, so a retry never creates a second request
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const [token, setToken] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [industry, setIndustry] = useState('');
  const [inquiry, setInquiry] = useState<string>(agency ? 'agency' : 'project');
  const [picked, setPicked] = useState<string[]>(agency ? ['white-label-development'] : []);
  const [zone, setZone] = useState('');
  const [otherZone, setOtherZone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [days, setDays] = useState<{ min?: string; max?: string }>({});

  // Anything that depends on the visitor's device is filled in after the page loads.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('industry') ?? '';
    if (Object.prototype.hasOwnProperty.call(INDUSTRY_OPTIONS, asked)) setIndustry(asked);
    const query = new URLSearchParams(window.location.search);
    const type = query.get('type') ?? (query.get('interest') === 'partnership' ? 'partnership' : '');
    if (!agency && Object.prototype.hasOwnProperty.call(INQUIRY_OPTIONS, type)) setInquiry(type);
    const interest = query.get('interest') ?? '';
    if (Object.prototype.hasOwnProperty.call(CHALLENGE_OPTIONS, interest)) setPicked((p) => (p.includes(interest) ? p : [...p, interest]));
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (isTimeZone(tz)) { setZone(tz); if (!TIME_ZONES[tz]) setOtherZone(tz); }
    setDays({ min: localDay(0), max: localDay(MAX_DAYS_AHEAD - 1) });
  }, [agency]);

  // The times offered depend on the date (daylight saving) and the time zone. Drop a choice that no longer exists.
  const slots = useMemo(() => callSlots(date || days.min || '', zone), [date, days.min, zone]);
  useEffect(() => { setTime((t) => (slots.some((s) => s.value === t) ? t : '')); }, [slots]);

  const renderWidget = useCallback(() => {
    if (!SITE_KEY || !widget.current || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(widget.current, { sitekey: SITE_KEY, theme: 'light', callback: (v: string) => setToken(v), 'expired-callback': () => setToken('') });
  }, []);
  useEffect(renderWidget, [renderWidget]);

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackEvent('consultation_form_started', { kind: agency ? 'agency' : inquiry });
  };
  const clear = (name: FieldName) => { if (errors[name]) setErrors(({ [name]: _gone, ...rest }) => rest); };

  function showErrors(found: FieldErrors) {
    setErrors(found);
    const first = ORDER.find((name) => found[name]);
    requestAnimationFrame(() => {
      const el = first && form.current?.querySelector<HTMLElement>(first === 'challenges' ? '[name="challenges"]' : `[name="${first}"]`);
      (el ?? summary.current)?.focus();
    });
  }
  const fail = (message: string) => { setProblem(message); requestAnimationFrame(() => summary.current?.focus()); };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;   // held until a failure below: success leaves the page
    setProblem('');
    submissionId.current ||= crypto.randomUUID();
    const data = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {
      ...Object.fromEntries(Array.from(data.entries()).filter(([k]) => k !== 'challenges' && k !== 'privacy')),
      challenges: data.getAll('challenges'),
      privacy: data.get('privacy') === 'on',
      submission_id: submissionId.current,
      inquiry_type: agency ? 'agency' : inquiry,
      interest: new URLSearchParams(window.location.search).get('interest') ?? (agency ? 'agency-partner' : ''),
      attribution: loadAttribution(),
      turnstile: token || undefined,
    };
    const checked = validateConsultation(payload);
    if (!checked.ok) { sending.current = false; showErrors(checked.errors); return; }
    setErrors({});
    setBusy(true);
    try {
      const res = await fetch('/api/consultation', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        trackEvent('consultation_form_submitted', { kind: agency ? 'agency' : inquiry });
        router.push(THANK_YOU);
        return;
      }
      const answer = (await res.json().catch(() => ({}))) as { error?: string; fields?: FieldErrors };
      if (answer.fields && Object.keys(answer.fields).length) showErrors(answer.fields);
      fail(PROBLEM[answer.error ?? ''] ?? 'We could not send your request. Your answers are still here, so you can try again.');
    } catch {
      fail('We could not reach our server. Check your connection and try again. Your answers are still here.');
    }
    if (widgetId.current) { window.turnstile?.reset(widgetId.current); setToken(''); }
    sending.current = false;
    setBusy(false);
  }

  const count = Object.keys(errors).length;
  return (
    <form ref={form} onSubmit={onSubmit} onInput={onStart} noValidate aria-busy={busy}>
      <div ref={summary} tabIndex={-1} role="alert" className={problem || count ? 'mb-8 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-700' : 'sr-only'}>
        {problem && (
          <p>{problem} You can also email us at <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        )}
        {!problem && count > 0 && (
          <p className="font-medium">{errors.submission_id ?? `Please check ${count === 1 ? 'the highlighted field' : `the ${count} highlighted fields`}.`}</p>
        )}
      </div>

      <div className="space-y-10">
      {!agency && (
        <fieldset>
          <legend className="text-xl font-semibold text-slate-950">What are you looking for? <span className="text-base font-normal text-slate-600">(required)</span></legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {Object.entries(INQUIRY_OPTIONS).map(([value, label]) => (
              <label key={value} className="flex min-h-[3rem] cursor-pointer items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 hover:border-blue-600 has-[:checked]:border-blue-700 has-[:checked]:bg-blue-50">
                <input type="radio" name="inquiry_type" value={value} checked={inquiry === value} onChange={() => setInquiry(value)} className="h-5 w-5 shrink-0 accent-blue-700" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="space-y-5">
        <legend className="text-xl font-semibold text-slate-950">{agency ? 'About you and your agency' : 'About you and your company'}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="first_name" label="First name" required error={errors.first_name}>
            {(a) => <input {...a} autoComplete="given-name" maxLength={LIMITS.name} onChange={() => clear('first_name')} />}
          </Field>
          <Field name="last_name" label="Last name" required error={errors.last_name}>
            {(a) => <input {...a} autoComplete="family-name" maxLength={LIMITS.name} onChange={() => clear('last_name')} />}
          </Field>
          <Field name="company" label={agency ? 'Agency name' : 'Company name'} required error={errors.company}>
            {(a) => <input {...a} autoComplete="organization" maxLength={LIMITS.company} onChange={() => clear('company')} />}
          </Field>
          <Field name="email" label="Business email" required error={errors.email}>
            {(a) => <input {...a} type="email" inputMode="email" autoComplete="email" maxLength={254} onChange={() => clear('email')} />}
          </Field>
          <Field name="industry" label="Type of company" required error={errors.industry}>
            {(a) => (
              <select {...a} value={industry} onChange={(e) => { setIndustry(e.target.value); clear('industry'); }}>
                <option value="">Select one</option><Options from={INDUSTRY_OPTIONS} />
              </select>
            )}
          </Field>
          <Field name="employees" label="Number of employees">
            {(a) => <select {...a} defaultValue=""><option value="">Select a range</option><Options from={EMPLOYEE_OPTIONS} /></select>}
          </Field>
        </div>
      </fieldset>

      <fieldset aria-describedby={errors.challenges ? 'cf-challenges-error' : undefined}>
        <legend className="text-xl font-semibold text-slate-950">{agency ? 'What do your clients ask for?' : 'Which services are you interested in?'} <span className="text-base font-normal text-slate-600">(required)</span></legend>
        <p className="mt-1 text-slate-600">Choose as many as you like.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(CHALLENGE_OPTIONS).map(([value, label]) => (
            <label key={value} className={`flex min-h-[3rem] cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 text-slate-900 hover:border-blue-600 has-[:checked]:border-blue-700 has-[:checked]:bg-blue-50 ${errors.challenges ? 'border-red-600' : 'border-slate-300'}`}>
              <input type="checkbox" name="challenges" value={value} aria-describedby={errors.challenges ? 'cf-challenges-error' : undefined}
                checked={picked.includes(value)} className="h-5 w-5 shrink-0 accent-blue-700"
                onChange={(e) => { const on = e.target.checked; setPicked((p) => (on ? [...p, value] : p.filter((x) => x !== value))); clear('challenges'); }} />
              {label}
            </label>
          ))}
        </div>
        {errors.challenges && <FieldError id="cf-challenges-error">{errors.challenges}</FieldError>}
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-xl font-semibold text-slate-950">{agency ? 'About the work' : 'About the project'}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="budget" label={agency ? 'Expected budget' : 'Estimated budget'} required error={errors.budget}>
            {(a) => <select {...a} defaultValue="" onChange={() => clear('budget')}><option value="">Select a range</option><Options from={BUDGET_OPTIONS} /></select>}
          </Field>
          <Field name="timeline" label="Desired timeline" required error={errors.timeline}>
            {(a) => <select {...a} defaultValue="" onChange={() => clear('timeline')}><option value="">Select a timeline</option><Options from={TIMELINE_OPTIONS} /></select>}
          </Field>
        </div>
        <Field name="message" label={agency ? 'Tell us about your agency and your clients’ needs' : 'Project description'} required error={errors.message}
          hint="A few sentences is plenty. Please leave out passwords, payment details and other sensitive information.">
          {(a) => <textarea {...a} rows={6} maxLength={LIMITS.message} onChange={() => clear('message')} />}
        </Field>
      </fieldset>

      <fieldset>
        <legend className="text-xl font-semibold text-slate-950">When would suit you for a call? <span className="text-base font-normal text-slate-600">(optional)</span></legend>
        <p className="mb-5 mt-1 text-slate-600">Calls take place between {CALL_HOURS.text}. This is a preference, not a booking. We will contact you to agree a time.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="preferred_date" label="Preferred date" error={errors.preferred_date}>
            {(a) => <input {...a} type="date" min={days.min} max={days.max} value={date} onChange={(e) => { setDate(e.target.value); clear('preferred_date'); }} />}
          </Field>
          <Field name="preferred_time" label="Preferred time" error={errors.preferred_time}>
            {(a) => (
              <select {...a} value={time} onChange={(e) => { setTime(e.target.value); clear('preferred_time'); }}>
                <option value="">No preference</option>
                {slots.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            )}
          </Field>
          <div className="sm:col-span-2">
            <Field name="time_zone" label="Time zone" error={errors.time_zone} hint="The times above are shown in this time zone.">
              {(a) => (
                <select {...a} value={zone} onChange={(e) => { setZone(e.target.value); clear('time_zone'); }}>
                  <option value="">Select your time zone</option><Options from={TIME_ZONES} />
                  {otherZone && <option value={otherZone}>{zoneName(otherZone)}</option>}
                </select>
              )}
            </Field>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-xl font-semibold text-slate-950">Anything else that would help <span className="text-base font-normal text-slate-600">(optional)</span></legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="phone" label="Business phone" error={errors.phone}>
            {(a) => <input {...a} type="tel" autoComplete="tel" maxLength={LIMITS.phone} onChange={() => clear('phone')} />}
          </Field>
          <Field name="website" label="Company website" error={errors.website}>
            {(a) => <input {...a} inputMode="url" autoComplete="url" autoCapitalize="none" placeholder="company.com" maxLength={LIMITS.website} onChange={() => clear('website')} />}
          </Field>
        </div>
      </fieldset>

      {/* A trap for bots. People never see it, and assistive technology and autofill skip it. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="cf-fax">Leave this empty</label>
        <input id="cf-fax" name="fax_extension" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
      </div>

      {SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="lazyOnload" onLoad={renderWidget} />
          <div ref={widget} />
        </>
      )}

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-slate-800">
          <input type="checkbox" name="privacy" aria-required="true" aria-invalid={errors.privacy ? true : undefined} aria-describedby={errors.privacy ? 'cf-privacy-error' : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-blue-700" onChange={() => clear('privacy')} />
          <span>
            I have read the <Link href={PRIVACY} target="_blank" className="font-semibold text-blue-700 underline">privacy notice<span className="sr-only"> (opens in a new tab)</span></Link> and
            understand that VexaOs will use these details to respond to my request. (required)
          </span>
        </label>
        {errors.privacy && <FieldError id="cf-privacy-error">{errors.privacy}</FieldError>}

        <button type="submit" disabled={busy} className="mt-6 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-wait disabled:bg-slate-600">
          {busy
            ? <><Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />Sending…</>
            : <>{agency ? 'Apply to Become an Agency Partner' : 'Send My Inquiry'}<ArrowRight className="h-5 w-5" aria-hidden="true" /></>}
        </button>
        <p className="mt-4 text-center text-sm text-slate-600">This does not sign you up for marketing emails.</p>
      </div>
      </div>
    </form>
  );
}
