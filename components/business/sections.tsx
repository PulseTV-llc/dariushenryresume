import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Minus } from 'lucide-react';
import TrackedLink from '@/components/site/TrackedLink';
import { PARTNERSHIP as P, PROJECTS, usd } from '@/lib/business/config';
import { BUSINESS_INDUSTRY_LIST, PARTNERSHIP_BOUNDARIES, PARTNERSHIP_INCLUDES, WORK, type Project } from '@/lib/business/content';
import { PARTNERSHIP_PATH, PORTFOLIO, serviceHref } from '@/lib/business/routes';
import { SERVICE_GROUPS, SERVICE_LIST, type ServiceGroup } from '@/lib/business/services';
import { TrackSeen } from './Track';
import { BusinessIcon, CARD, ConsultButton, ConsultLink, Label, LinkButton } from './ui';

/** The Dedicated Development Partner plan. `full` adds the boundaries; the home page links to the full page instead. */
export function Partnership({ full = false, placement }: { full?: boolean; placement: string }) {
  return (
    <TrackSeen event="pricing_viewed" placement={placement}>
      <div className="overflow-hidden rounded-3xl bg-white text-slate-900 ring-1 ring-slate-200 lg:grid lg:grid-cols-[23rem_1fr]">
        <div className="border-b border-slate-200 bg-slate-50 p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-blue-700">{P.name}</p>
          <p className="mt-4 text-slate-950">
            <span className="text-5xl font-bold tracking-tight">{usd(P.monthly)}</span> <span className="text-lg text-slate-600">per month</span>
          </p>
          <dl className="mt-6 space-y-4 border-t border-slate-200 pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-slate-600">Development each month</dt>
              <dd className="whitespace-nowrap font-semibold">Up to {P.hours} hours</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-slate-600">Additional approved hours</dt>
              <dd className="whitespace-nowrap font-semibold">{usd(P.additionalHourly)} / hour</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-col gap-3">
            <ConsultButton placement={`${placement}_primary`} interest="partnership" type="partnership">Start a Partnership</ConsultButton>
            {full
              ? <ConsultButton placement={`${placement}_quote`} type="project" tone="secondary">Request a Custom Quote</ConsultButton>
              : <LinkButton href={PARTNERSHIP_PATH}>See How It Works</LinkButton>}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">Every partnership starts with a free consultation. Nothing is charged online, and work begins only after a signed service agreement.</p>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-slate-950">Included every month</h3>
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {PARTNERSHIP_INCLUDES.map((item) => (
              <li key={item} className="flex gap-3 leading-snug text-slate-700">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{item}
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-slate-200 pt-6 leading-relaxed text-slate-600">
            Ongoing access to professional development without the cost of hiring a full-time developer. Use the hours for whatever matters most that month.
          </p>
        </div>
        {full && (
          <div className="border-t border-slate-200 p-6 sm:p-8 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-950">What to know before you start</h3>
            <ul className="mt-5 grid gap-x-10 gap-y-3 md:grid-cols-2">
              {PARTNERSHIP_BOUNDARIES.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-slate-600">
                  <Minus className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />{item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </TrackSeen>
  );
}

/** All eleven services in three groups: a scannable index rather than a wall of identical cards. */
export function ServiceIndex({ placement }: { placement: string }) {
  const groups = Object.entries(SERVICE_GROUPS) as [ServiceGroup, { title: string; body: string }][];
  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
      {groups.map(([key, g]) => (
        <div key={key}>
          <div className="border-t-2 border-slate-950 pt-4">
            <h3 className="text-xl font-bold tracking-tight text-slate-950">{g.title}</h3>
            <p className="mt-1 text-[15px] text-slate-600">{g.body}</p>
          </div>
          <ul className="mt-4 divide-y divide-slate-200">
            {SERVICE_LIST.filter((s) => s.group === key).map((s) => (
              <li key={s.slug}>
                <TrackedLink href={serviceHref(s.slug)} event="service_engaged" eventProps={{ placement: `${placement}_${s.slug}` }}
                  className="group flex items-start gap-4 py-4">
                  <BusinessIcon name={s.icon} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-semibold text-slate-950 group-hover:text-blue-700">
                      {s.name}<ArrowRight className="h-4 w-4 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none" aria-hidden="true" />
                    </span>
                    <span className="mt-0.5 block text-[15px] leading-snug text-slate-600">{s.short}</span>
                  </span>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ProjectPrices() {
  return (
    <>
      <ul className={`${CARD} mt-10 divide-y divide-slate-200`}>
        {PROJECTS.map((p) => (
          <li key={p.name} className="grid gap-2 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:px-6">
            <div>
              <h3 className="font-semibold text-slate-950">{p.name}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{p.body}</p>
            </div>
            <p className="font-semibold text-slate-950 sm:text-right">{p.from === null ? 'Custom quotation' : `Starting at ${usd(p.from)}`}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600">
          These are indicative starting prices. The final price depends on your requirements, complexity and scope. Every project begins with a consultation and a formal proposal.
        </p>
        <ConsultButton placement="projects" interest="project" type="project" tone="secondary" className="shrink-0">Request a Custom Quote</ConsultButton>
      </div>
    </>
  );
}

export function IndustryCards({ placement, headingLevel: Name = 'h3' }: { placement: string; headingLevel?: 'h2' | 'h3' }) {
  const [first, ...rest] = BUSINESS_INDUSTRY_LIST;
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
      <article id={first.key} className="rounded-2xl bg-[#071226] p-6 text-white sm:p-8 md:col-span-2 lg:col-span-6 lg:grid lg:grid-cols-2 lg:gap-12">
        <div>
          <BusinessIcon name={first.icon} />
          <Name className="mt-5 text-2xl font-bold tracking-tight">{first.name}</Name>
          <p className="mt-3 text-lg leading-relaxed text-slate-300">{first.body}</p>
        </div>
        <div className="mt-6 lg:mt-0">
          <ul className="grid gap-3 sm:grid-cols-2">
            {first.solutions.map((s) => <li key={s} className="flex gap-2.5 text-slate-200"><Check className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />{s}</li>)}
          </ul>
          <Link href={first.href!} className="mt-6 inline-flex min-h-[3rem] items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 hover:bg-blue-50">
            See commercial cleaning solutions <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </article>
      {rest.map((industry, i) => (
        <article key={industry.key} id={industry.key} className={`${CARD} flex flex-col p-6 ${i < 3 ? 'lg:col-span-2' : 'lg:col-span-3'} ${i === rest.length - 1 ? 'md:col-span-2' : ''}`}>
          <BusinessIcon name={industry.icon} />
          <Name className="mt-5 text-lg font-semibold text-slate-950">{industry.name}</Name>
          <p className="mt-2 leading-relaxed text-slate-600">{industry.body}</p>
          <p className="mb-5 mt-4 text-[15px] leading-relaxed text-slate-700">{industry.solutions.join(' · ')}</p>
          <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1">
            <ConsultLink placement={`${placement}_${industry.key}`} industry={industry.key}>
              Discuss your business<span className="sr-only"> in {industry.name}</span>
            </ConsultLink>
            {industry.iot && <Link href="/solutions" className="py-1 text-sm font-semibold text-slate-700 underline-offset-4 hover:text-blue-700 hover:underline">See Industrial IoT</Link>}
          </div>
        </article>
      ))}
    </div>
  );
}

function ProjectImage({ image, className = '' }: { image: Project['image']; className?: string }) {
  return (
    <div className={`flex items-center justify-center overflow-hidden ${image.logo ? 'bg-slate-50' : image.width / image.height > 3 ? 'bg-[#f3f6fc] p-4' : 'bg-[#0b1020]'} ${className}`}>
      <Image src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy"
        className={image.logo ? 'h-auto w-2/5' : image.width / image.height > 3 ? 'h-auto w-full' : 'h-full w-full object-contain'} />
    </div>
  );
}

function ProjectLink({ p }: { p: Project }) {
  if (!p.link) return null;
  const external = p.link.href.startsWith('http');
  return (
    <TrackedLink href={p.link.href} event="portfolio_link_click" eventProps={{ project: p.slug }}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-blue-700 hover:text-blue-900">
      {p.link.label}
      {external ? <><ArrowUpRight className="h-4 w-4" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
    </TrackedLink>
  );
}

/** Short portfolio rows for the home page and service pages. `only` limits it to some projects. */
export function WorkPreview({ only }: { only?: string[] }) {
  const items = only ? WORK.filter((p) => only.includes(p.slug)) : WORK;
  return (
    <div className={`mt-10 grid gap-6 ${items.length > 1 ? 'md:grid-cols-2' : ''}`}>
      {items.map((p) => (
        <article key={p.slug} className={`${CARD} flex flex-col overflow-hidden`}>
          <ProjectImage image={p.image} className="aspect-[16/9] border-b border-slate-200" />
          <div className="flex flex-1 flex-col p-6">
            <Label>{p.kind}</Label>
            <h3 className="mt-2 text-xl font-bold text-slate-950">{p.name}</h3>
            <p className="mt-1 font-medium text-slate-800">{p.tagline}</p>
            <p className="mb-5 mt-3 leading-relaxed text-slate-600">{p.solution}</p>
            <div className="mt-auto flex flex-wrap gap-x-5">
              <Link href={`${PORTFOLIO}#${p.slug}`} className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-blue-700 hover:text-blue-900">Read the case study<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Full case studies: problem, solution, what was built and why it matters. */
export function CaseStudies() {
  return (
    <div className="space-y-16 sm:space-y-24">
      {WORK.map((p, i) => (
        <article key={p.slug} id={p.slug} className="scroll-mt-28 lg:grid lg:grid-cols-2 lg:gap-14">
          <div className={i % 2 ? 'lg:order-2' : ''}>
            <ProjectImage image={p.image} className={`${CARD} aspect-[16/10]`} />
            <p className="mt-3 text-sm text-slate-600">{p.image.caption}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technical areas">
              {p.stack.map((t) => <li key={t} className="rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-700">{t}</li>)}
            </ul>
          </div>
          <div className="mt-8 lg:mt-0">
            <Label>{p.kind}</Label>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{p.name}</h2>
            <p className="mt-2 text-lg font-medium text-slate-800">{p.tagline}</p>
            <dl className="mt-6 space-y-5">
              <div><dt className="font-semibold text-slate-950">The problem</dt><dd className="mt-1 leading-relaxed text-slate-600">{p.problem}</dd></div>
              <div><dt className="font-semibold text-slate-950">The solution</dt><dd className="mt-1 leading-relaxed text-slate-600">{p.solution}</dd></div>
              <div><dt className="font-semibold text-slate-950">Why it matters for your project</dt><dd className="mt-1 leading-relaxed text-slate-600">{p.value}</dd></div>
            </dl>
            <p className="mt-6 font-semibold text-slate-950">Technical capabilities</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {p.built.map((b) => <li key={b} className="flex gap-2.5 text-[15px] text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />{b}</li>)}
            </ul>
            {p.planned && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{p.planned}</p>}
            <p className="mt-5 text-[15px] leading-relaxed text-slate-700"><strong>Status:</strong> {p.status}</p>
            <div className="mt-3"><ProjectLink p={p} /></div>
          </div>
        </article>
      ))}
    </div>
  );
}

