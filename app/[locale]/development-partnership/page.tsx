import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import PageHero from '@/components/business/PageHero';
import PartnerPreview from '@/components/business/PartnerPreview';
import { TrackPage } from '@/components/business/Track';
import { Partnership, ProjectPrices } from '@/components/business/sections';
import { Band, CARD, ClosingBand, ConsultButton, FaqList, Heading, JsonLd, LinkButton } from '@/components/business/ui';
import { PARTNERSHIP as P, usd } from '@/lib/business/config';
import { COMPARISON, HOURS_EXAMPLES, PARTNERSHIP_FAQ, STEPS } from '@/lib/business/content';
import { PARTNERSHIP_PATH } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta, faqSchema, partnershipSchema } from '@/lib/business/seo';

export const metadata = businessMeta(PARTNERSHIP_PATH, `Dedicated Software Development Partner, ${usd(P.monthly)}/Month | VexaOs`,
  `Monthly software development services: up to ${P.hours} hours of development, maintenance, integrations and AI each month for ${usd(P.monthly)}, with direct access to your developer and monthly reporting.`);

const CRUMBS = [{ name: 'Home', path: '/' }, { name: 'Development Partnerships', path: PARTNERSHIP_PATH }];
const MONTH = [
  { when: 'Start of month', what: 'We agree priorities with you: features, fixes and improvements, in order of value.' },
  { when: 'During the month', what: 'Work ships in small pieces you can review. You talk directly with your developer.' },
  { when: 'If more is needed', what: `We ask before going past ${P.hours} hours. Extra hours are ${usd(P.additionalHourly)} each, only with your approval.` },
  { when: 'End of month', what: 'A written report: what shipped, hours used and the plan for next month.' },
];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={partnershipSchema()} />
      <JsonLd data={faqSchema(PARTNERSHIP_FAQ)} />
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <TrackPage event="business_page_view" page="development-partnership" />
      <PageHero crumbs={CRUMBS} label={P.name} title="A dedicated developer for your business, every month."
        aside={<PartnerPreview />}
        actions={<><ConsultButton placement="partnership_hero" interest="partnership" type="partnership">Start a Partnership</ConsultButton><LinkButton href="#pricing">{`${usd(P.monthly)}/month: see what is included`}</LinkButton></>}>
        <p>{`Ongoing access to professional software development, without the expense of hiring a full-time developer. Up to ${P.hours} hours a month for features, maintenance, integrations and AI, with one predictable price.`}</p>
      </PageHero>

      <Band>
        <Heading label="Why a partnership" title="The capacity of a developer, without the overhead of a hire." />
        <div className={`${CARD} mt-10 overflow-x-auto`}>
          <table className="w-full min-w-[40rem] text-left">
            <caption className="sr-only">Hiring a full-time developer compared with a VexaOs development partnership</caption>
            <thead><tr className="border-b border-slate-200 text-sm text-slate-600"><th scope="col" className="p-5 font-medium"> </th><th scope="col" className="p-5 font-medium">Hiring a full-time developer</th><th scope="col" className="bg-blue-50 p-5 font-semibold text-blue-800">VexaOs partnership</th></tr></thead>
            <tbody className="divide-y divide-slate-200">
              {COMPARISON.map((r) => (
                <tr key={r.label}><th scope="row" className="p-5 font-semibold text-slate-950">{r.label}</th><td className="p-5 text-slate-600">{r.hire}</td><td className="bg-blue-50/60 p-5 font-medium text-slate-900">{r.partner}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Band>

      <Band id="pricing" tone="dark">
        <Heading dark label="Pricing" title="One plan. Clear limits. No surprises." />
        <div className="mt-10"><Partnership full placement="partnership_page" /></div>
      </Band>

      <Band tone="white">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading label="A month with VexaOs" title="How the hours are used." />
            <ol className="mt-8 space-y-6 border-l-2 border-slate-200 pl-6">
              {MONTH.map((m) => (
                <li key={m.when} className="relative">
                  <span className="absolute -left-[1.95rem] top-1.5 h-3 w-3 rounded-full bg-blue-700 ring-4 ring-white" aria-hidden="true" />
                  <h3 className="font-semibold text-slate-950">{m.when}</h3>
                  <p className="mt-1 leading-relaxed text-slate-600">{m.what}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Heading label="Examples" title={`What ${P.hours} hours can cover.`}>Typical examples of scope. Every codebase is different, so we estimate each piece of work before starting it.</Heading>
            <ul className="mt-8 space-y-3">
              {HOURS_EXAMPLES.map((e) => <li key={e} className="flex gap-3 text-slate-800"><Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{e}</li>)}
            </ul>
          </div>
        </div>
      </Band>

      <Band id="custom-quote">
        <Heading label="Larger projects" title="Need a bigger build? Get a custom quote.">New platforms, apps and large integrations are scoped as projects with a written proposal. Many then continue on the monthly plan.</Heading>
        <ProjectPrices />
      </Band>

      <Band tone="white">
        <Heading label="Getting started" title="Four steps to your first month." />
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

      <Band id="faq">
        <Heading title="Frequently asked questions" />
        <div className="mt-10"><FaqList items={PARTNERSHIP_FAQ} /></div>
      </Band>

      <ClosingBand placement="partnership_closing" type="partnership" cta="Start a Partnership" title="Ready for a development partner?" body="Book a free consultation. We will look at what you need and tell you honestly whether the monthly plan is the right fit." />
    </>
  );
}
