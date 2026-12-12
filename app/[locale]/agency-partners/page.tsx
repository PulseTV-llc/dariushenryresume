import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import ConsultationForm from '@/components/business/ConsultationForm';
import PageHero from '@/components/business/PageHero';
import { TrackPage } from '@/components/business/Track';
import { WorkPreview } from '@/components/business/sections';
import { Band, CARD, FaqList, Heading, JsonLd, LinkButton } from '@/components/business/ui';
import { PARTNERSHIP as P, usd } from '@/lib/business/config';
import { AGENCY_BENEFITS, AGENCY_CAPABILITIES, AGENCY_FAQ } from '@/lib/business/content';
import { AGENCY_PATH } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta, faqSchema, serviceSchema } from '@/lib/business/seo';

const DESCRIPTION = 'White-label software development for digital agencies. VexaOs builds web apps, mobile apps, client portals and AI features under your brand, with predictable costs and no new hires.';
export const metadata = businessMeta(AGENCY_PATH, 'White-Label Software Development for Digital Agencies | VexaOs', DESCRIPTION);

const CRUMBS = [{ name: 'Home', path: '/' }, { name: 'Agency Partners', path: AGENCY_PATH }];
const WHO = ['Digital marketing agencies', 'Creative and branding agencies', 'Web design studios', 'Technology consulting firms'];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={serviceSchema({ name: 'White-label software development for agencies', description: DESCRIPTION, path: AGENCY_PATH, serviceType: 'White-label software development', audience: 'Digital agencies' })} />
      <JsonLd data={faqSchema(AGENCY_FAQ)} />
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <TrackPage event="business_page_view" page="agency-partners" />
      <PageHero crumbs={CRUMBS} label="Agency partners" title="Your behind-the-scenes software development partner."
        actions={<><LinkButton href="#apply" tone="primary">Become an Agency Partner</LinkButton><LinkButton href="#how">How it works</LinkButton></>}>
        <p>Say yes when clients ask for an app, a portal or an AI feature. VexaOs builds it under your brand, you keep the relationship, and your agency grows its capabilities without hiring full-time developers.</p>
        <p className="text-base text-slate-500">For {WHO.join(', ').replace(/, ([^,]*)$/, ' and $1').toLowerCase()}.</p>
      </PageHero>

      <Band id="how">
        <Heading label="Why agencies work with us" title="Expand what you sell, not your payroll." />
        <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {AGENCY_BENEFITS.map((b) => (
            <div key={b.title} className="border-t border-slate-300 pt-5">
              <h3 className="text-lg font-semibold text-slate-950">{b.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{b.body}</p>
            </div>
          ))}
        </div>
      </Band>

      <Band tone="white">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading label="What we deliver" title="The work your clients are asking for." />
            <ul className="mt-8 space-y-3">
              {AGENCY_CAPABILITIES.map((c) => <li key={c} className="flex gap-3 text-lg text-slate-800"><Check className="mt-1 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{c}</li>)}
            </ul>
          </div>
          <div className={`${CARD} self-start bg-slate-50 p-6 sm:p-8`}>
            <h3 className="text-lg font-semibold text-slate-950">Predictable pricing</h3>
            <p className="mt-3 leading-relaxed text-slate-600">{`Use the ${P.name} plan as a shared monthly allocation across client projects: ${usd(P.monthly)} per month for up to ${P.hours} hours, with additional approved hours at ${usd(P.additionalHourly)} per hour.`}</p>
            <p className="mt-3 leading-relaxed text-slate-600">For a large client build, we provide a fixed project quote you can price to your client.</p>
            <div className="mt-6"><LinkButton href="/development-partnership">See the monthly plan</LinkButton></div>
          </div>
        </div>
      </Band>

      <Band>
        <Heading label="Proof of work" title="Products we have built ourselves." >Our portfolio is our own products. Agency work stays confidential, so you will never see your clients here.</Heading>
        <WorkPreview only={['voyakin', 'formyq']} />
      </Band>

      <Band id="faq" tone="white">
        <Heading title="Agency questions" />
        <div className="mt-10"><FaqList items={AGENCY_FAQ} /></div>
      </Band>

      <section id="apply" className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Heading label="Become an Agency Partner" title="Tell us about your agency.">
              Share what your clients are asking for. We will set up a call to talk through how a partnership would work for you.
            </Heading>
          </div>
          <div className={`${CARD} p-5 sm:p-9`}><ConsultationForm kind="agency" /></div>
        </div>
      </section>
    </>
  );
}
