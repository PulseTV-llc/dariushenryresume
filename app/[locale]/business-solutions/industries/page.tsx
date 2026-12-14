import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TrackPage } from '@/components/business/Track';
import { IndustryCards } from '@/components/business/sections';
import { Band, Breadcrumbs, ClosingBand, JsonLd } from '@/components/business/ui';
import { SERVICES_PATH as BUSINESS, BUSINESS_INDUSTRIES } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta } from '@/lib/business/seo';

export const metadata = businessMeta(BUSINESS_INDUSTRIES, 'Industries We Serve: Business Automation | VexaOs',
  'Workflow automation, custom software and systems integration for commercial cleaning, property management, manufacturing, staffing, hospitality and professional services.');
const CRUMBS = [{ name: 'Home', path: '/' }, { name: 'Services', path: BUSINESS }, { name: 'Industries', path: BUSINESS_INDUSTRIES }];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <TrackPage event="industry_page_view" page="industries" />
      <section className="border-b border-slate-200 bg-white px-4 pb-14 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs items={CRUMBS} />
          <h1 className="mt-8 max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl">Industries We Serve</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">We start with how work gets done in your industry, then improve the steps that slow your team down.</p>
        </div>
      </section>
      <Band className="!pt-6">
        <IndustryCards placement="industries" headingLevel="h2" />
        <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl leading-relaxed text-slate-800">Looking for sensors and equipment monitoring? VexaOs Industrial IoT has its own solutions by industry.</p>
          <Link href="/solutions" className="inline-flex shrink-0 items-center gap-1.5 py-1 font-semibold text-blue-800 hover:text-blue-950">See Industrial IoT solutions <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </Band>
      <ClosingBand placement="industries_closing" title="Don’t see your industry?" body="If your business depends on schedules, forms, approvals or disconnected systems, it is still worth a conversation." />
    </>
  );
}
