import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import PageHero from './PageHero';
import { TrackPage } from './Track';
import { Band, ClosingBand, ConsultButton, Heading, JsonLd, Label, LinkButton } from './ui';
import { FOUNDER, WORK } from '@/lib/business/content';
import { PORTFOLIO, SERVICES_PATH, serviceHref } from '@/lib/business/routes';
import { breadcrumbSchema } from '@/lib/business/seo';

export const ABOUT_META = {
  title: 'About VexaOs | Software Development and Technology Partner',
  description: 'VexaOs, founded by full-stack developer Darius Henry, is a software development company building custom applications, AI, automation and Industrial IoT for businesses in the United States and internationally.',
};

const PRINCIPLES = [
  { title: 'Plain language', body: 'We explain options, costs and trade-offs without jargon, so you can make decisions with confidence.' },
  { title: 'Honest scope', body: 'We say what fits in the time and budget, and what does not. If a simpler or cheaper tool would do, we tell you.' },
  { title: 'Small, visible progress', body: 'Work ships in pieces you can review, with a written summary every month.' },
  { title: 'Long-term ownership', body: 'We maintain what we build. Your software keeps improving instead of being handed over and forgotten.' },
];

/** The English About page. */
export default function AboutEn() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }];
  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <TrackPage event="business_page_view" page="about" />
      <PageHero crumbs={crumbs} label="About VexaOs" title="A software development company built for long-term partnerships."
        actions={<><ConsultButton placement="about_hero" /><LinkButton href={PORTFOLIO}>See our work</LinkButton></>}>
        <p>VexaOs designs, builds and supports software for growing businesses and the agencies that serve them: web and mobile applications, AI integration, automation, integrations and cloud infrastructure.</p>
        <p>We started in Industrial IoT, building sensors, gateways and monitoring software that has to work in real facilities. That same standard now goes into every application we build.</p>
      </PageHero>

      <Band>
        <Heading label="How we work" title="What you can expect from us." />
        <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="border-t border-slate-300 pt-5">
              <h3 className="text-lg font-semibold text-slate-950">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{p.body}</p>
            </div>
          ))}
        </div>
      </Band>

      <Band id="founder" tone="dark">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <Label dark>Founder</Label>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">{FOUNDER.name}</h2>
            <p className="mt-2 text-lg text-slate-300">{FOUNDER.role}, VexaOs</p>
          </div>
          <div>
            {FOUNDER.bio.map((p) => <p key={p} className="mb-4 text-lg leading-relaxed text-slate-300">{p}</p>)}
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Core technologies">
              {FOUNDER.skills.map((s) => <li key={s} className="rounded-full border border-white/20 px-3 py-1 text-sm text-slate-200">{s}</li>)}
            </ul>
          </div>
        </div>
      </Band>

      <Band tone="white">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <Heading label="Track record" title="We build and run our own products.">
            Before working on yours, we built ours: a travel community, a workforce platform, an IoT monitoring platform and a manufacturing customer portal.
          </Heading>
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {WORK.map((p) => (
              <li key={p.slug}>
                <Link href={`${PORTFOLIO}#${p.slug}`} className="group flex items-center justify-between gap-4 py-4">
                  <span><span className="block font-semibold text-slate-950 group-hover:text-blue-700">{p.name}</span><span className="block text-[15px] text-slate-600">{p.tagline}</span></span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <Heading label="Where we work" title="Based in Michigan. Working with businesses everywhere.">
            Consultations, development and support all take place remotely, so we work with clients across the United States and internationally, in their time zone where possible.
          </Heading>
          <Heading label="Industrial IoT" title="Our IoT platform is still here.">
            Sensors, gateways and monitoring apps remain part of VexaOs, now one of our services alongside custom software.
          </Heading>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link href={SERVICES_PATH} className="inline-flex items-center gap-1.5 py-1 font-semibold text-blue-700 hover:text-blue-900">All services<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <Link href={serviceHref('industrial-iot')} className="inline-flex items-center gap-1.5 py-1 font-semibold text-blue-700 hover:text-blue-900">Industrial IoT<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </Band>

      <ClosingBand placement="about_closing" title="Let’s build something useful together." body="Book a free 30-minute consultation about your project or your agency." />
    </>
  );
}
