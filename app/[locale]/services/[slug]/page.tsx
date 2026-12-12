import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Check, X } from 'lucide-react';
import PageHero from '@/components/business/PageHero';
import { TrackPage } from '@/components/business/Track';
import { Partnership, WorkPreview } from '@/components/business/sections';
import { Band, BusinessIcon, CARD, ClosingBand, ConsultButton, Heading, JsonLd, LinkButton } from '@/components/business/ui';
import { STEPS } from '@/lib/business/content';
import { AGENCY_PATH, SERVICES_PATH, serviceHref } from '@/lib/business/routes';
import { SERVICE_LIST, serviceBySlug } from '@/lib/business/services';
import { breadcrumbSchema, businessMeta, serviceSchema } from '@/lib/business/seo';

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return SERVICE_LIST.map((s) => ({ locale: 'en', slug: s.slug }));
}

export async function generateMetadata(props: Props) {
  const { slug } = await props.params;
  const s = serviceBySlug(slug);
  return s ? businessMeta(serviceHref(s.slug), s.meta.title, s.meta.description) : {};
}

export default async function Page(props: Props) {
  const { locale, slug } = await props.params;
  const s = serviceBySlug(slug);
  if (locale !== 'en' || !s) notFound();
  const agency = s.slug === 'white-label-development';
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Services', path: SERVICES_PATH }, { name: s.name, path: serviceHref(s.slug) }];
  const related = SERVICE_LIST.filter((x) => x.group === s.group && x.slug !== s.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={serviceSchema({ name: s.name, description: s.meta.description, path: serviceHref(s.slug), serviceType: s.name })} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <TrackPage event="business_page_view" page={`service_${s.slug}`} />
      <PageHero crumbs={crumbs} label={s.name} title={s.headline}
        actions={agency
          ? <><LinkButton href={AGENCY_PATH} tone="primary">Become an Agency Partner<ArrowRight className="h-4 w-4" aria-hidden="true" /></LinkButton><ConsultButton placement="service_hero" interest={s.slug} type="agency" tone="secondary">Ask a question</ConsultButton></>
          : <><ConsultButton placement="service_hero" interest={s.slug} type="project">Discuss Your Project</ConsultButton><LinkButton href="/development-partnership">Monthly partnership</LinkButton></>}>
        <p>{s.summary}</p>
      </PageHero>

      <Band>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading label="The business problem" title="Does this sound familiar?" />
            <ul className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {s.problems.map((p) => <li key={p} className="flex gap-3 py-4 text-lg leading-snug text-slate-800"><X className="mt-1 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />{p}</li>)}
            </ul>
          </div>
          <div>
            <Heading label="What we build" title="What this looks like in practice." />
            <ul className={`${CARD} mt-8 grid gap-x-6 gap-y-4 p-6 sm:grid-cols-2 sm:p-8`}>
              {s.build.map((b) => <li key={b} className="flex gap-3 leading-snug text-slate-800"><Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{b}</li>)}
            </ul>
          </div>
        </div>
      </Band>

      <Band tone="white">
        <Heading label="How it works" title="From first call to working software." />
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((st, i) => (
            <li key={st.title} className="border-t-2 border-blue-700 pt-5">
              <p className="text-sm font-semibold text-blue-700">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-950">{st.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{st.body}</p>
            </li>
          ))}
        </ol>
      </Band>

      {s.proof && (
        <Band>
          <Heading label="Built by VexaOs" title="Related work from our own products." />
          <WorkPreview only={[s.proof]} />
        </Band>
      )}

      <Band tone="dark">
        <Heading dark label="Pricing" title="Ongoing development, one predictable monthly price." />
        <div className="mt-10"><Partnership placement={`service_${s.slug}`} /></div>
      </Band>

      {related.length > 0 && (
        <Band tone="white">
          <Heading title="Related services" />
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={serviceHref(r.slug)} className={`${CARD} group flex h-full gap-4 p-5 hover:border-blue-300`}>
                  <BusinessIcon name={r.icon} />
                  <span><span className="block font-semibold text-slate-950 group-hover:text-blue-700">{r.name}</span><span className="mt-1 block text-[15px] text-slate-600">{r.short}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Band>
      )}

      <ClosingBand placement={`service_${s.slug}_closing`} type={agency ? 'agency' : 'project'} title="Let’s talk about what you need." body="A free 30-minute consultation. You will leave with a clear recommendation, whether or not we work together." />
    </>
  );
}
