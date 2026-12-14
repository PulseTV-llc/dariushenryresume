import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  AppWindow, ArrowRight, BarChart3, Bot, Briefcase, Building2, Cable, ChevronRight, Cloud, Code2, Compass, Factory, Handshake, Layers,
  Plus, Radio, Smartphone, Sparkles, Users, UtensilsCrossed, Workflow, type LucideIcon,
} from 'lucide-react';
import TrackedLink from '@/components/site/TrackedLink';
import { consultationHref, type InquiryKind } from '@/lib/business/routes';
import type { Faq } from '@/lib/business/content';

const ICONS: Record<string, LucideIcon> = {
  automation: Workflow, software: Code2, mobile: Smartphone, web: AppWindow, saas: Layers, cloud: Cloud, iot: Radio, agency: Handshake, dashboard: BarChart3, integration: Cable, ai: Bot, consulting: Compass,
  cleaning: Sparkles, property: Building2, manufacturing: Factory, staffing: Users, hospitality: UtensilsCrossed, services: Briefcase,
};

export function BusinessIcon({ name }: { name: string }) {
  const Icon = ICONS[name] ?? Workflow;
  return (
    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

export const CARD = 'rounded-2xl border border-slate-200 bg-white';
const BUTTON = 'inline-flex min-h-[3rem] items-center justify-center gap-2 rounded-xl px-6 py-3 text-center text-base font-semibold transition-colors';
const TONE = {
  primary: 'bg-blue-700 text-white hover:bg-blue-800',
  secondary: 'border border-slate-300 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50',
  light: 'bg-white text-slate-950 hover:bg-blue-50',
  outline: 'border border-white/40 text-white hover:bg-white/10',
};
export type Tone = keyof typeof TONE;

export function LinkButton({ href, children, tone = 'secondary', className = '' }: { href: string; children: ReactNode; tone?: Tone; className?: string }) {
  return <Link href={href} className={`${BUTTON} ${TONE[tone]} ${className}`}>{children}</Link>;
}

/** Every path to the consultation form. `placement` says where on the site it was clicked. */
export function ConsultButton({ placement, children = 'Book a Free Consultation', tone = 'primary', interest, industry, type, className = '' }: {
  placement: string; children?: ReactNode; tone?: Tone; interest?: string; industry?: string; type?: InquiryKind; className?: string;
}) {
  return (
    <TrackedLink href={consultationHref({ interest, industry, type })} event="consultation_cta_click" eventProps={{ placement }} className={`${BUTTON} ${TONE[tone]} ${className}`}>
      {children}
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </TrackedLink>
  );
}

export function ConsultLink({ placement, children, interest, industry, type }: { placement: string; children: ReactNode; interest?: string; industry?: string; type?: InquiryKind }) {
  return (
    <TrackedLink href={consultationHref({ interest, industry, type })} event={interest && placement.startsWith('service') ? 'service_engaged' : 'consultation_cta_click'}
      eventProps={{ placement }} className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-blue-700 hover:text-blue-900">
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </TrackedLink>
  );
}

export function Band({ id, children, tone = 'plain', className = '' }: { id?: string; children: ReactNode; tone?: 'plain' | 'white' | 'dark'; className?: string }) {
  const bg = { plain: '', white: 'border-y border-slate-200 bg-white', dark: 'bg-[#071226] text-white' }[tone];
  return (
    <section id={id} className={`px-4 py-16 sm:px-6 sm:py-24 lg:px-8 ${bg} ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${dark ? 'text-sky-300' : 'text-blue-700'}`}>{children}</p>;
}

export function Heading({ label, title, children, dark = false }: { label?: string; title: string; children?: ReactNode; dark?: boolean }) {
  return (
    <div className="max-w-3xl">
      {label && <Label dark={dark}>{label}</Label>}
      <h2 className={`text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl ${label ? 'mt-3' : ''} ${dark ? 'text-white' : 'text-slate-950'}`}>{title}</h2>
      {children && <p className={`mt-4 text-lg leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{children}</p>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
        {items.map((item, i) => (
          <li key={item.path} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />}
            {i === items.length - 1
              ? <span aria-current="page" className="font-medium text-slate-900">{item.name}</span>
              : <Link href={item.path} className="py-1 hover:text-blue-700 hover:underline">{item.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Native <details>: it works with the keyboard, with screen readers and without JavaScript. */
export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className={`${CARD} divide-y divide-slate-200`}>
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-5 font-semibold text-slate-950 hover:text-blue-700 sm:px-6 [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="h-5 w-5 shrink-0 text-blue-700 transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true" />
          </summary>
          <p className="max-w-3xl px-5 pb-5 leading-relaxed text-slate-600 sm:px-6">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function ClosingBand({ placement, title, body, industry, type, cta }: { placement: string; title: string; body: string; industry?: string; type?: InquiryKind; cta?: string }) {
  return (
    <Band tone="dark">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <Heading dark title={title}>{body}</Heading>
        <ConsultButton placement={placement} industry={industry} type={type} tone="light" className="w-full shrink-0 sm:w-auto">{cta}</ConsultButton>
      </div>
    </Band>
  );
}

/** "<" is escaped so that no text can ever close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
