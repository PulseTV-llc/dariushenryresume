import { notFound } from 'next/navigation';
import PageHero from '@/components/business/PageHero';
import { TrackPage } from '@/components/business/Track';
import { CaseStudies } from '@/components/business/sections';
import { Band, ClosingBand, ConsultButton, JsonLd, LinkButton } from '@/components/business/ui';
import { PORTFOLIO, SERVICES_PATH } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta } from '@/lib/business/seo';

export const metadata = businessMeta(PORTFOLIO, 'Portfolio: Software, Mobile Apps, SaaS & IoT Case Studies | VexaOs',
  'Case studies of software VexaOs has designed, built and run: VoyaKin, ShyftGrid, the VexaOs Industrial IoT platform and FORMYQ.');

const CRUMBS = [{ name: 'Home', path: '/' }, { name: 'Portfolio', path: PORTFOLIO }];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <TrackPage event="business_page_view" page="portfolio" />
      <PageHero crumbs={CRUMBS} label="Portfolio" title="Software we have designed, built and run."
        actions={<><ConsultButton placement="portfolio_hero" type="project">Discuss Your Project</ConsultButton><LinkButton href={SERVICES_PATH}>Explore services</LinkButton></>}>
        <p>Each case study explains the problem, the solution and the technical work involved.</p>
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700">
          <strong className="text-slate-950">About these projects:</strong> they are our own products: founder-built, developed in-house or for an affiliated business. None is presented as commissioned client work. Agency and client work stays confidential.
        </p>
      </PageHero>
      <Band><CaseStudies /></Band>
      <ClosingBand placement="portfolio_closing" type="project" title="Your project could be next." body="Tell us what you want to build. We will reply with a clear recommendation and next steps." />
    </>
  );
}
