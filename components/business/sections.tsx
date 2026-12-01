import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Minus, Radio, Workflow } from 'lucide-react';
import TrackedLink from '@/components/site/TrackedLink';
import { PARTNERSHIP as P, PROJECTS, inWords, usd } from '@/lib/business/config';
import { BUSINESS_INDUSTRY_LIST, PARTNERSHIP_BOUNDARIES, PARTNERSHIP_INCLUDES, WORK, type Project } from '@/lib/business/content';
import { BUSINESS } from '@/lib/business/routes';
import { TrackSeen } from './Track';
import { BusinessIcon, CARD, ConsultButton, ConsultLink, Heading, Label } from './ui';

export function Partnership() {
  return (
    <TrackSeen event="pricing_viewed" placement="partnership">
      <Heading dark label="VexaOs Business Automation Partnership" title="One Technology Partner. Continuous Business Improvement.">
        Get a dedicated technology partner focused on identifying inefficiencies, improving your systems and helping your business operate more effectively.
      </Heading>
      <p className="mt-4 max-w-3xl leading-relaxed text-slate-300">
        Unlike traditional one-time development projects, our ongoing partnership is designed to continuously improve your business technology as your company grows.
      </p>

      <div className="mt-10 overflow-hidden rounded-3xl bg-white text-slate-900 lg:grid lg:grid-cols-[22rem_1fr]">
        <div className="border-b border-slate-200 bg-slate-50 p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <h3 className="text-sm font-semibold text-slate-700">Monthly investment</h3>
          <p className="mt-2 text-slate-950">
            <span className="text-5xl font-bold tracking-tight">{usd(P.monthly)}</span> <span className="text-lg text-slate-600">per month</span>
          </p>
          <dl className="mt-6 space-y-4 border-t border-slate-200 pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-slate-600">Initial commitment</dt>
              <dd className="font-semibold">{inWords(P.commitmentMonths).replace(/^./, (c) => c.toUpperCase())} months</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-slate-600">One-time onboarding fee</dt>
              <dd className="font-semibold">{usd(P.onboarding)}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-col gap-3">
            <ConsultButton placement="partnership_primary" interest="partnership">Become a VexaOs Partner</ConsultButton>
            <ConsultButton placement="partnership_secondary" tone="secondary">Schedule a Free Consultation</ConsultButton>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">Both start with a conversation. Nothing is charged online, and the partnership begins only after a signed service agreement.</p>
        </div>

        <div className="p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-slate-950">Partnership includes</h3>
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {PARTNERSHIP_INCLUDES.map((item) => (
              <li key={item} className="flex gap-3 leading-snug text-slate-700">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{item}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-slate-200 p-6 sm:p-8 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-950">What to know before you start</h3>
          <ul className="mt-5 grid gap-x-10 gap-y-3 md:grid-cols-2">
            {PARTNERSHIP_BOUNDARIES.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-slate-600">
                <Minus className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />{item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </TrackSeen>
  );
}

export function ProjectPrices() {
  return (
    <>
      <ul className={`${CARD} mt-10 divide-y divide-slate-200`}>
        {PROJECTS.map((p) => (
          <li key={p.name} className="grid gap-2 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:px-6">
            <div>
              <h3 className="font-semibold text-slate-950">{p.name}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{p.body}</p>
            </div>
            <p className="font-semibold text-slate-950 sm:text-right">{p.from === null ? 'Custom quotation' : `Starting at ${usd(p.from)}`}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600">
          These are indicative starting prices. The final price depends on your requirements, complexity and scope. Every project begins with a consultation and a formal proposal.
        </p>
        <ConsultButton placement="projects" interest="project" tone="secondary" className="shrink-0">Discuss Your Project</ConsultButton>
      </div>
    </>
  );
}

export function IndustryCards({ placement, headingLevel: Name = 'h3' }: { placement: string; headingLevel?: 'h2' | 'h3' }) {
  const [first, ...rest] = BUSINESS_INDUSTRY_LIST;
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
      <article id={first.key} className="rounded-2xl bg-[#071226] p-6 text-white sm:p-8 md:col-span-2 lg:col-span-6 lg:grid lg:grid-cols-2 lg:gap-12">
        <div>
          <BusinessIcon name={first.icon} />
          <Name className="mt-5 text-2xl font-bold tracking-tight">{first.name}</Name>
          <p className="mt-3 text-lg leading-relaxed text-slate-300">{first.body}</p>
        </div>
        <div className="mt-6 lg:mt-0">
          <ul className="grid gap-3 sm:grid-cols-2">
            {first.solutions.map((s) => <li key={s} className="flex gap-2.5 text-slate-200"><Check className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />{s}</li>)}
          </ul>
          <Link href={first.href!} className="mt-6 inline-flex min-h-[3rem] items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 hover:bg-blue-50">
            See commercial cleaning solutions <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </article>
      {rest.map((industry, i) => (
        <article key={industry.key} id={industry.key} className={`${CARD} flex flex-col p-6 ${i < 3 ? 'lg:col-span-2' : 'lg:col-span-3'} ${i === rest.length - 1 ? 'md:col-span-2' : ''}`}>
          <BusinessIcon name={industry.icon} />
          <Name className="mt-5 text-lg font-semibold text-slate-950">{industry.name}</Name>
          <p className="mt-2 leading-relaxed text-slate-600">{industry.body}</p>
          <p className="mb-5 mt-4 text-[15px] leading-relaxed text-slate-700">{industry.solutions.join(' · ')}</p>
          <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1">
            <ConsultLink placement={`${placement}_${industry.key}`} industry={industry.key}>
              Discuss your business<span className="sr-only"> in {industry.name}</span>
            </ConsultLink>
            {industry.iot && <Link href="/solutions" className="py-1 text-sm font-semibold text-slate-700 underline-offset-4 hover:text-blue-700 hover:underline">See Industrial IoT</Link>}
          </div>
        </article>
      ))}
    </div>
  );
}

function ProjectImage({ image }: { image: Project['image'] }) {
  return (
    <div className={`flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-slate-200 ${image.logo ? 'bg-slate-50' : image.width / image.height > 3 ? 'bg-[#f3f6fc]' : 'bg-[#0b1020]'}`}>
      <Image src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy"
        className={image.logo ? 'h-auto w-2/5' : image.width / image.height > 3 ? 'h-auto w-full' : 'h-full w-full object-contain'} />
    </div>
  );
}

/** The portfolio. `detailed` adds captions and everything that was built. */
export function Work({ detailed = false, headingLevel = 'h3' }: { detailed?: boolean; headingLevel?: 'h2' | 'h3' }) {
  const Name = headingLevel;
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-2">
      {WORK.map((p) => (
        <article key={p.slug} id={p.slug} className={`${CARD} flex flex-col overflow-hidden`}>
          <ProjectImage image={p.image} />
          <div className="flex flex-1 flex-col p-6">
            {detailed && <p className="mb-4 text-sm text-slate-600">{p.image.caption}</p>}
            <Label>{p.kind}</Label>
            <Name className="mt-2 text-xl font-bold text-slate-950">{p.name}</Name>
            <p className="mt-2 leading-relaxed text-slate-600">{p.body}</p>
            {detailed && (
              <>
                <p className="mt-5 font-semibold text-slate-950">What we built</p>
                <ul className="mt-3 grid gap-2">
                  {p.built.map((b) => <li key={b} className="flex gap-2.5 text-[15px] text-slate-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />{b}</li>)}
                </ul>
                {p.planned && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{p.planned}</p>}
              </>
            )}
            <p className="mb-5 mt-4 text-[15px] leading-relaxed text-slate-700"><strong>Status:</strong> {p.status}</p>
            {p.link && (
              <TrackedLink href={p.link.href} event="portfolio_link_click" eventProps={{ project: p.slug }}
                {...(p.link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="mt-auto inline-flex items-center gap-1.5 self-start py-1 text-sm font-semibold text-blue-700 hover:text-blue-900">
                {p.link.label}
                {p.link.href.startsWith('http') ? <><ArrowUpRight className="h-4 w-4" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </TrackedLink>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

/** The home page's two divisions, right under the hero (English only). */
export function Divisions() {
  const cards = [
    { key: 'iot', icon: Radio, href: '/platform', name: 'VexaOs Industrial IoT', body: 'Monitor equipment and spaces with sensors, gateways, cloud insights and apps.', link: 'Explore Industrial IoT' },
    { key: 'business', icon: Workflow, href: BUSINESS, name: 'VexaOs Business Solutions', body: 'Automate workflows, connect your systems and build custom software with a dedicated technology partner.', link: 'Explore Business Solutions' },
  ];
  return (
    <section aria-labelledby="divisions" className="px-4 pb-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 id="divisions" className="mb-5 text-center text-lg font-semibold text-slate-900">One technology company. Two ways to help.</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map(({ key, icon: Icon, href, name, body, link }) => (
            <TrackedLink key={key} href={href} event="division_click" eventProps={{ division: key, placement: 'home' }} className={`${CARD} group flex gap-4 p-5 transition-colors hover:border-blue-300 sm:p-6`}>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span>
                <span className="block text-lg font-semibold text-slate-950">{name}</span>
                <span className="mt-1 block leading-relaxed text-slate-600">{body}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:text-blue-900">{link}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
              </span>
            </TrackedLink>
          ))}
        </div>
      </div>
    </section>
  );
}
