import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import PartnerPreview from './PartnerPreview';
import { TrackPage } from './Track';
import { Partnership, ServiceIndex, WorkPreview } from './sections';
import { Band, ClosingBand, ConsultButton, Heading, JsonLd, Label, LinkButton } from './ui';
import { PARTNERSHIP as P, usd } from '@/lib/business/config';
import { AGENCY_CAPABILITIES, STEPS, WORK } from '@/lib/business/content';
import { AGENCY_PATH, PORTFOLIO, SERVICES_PATH } from '@/lib/business/routes';
import { partnershipSchema } from '@/lib/business/seo';

export const HOME_META = {
  title: 'VexaOs | Your Dedicated Software Development Partner',
  description: `Custom software, mobile apps, AI integration and automation. VexaOs is a dedicated development partner for growing businesses and digital agencies, from ${usd(P.monthly)} per month.`,
};

/** The English home page: development services first, Industrial IoT as one of the services. */
export default function HomeEn() {
  return (
    <>
      <JsonLd data={partnershipSchema()} />
      <TrackPage event="business_page_view" page="home" />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36 lg:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Label>Your Vision. Our Technology.</Label>
            <h1 className="mt-5 text-balance text-[2.6rem] font-bold leading-[1.04] tracking-[-0.025em] text-slate-950 sm:text-6xl lg:text-[4.1rem]">Your Dedicated Software Development Partner.</h1>
            <p className="mt-6 max-w-xl text-balance text-xl leading-relaxed text-slate-600">From custom applications to intelligent automation, VexaOs builds the technology that moves your business forward.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ConsultButton placement="home_hero" />
              <LinkButton href="/development-partnership">{`Partnerships from ${usd(P.monthly)}/mo`}</LinkButton>
            </div>
            <p className="mt-8 text-sm text-slate-600">Web · iOS · Android · AI · Integrations · Cloud · Industrial IoT</p>
          </div>
          <PartnerPreview />
        </div>
      </section>

      <section aria-label="Products we have built" className="border-b border-slate-200 bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-slate-600">Products we have designed, built and run</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {WORK.map((p) => <li key={p.slug}><Link href={`${PORTFOLIO}#${p.slug}`} className="text-lg font-semibold tracking-tight text-slate-800 hover:text-blue-700">{p.name}</Link></li>)}
          </ul>
        </div>
      </section>

      <Band id="services">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Heading label="Services" title="One partner for the software your business depends on.">
            Bring us a problem, not a specification. We will recommend the simplest technology that solves it, then build and support it.
          </Heading>
          <Link href={SERVICES_PATH} className="inline-flex shrink-0 items-center gap-1.5 py-1 font-semibold text-blue-700 hover:text-blue-900">All services<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <ServiceIndex placement="home_services" />
      </Band>

      <Band id="partnership" tone="dark">
        <Heading dark label="Development partnership" title="A developer on your team, without hiring one.">
          {`For ${usd(P.monthly)} a month you get up to ${P.hours} hours of professional development, direct access to your developer and a written report every month.`}
        </Heading>
        <div className="mt-10"><Partnership placement="home_partnership" /></div>
      </Band>

      <Band id="agencies" tone="white">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Heading label="For digital agencies" title="Sell software to your clients. We build it behind the scenes.">
              Marketing, creative and web agencies use VexaOs as their white-label development team. You keep the client relationship and your brand; we deliver the apps, portals and AI features.
            </Heading>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={AGENCY_PATH} tone="primary">Become an Agency Partner<ArrowRight className="h-4 w-4" aria-hidden="true" /></LinkButton>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {AGENCY_CAPABILITIES.map((c) => (
              <li key={c} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800"><Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{c}</li>
            ))}
          </ul>
        </div>
      </Band>

      <Band id="work">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Heading label="Portfolio" title="Software we have built and run ourselves.">
            Our own products, not client work: proof of what we can design, build and keep running in production.
          </Heading>
          <Link href={PORTFOLIO} className="inline-flex shrink-0 items-center gap-1.5 py-1 font-semibold text-blue-700 hover:text-blue-900">All case studies<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <WorkPreview only={['voyakin', 'shyftgrid']} />
      </Band>

      <Band tone="white">
        <Heading label="How we work" title="Clear from the first conversation." />
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-blue-700 pt-5">
              <p className="text-sm font-semibold text-blue-700">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-950">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </Band>

      <ClosingBand placement="home_closing" title="Tell us what you want to build." body="A free 30-minute consultation about your project, your current systems and whether a monthly partnership or a scoped project fits better." />
    </>
  );
}
