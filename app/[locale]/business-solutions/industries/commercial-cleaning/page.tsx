import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import { TrackPage } from '@/components/business/Track';
import { Band, Breadcrumbs, CARD, ClosingBand, ConsultButton, FaqList, Heading, JsonLd, Label, LinkButton } from '@/components/business/ui';
import { PARTNERSHIP as P, inWords, usd } from '@/lib/business/config';
import { CLEANING } from '@/lib/business/content';
import { BUSINESS, BUSINESS_INDUSTRIES, COMMERCIAL_CLEANING } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta, faqSchema, serviceSchema } from '@/lib/business/seo';

const DESCRIPTION = 'Simplify employee scheduling, inspections, customer management and administrative workflows with intelligent technology solutions built for commercial cleaning businesses.';
export const metadata = businessMeta(COMMERCIAL_CLEANING, 'Commercial Cleaning Business Automation & Software | VexaOs', DESCRIPTION);
const CRUMBS = [
  { name: 'Home', path: '/' }, { name: 'Business Solutions', path: BUSINESS },
  { name: 'Industries', path: BUSINESS_INDUSTRIES }, { name: 'Commercial Cleaning', path: COMMERCIAL_CLEANING },
];
const INDUSTRY = 'commercial-cleaning';

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={serviceSchema({ name: 'Commercial cleaning business automation and software', description: DESCRIPTION, path: COMMERCIAL_CLEANING, audience: 'Commercial cleaning and janitorial companies' })} />
      <JsonLd data={faqSchema(CLEANING.faq)} />
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <TrackPage event="industry_page_view" page={INDUSTRY} />

      <section className="border-b border-slate-200 bg-white px-4 pb-16 pt-24 sm:px-6 sm:pb-20 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs items={CRUMBS} />
          <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div>
              <Label>For commercial cleaning and janitorial companies</Label>
              <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl">{CLEANING.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-slate-600">{CLEANING.body}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ConsultButton placement="cleaning_hero" industry={INDUSTRY} />
                <LinkButton href="#solutions">See What We Can Build</LinkButton>
              </div>
            </div>
            <figure className="rounded-3xl bg-[#071226] p-6 text-white sm:p-8">
              <figcaption className="text-lg font-semibold">One evening, one connected process</figcaption>
              <p className="mt-1 text-sm text-slate-300">An example of what can be built, not a past client project.</p>
              <ol className="mt-6">
                {CLEANING.example.map((s, i) => (
                  <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < CLEANING.example.length - 1 && <span className="absolute left-[0.9375rem] top-8 h-[calc(100%-2rem)] w-px bg-sky-300/40" aria-hidden="true" />}
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold" aria-hidden="true">{i + 1}</span>
                    <div><p className="font-semibold">{s.title}</p><p className="mt-1 text-[15px] leading-relaxed text-slate-300">{s.body}</p></div>
                  </li>
                ))}
              </ol>
            </figure>
          </div>
        </div>
      </section>

      <Band>
        <Heading title="When the paperwork follows you home.">The cleaning often happens after hours. The calls, timesheets and customer questions fill the rest of the day.</Heading>
        <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {CLEANING.pains.map((p) => (
            <div key={p.title} className="border-l-2 border-blue-700 pl-5">
              <h3 className="text-lg font-semibold text-slate-950">{p.title}</h3>
              <p className="mt-1.5 leading-relaxed text-slate-600">{p.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10"><ConsultButton placement="cleaning_problems" industry={INDUSTRY}>Talk Through Your Operation</ConsultButton></div>
      </Band>

      <Band id="solutions" tone="white">
        <Heading label="Janitorial business automation" title="Tools shaped around your buildings, crews and customers.">You do not need all of this at once. We start with the process that takes up the most of your time.</Heading>
        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {CLEANING.solutions.map((s) => (
            <li key={s.title} className="flex gap-3">
              <Check className="mt-1 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
              <div><h3 className="font-semibold text-slate-950">{s.title}</h3><p className="mt-1 text-[15px] leading-relaxed text-slate-600">{s.body}</p></div>
            </li>
          ))}
        </ul>
      </Band>

      <Band>
        <div className={`${CARD} grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center`}>
          <div>
            <Label>Monthly partnership</Label>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">A technology partner for {usd(P.monthly)} per month</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
              Includes up to {inWords(P.technicalHours)} hours of technical work and one strategy meeting each month. There is an initial {inWords(P.commitmentMonths)}-month commitment and a one-time {usd(P.onboarding)} onboarding fee. Larger builds are quoted separately.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <ConsultButton placement="cleaning_partnership" interest="partnership" industry={INDUSTRY}>Become a VexaOs Partner</ConsultButton>
            <LinkButton href={`${BUSINESS}#partnership`}>See What’s Included</LinkButton>
          </div>
        </div>
      </Band>

      <Band tone="white">
        <Heading title="Questions from cleaning companies" />
        <div className="mt-10"><FaqList items={CLEANING.faq} /></div>
      </Band>

      <ClosingBand placement="cleaning_closing" industry={INDUSTRY} title="Which task takes the most time every week?" body="Tell us how you run your buildings today. We will talk through practical ways to make it easier." />
    </>
  );
}
