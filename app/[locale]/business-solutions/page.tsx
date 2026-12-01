import { notFound } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';
import SystemsVisual from '@/components/business/SystemsVisual';
import { TrackPage } from '@/components/business/Track';
import { IndustryCards, Partnership, ProjectPrices, Work } from '@/components/business/sections';
import { Band, BusinessIcon, CARD, ClosingBand, ConsultButton, ConsultLink, FaqList, Heading, JsonLd, Label, LinkButton } from '@/components/business/ui';
import { FAQ, PROBLEMS, SERVICES, STEPS } from '@/lib/business/content';
import { BUSINESS, OUR_WORK } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta, faqSchema, partnershipSchema } from '@/lib/business/seo';

const DESCRIPTION = 'VexaOs helps small and medium-sized businesses automate workflows, develop custom software, integrate business systems and improve operations through ongoing technology consulting.';
export const metadata = businessMeta(BUSINESS, 'Business Automation & Technology Consulting | VexaOs', DESCRIPTION);

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={partnershipSchema()} />
      <JsonLd data={faqSchema(FAQ)} />
      <JsonLd data={breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Business Solutions', path: BUSINESS }])} />
      <TrackPage event="business_page_view" page="business-solutions" />

      <section className="border-b border-slate-200 bg-white px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <Label>Intelligent technology. Simplified business.</Label>
            <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem]">Your Business Deserves Better Technology.</h1>
            <p className="mt-5 text-balance text-xl font-semibold leading-snug text-slate-800">Your Dedicated Technology Partner — Without the Cost of Building an In-House IT Department.</p>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">VexaOs helps businesses eliminate inefficient processes, automate repetitive tasks, connect disconnected systems and build intelligent software that supports sustainable growth.</p>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">From custom dashboards and workflow automation to ongoing technology consulting, we help you spend less time managing operations and more time growing your business.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ConsultButton placement="hero" />
              <LinkButton href="#solutions">Explore Our Solutions</LinkButton>
            </div>
          </div>
          <SystemsVisual />
        </div>
      </section>

      <Band>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div>
            <Heading title="Your Business Shouldn’t Be Held Back by Its Technology.">
              As businesses grow, inefficient processes become increasingly expensive. VexaOs helps identify these inefficiencies and implement practical technology solutions that improve how your business operates.
            </Heading>
            <div className="mt-8"><ConsultButton placement="problem">Talk Through Your Challenges</ConsultButton></div>
          </div>
          <div>
            <p className="font-semibold text-slate-950">Does any of this sound familiar?</p>
            <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
              {PROBLEMS.map((p) => <li key={p} className="py-4 text-lg leading-snug text-slate-800">{p}</li>)}
            </ul>
          </div>
        </div>
      </Band>

      <Band id="solutions" tone="white">
        <Heading label="Solutions" title="Practical technology for the way you work.">Start with the problem that costs you the most time. We will recommend the simplest solution that fits.</Heading>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <article key={s.id} id={s.id} className={`${CARD} flex flex-col p-6`}>
              <BusinessIcon name={s.icon} />
              <h3 className="mt-5 text-lg font-semibold text-slate-950">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{s.body}</p>
              <p className="mt-5 text-sm font-semibold text-slate-950">{s.listLabel}</p>
              <ul className="mb-6 mt-3 space-y-2">
                {s.list.map((item) => <li key={item} className="flex gap-2.5 text-[15px] leading-snug text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />{item}</li>)}
              </ul>
              <div className="mt-auto border-t border-slate-200 pt-4"><ConsultLink placement={`service_${s.id}`} interest={s.id}>{s.cta}</ConsultLink></div>
            </article>
          ))}
        </div>
      </Band>

      <Band>
        <Heading label="How it works" title="A clear way to begin." />
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-blue-700 pt-5">
              <p className="text-sm font-semibold text-blue-700">Step {i + 1}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-950">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band id="partnership" tone="dark"><Partnership /></Band>

      <Band id="projects" tone="white">
        <Heading label="Custom projects" title="One clear need? Start with a project.">For a defined piece of work, we can scope a project separately from the monthly partnership.</Heading>
        <ProjectPrices />
      </Band>

      <Band id="industries">
        <Heading label="Industries we serve" title="Built around how your industry works." />
        <IndustryCards placement="landing_industry" />
      </Band>

      <Band id="work" tone="white">
        <Heading label="Selected technology projects" title="See what we have built.">These are our own projects: founder-led, affiliated or developed in-house. They show what we can do. They are not work for outside clients.</Heading>
        <Work />
        <Link href={OUR_WORK} className="mt-8 inline-flex items-center gap-1.5 py-1 font-semibold text-blue-700 hover:text-blue-900">See project details <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </Band>

      <Band id="faq">
        <Heading title="Frequently Asked Questions" />
        <div className="mt-10"><FaqList items={FAQ} /></div>
      </Band>

      <ClosingBand placement="closing" title="What should technology be doing for your business?" body="Bring us the process that takes too much time. We will talk through practical ways to improve it, with no obligation." />
    </>
  );
}
