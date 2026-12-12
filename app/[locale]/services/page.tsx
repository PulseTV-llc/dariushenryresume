import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageHero from '@/components/business/PageHero';
import { TrackPage } from '@/components/business/Track';
import { Partnership, ProjectPrices, ServiceIndex } from '@/components/business/sections';
import { Band, ClosingBand, ConsultButton, Heading, JsonLd, LinkButton } from '@/components/business/ui';
import { BUSINESS_INDUSTRIES, PARTNERSHIP_PATH, SERVICES_PATH, serviceHref } from '@/lib/business/routes';
import { SERVICE_LIST } from '@/lib/business/services';
import { breadcrumbSchema, businessMeta } from '@/lib/business/seo';
import { SITE_URL } from '@/lib/site';

export const metadata = businessMeta(SERVICES_PATH, 'Custom Software Development Services | VexaOs',
  'Custom software, iOS and Android apps, web applications, AI integration, automation, APIs, dashboards, cloud infrastructure, Industrial IoT and white-label development for agencies.');

const CRUMBS = [{ name: 'Home', path: '/' }, { name: 'Services', path: SERVICES_PATH }];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: SERVICE_LIST.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${SITE_URL}${serviceHref(s.slug)}` })) }} />
      <TrackPage event="business_page_view" page="services" />
      <PageHero crumbs={CRUMBS} label="Services" title="Software development, end to end."
        actions={<><ConsultButton placement="services_hero" /><LinkButton href={PARTNERSHIP_PATH}>See the monthly partnership</LinkButton></>}>
        <p>Design, development, integration, AI and infrastructure from one accountable team. Each service below explains the business problems it solves and what we build.</p>
      </PageHero>
      <Band><ServiceIndex placement="services_index" /></Band>
      <Band id="engagement" tone="dark">
        <Heading dark label="Ways to work with us" title="Ongoing partnership or a scoped project.">
          Most clients choose the monthly partnership for steady improvement. A larger, well-defined build can be quoted as a project.
        </Heading>
        <div className="mt-10"><Partnership placement="services_partnership" /></div>
      </Band>
      <Band id="projects" tone="white">
        <Heading label="Custom projects" title="A defined build? Get a fixed proposal.">Indicative starting prices for common projects. Every project starts with a consultation and a written proposal.</Heading>
        <ProjectPrices />
        <p className="mt-10 text-slate-600">Looking for industry examples? <Link href={BUSINESS_INDUSTRIES} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900">See industries we serve<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></p>
      </Band>
      <ClosingBand placement="services_closing" title="Not sure which service you need?" body="Describe the problem. We will tell you what we would build, what it would cost and whether we are the right fit." />
    </>
  );
}
