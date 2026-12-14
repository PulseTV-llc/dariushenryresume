'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, LogOut, RefreshCw } from 'lucide-react';
import { BTN_QUIET, CARD, SignIn, type Me } from '@/components/store-admin/StoreAdmin';
import {
  BUDGET_OPTIONS, CHALLENGE_OPTIONS, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS, INQUIRY_OPTIONS, TIMELINE_OPTIONS, formatInZone, isTimeZone, zoneName,
} from '@/lib/business/consultation';
import { adminClient, call } from '@/lib/store/admin-client';
import { storeConfigured } from '@/lib/store/config';

/**
 * Consultation requests, read-only (release 1). The sales pipeline comes later.
 * Uses the store admin's sign-in. The DATABASE decides who may read leads (the store owner only). This page only
 * shows what it returns.
 */
const PAGE = 50;
interface Row { id: string; status: string; first_name: string; last_name: string; company: string; email: string; industry: string; submissions: number; last_submitted_at: string; created_at: string }
interface Activity { id: number; kind: string; created_at: string; detail: Record<string, unknown> }
interface Lead extends Row {
  phone: string | null; website: string | null; employees: string | null; budget: string | null; challenges: string[]; message: string | null;
  inquiry_type?: string | null; timeline?: string | null;
  interest: string | null; preferred_date: string | null; preferred_time: string | null; time_zone: string | null; preferred_at: string | null;
  attribution: Record<string, string>; privacy_version: string | null; privacy_ack_at: string | null; activities: Activity[];
}

const label = (options: Record<string, string>, v: unknown) => (typeof v === 'string' && v ? options[v] ?? v : '');
const here = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const when = (iso: string) => formatInZone(iso, here());
const title = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

function Item({ name, children }: { name: string; children?: ReactNode }) {
  return <div><dt className="text-sm text-slate-600">{name}</dt><dd className="mt-0.5 whitespace-pre-wrap break-words">{children || <span className="text-slate-500">Not given</span>}</dd></div>;
}

/** The preferred time, as the prospect sees it and as it falls where you are. */
function Availability({ r }: { r: { preferred_date?: unknown; preferred_time?: unknown; time_zone?: unknown; preferred_at?: unknown } }) {
  const zone = isTimeZone(r.time_zone) ? r.time_zone : null;
  if (typeof r.preferred_at === 'string' && zone) {
    return <><span className="block"><strong>Theirs:</strong> {formatInZone(r.preferred_at, zone)} ({zoneName(zone)})</span><span className="block"><strong>Yours:</strong> {when(r.preferred_at)} ({here()})</span></>;
  }
  const parts = [r.preferred_date, typeof r.preferred_time === 'string' ? r.preferred_time.slice(0, 5) : ''].filter(Boolean).join(' ');
  return parts ? <>{parts}{zone ? ` (${zoneName(zone)})` : ''}</> : null;
}

function Detail({ id, onBack }: { id: string; onBack: () => void }) {
  const [lead, setLead] = useState<Lead | null | undefined>();
  const [error, setError] = useState('');
  useEffect(() => {
    let current = true;
    call<Lead | null>('marketing_admin_consulting_lead', { p_id: id })
      .then((l) => { if (current) setLead(l); })
      .catch((e: Error) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [id]);

  const back = <button type="button" onClick={onBack} className={BTN_QUIET}><ArrowLeft className="h-4 w-4" aria-hidden="true" />All requests</button>;
  if (error) return <>{back}<p role="alert" className="mt-4 text-red-700">{error}</p></>;
  if (lead === undefined) return <>{back}<Loader2 className="mt-6 h-6 w-6 animate-spin text-slate-500" aria-label="Loading" /></>;
  if (lead === null) return <>{back}<p className="mt-4">This request does not exist.</p></>;
  const source = Object.entries(lead.attribution);
  return (
    <>
      {back}
      <h2 className="mt-5 text-2xl font-bold">{lead.company}</h2>
      <p className="mt-1 text-slate-600">{title(lead.status)} · received {when(lead.created_at)}{lead.submissions > 1 && ` · ${lead.submissions} requests`}</p>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className={CARD}>
          <h3 className="font-semibold">Contact</h3>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <Item name="Name">{lead.first_name} {lead.last_name}</Item>
            <Item name="Email"><a className="text-blue-700 underline" href={`mailto:${lead.email}`}>{lead.email}</a></Item>
            <Item name="Phone">{lead.phone}</Item>
            <Item name="Website">{lead.website && /^https?:\/\//.test(lead.website) && <a className="text-blue-700 underline" href={lead.website} target="_blank" rel="noopener noreferrer nofollow">{lead.website}</a>}</Item>
            <Item name="Company type">{label(INDUSTRY_OPTIONS, lead.industry)}</Item>
            <Item name="Employees">{label(EMPLOYEE_OPTIONS, lead.employees)}</Item>
          </dl>
        </section>
        <section className={CARD}>
          <h3 className="font-semibold">Request</h3>
          <dl className="mt-4 grid gap-4">
            <Item name="Looking for">{label(INQUIRY_OPTIONS, lead.inquiry_type)}</Item>
            <Item name="Services">{lead.challenges.map((c) => label(CHALLENGE_OPTIONS, c)).join('\n')}</Item>
            <Item name="Budget">{label(BUDGET_OPTIONS, lead.budget)}</Item>
            <Item name="Timeline">{label(TIMELINE_OPTIONS, lead.timeline)}</Item>
            <Item name="Preferred time (not booked)"><Availability r={lead} /></Item>
            <Item name="Interested in">{lead.interest}</Item>
          </dl>
        </section>
        <section className={`${CARD} lg:col-span-2`}>
          <h3 className="font-semibold">Additional information</h3>
          <p className="mt-3 whitespace-pre-wrap break-words">{lead.message || <span className="text-slate-500">Not given</span>}</p>
        </section>
        <section className={CARD}>
          <h3 className="font-semibold">How they found us</h3>
          {source.length ? <dl className="mt-4 grid gap-4 sm:grid-cols-2">{source.map(([k, v]) => <Item key={k} name={title(k).replace('Utm', 'UTM')}>{String(v)}</Item>)}</dl> : <p className="mt-3 text-slate-600">Not recorded.</p>}
          <p className="mt-4 text-sm text-slate-600">Privacy notice {lead.privacy_version} confirmed{lead.privacy_ack_at && ` ${when(lead.privacy_ack_at)}`}</p>
        </section>
        <section className={CARD}>
          <h3 className="font-semibold">History</h3>
          <ul className="mt-4 space-y-4">
            {lead.activities.map((a) => (
              <li key={a.id} className="border-l-2 border-slate-300 pl-3">
                <p className="font-medium">{a.kind === 'notification' ? 'Email notifications' : title(a.kind)}</p>
                <p className="text-sm text-slate-600">{when(a.created_at)}</p>
                {a.kind === 'notification' && <p className="mt-1 text-sm">To you: {String(a.detail.internal)}. To the customer: {String(a.detail.customer)}.</p>}
                {a.kind === 'website_request' && (
                  <details className="mt-1 text-sm">
                    <summary className="cursor-pointer py-1 font-semibold text-blue-700">What was sent</summary>
                    <dl className="mt-2 grid gap-2">
                      <Item name="Name">{[a.detail.first_name, a.detail.last_name].join(' ')}</Item>
                      <Item name="Business">{String(a.detail.company ?? '')}</Item>
                      <Item name="Phone">{String(a.detail.phone ?? '')}</Item>
                      <Item name="Website">{String(a.detail.website ?? '')}</Item>
                      <Item name="Services">{Array.isArray(a.detail.challenges) ? a.detail.challenges.map((c) => label(CHALLENGE_OPTIONS, c)).join(', ') : ''}</Item>
                      <Item name="Budget">{label(BUDGET_OPTIONS, a.detail.budget)}</Item>
                      <Item name="Preferred time (not booked)"><Availability r={a.detail} /></Item>
                      <Item name="Additional information">{String(a.detail.message ?? '')}</Item>
                    </dl>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function List({ onOpen }: { onOpen: (id: string) => void }) {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<{ total: number; leads: Row[] } | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    call<{ total: number; leads: Row[] }>('marketing_admin_consulting_leads', { p_limit: PAGE, p_offset: page * PAGE })
      .then(setData).catch((e: Error) => setError(e.message));
  }, [page]);
  useEffect(load, [load]);

  if (error) return <p role="alert" className="text-red-700">{error} <button type="button" onClick={load} className="font-semibold underline">Try again</button></p>;
  if (!data) return <Loader2 className="h-6 w-6 animate-spin text-slate-500" aria-label="Loading" />;
  const pages = Math.max(1, Math.ceil(data.total / PAGE));
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-slate-600">{data.total === 1 ? '1 request' : `${data.total} requests`}</p>
        <button type="button" onClick={load} className={BTN_QUIET}><RefreshCw className="h-4 w-4" aria-hidden="true" />Refresh</button>
      </div>
      {!data.leads.length && <p className={CARD}>No consultation requests yet. They will appear here as soon as someone sends the form.</p>}
      <ul className="space-y-3">
        {data.leads.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => onOpen(l.id)} className={`${CARD} block w-full text-left hover:border-blue-400`}>
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-lg font-semibold">{l.company}</span>
                <span className="text-sm text-slate-600">{when(l.last_submitted_at)}</span>
              </span>
              <span className="mt-1 block break-words text-slate-700">{l.first_name} {l.last_name} · {l.email}</span>
              <span className="mt-1 block text-sm text-slate-600">{title(l.status)} · {label(INDUSTRY_OPTIONS, l.industry)}{l.submissions > 1 && ` · ${l.submissions} requests`}</span>
            </button>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="mt-5 flex items-center justify-between">
          <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className={BTN_QUIET}>Newer</button>
          <span className="text-sm text-slate-600">Page {page + 1} of {pages}</span>
          <button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} className={BTN_QUIET}>Older</button>
        </div>
      )}
    </>
  );
}

export default function LeadsInbox() {
  const [state, setState] = useState<'loading' | 'signed-out' | 'ready'>('loading');
  const [denied, setDenied] = useState<string | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const check = useCallback(async () => {
    const { data } = await adminClient().auth.getSession();
    if (!data.session) { setState('signed-out'); return; }
    try {
      const who = await call<Me | null>('store_admin_me');
      if (who?.role === 'owner') { setMe(who); setDenied(null); setState('ready'); return; }
      // Do not sign them out: another admin may be using the store in this browser.
      setDenied('Only the owner can see consultation requests. Sign in with the owner’s account.');
    } catch { setDenied('We could not reach the server. Try again in a moment.'); }
    setState('signed-out');
  }, []);

  useEffect(() => {
    const read = () => {
      const id = new URLSearchParams(window.location.search).get('lead');
      setOpen(id && /^[0-9a-f-]{36}$/i.test(id) ? id : null);
    };
    read();
    window.addEventListener('popstate', read);
    if (storeConfigured()) check();
    return () => window.removeEventListener('popstate', read);
  }, [check]);

  const go = (id: string | null) => {
    window.history.pushState(null, '', id ? `?lead=${id}` : window.location.pathname);
    setOpen(id);
    window.scrollTo(0, 0);
  };

  if (!storeConfigured()) return <main className="mx-auto max-w-md px-4 py-20 text-center text-slate-600">This deployment is not connected to the database (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are missing).</main>;
  if (state === 'loading') return <main className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-500" aria-label="Loading" /></main>;
  if (state === 'signed-out' || !me) return <SignIn onDone={check} denied={denied} title="Consultation requests" />;
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold">Consultation requests</h1>
          <p className="truncate text-sm text-slate-600">{me.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/store" className="text-sm font-semibold text-blue-700 hover:text-blue-900">Store admin</Link>
          <button type="button" aria-label="Sign out" className={BTN_QUIET} onClick={async () => { await adminClient().auth.signOut(); setMe(null); setState('signed-out'); }}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>
      {open ? <Detail key={open} id={open} onBack={() => go(null)} /> : <List onOpen={go} />}
    </main>
  );
}
