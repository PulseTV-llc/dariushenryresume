import { notFound } from 'next/navigation';
import { TrackPage } from '@/components/business/Track';
import { Work } from '@/components/business/sections';
import { Band, Breadcrumbs, ClosingBand, JsonLd } from '@/components/business/ui';
import { OUR_WORK } from '@/lib/business/routes';
import { breadcrumbSchema, businessMeta } from '@/lib/business/seo';

export const metadata = businessMeta(OUR_WORK, 'Our Work: Software, Mobile Apps & IoT Projects | VexaOs',
  'Founder-led, affiliated and internally developed projects that show VexaOs experience in web and mobile apps, workforce software, customer portals and connected devices.');
const CRUMBS = [{ name: 'Home', path: '/' }, { name: 'Our Work', path: OUR_WORK }];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <>
      <JsonLd data={breadcrumbSchema(CRUMBS)} />
      <TrackPage event="business_page_view" page="our-work" />
      <section className="border-b border-slate-200 bg-white px-4 pb-14 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs items={CRUMBS} />
          <h1 className="mt-8 max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl">Selected Technology Projects</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">These are our own projects: founder-led, affiliated or developed in-house. They show what we can do. They are not work for outside clients.</p>
        </div>
      </section>
      <Band className="!pt-6"><Work detailed headingLevel="h2" /></Band>
      <ClosingBand placement="work_closing" title="Have something in mind?" body="Tell us what you want your technology to do, and we will talk through a practical way to get there." />
    </>
  );
}
