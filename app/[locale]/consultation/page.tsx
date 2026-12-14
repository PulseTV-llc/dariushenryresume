import { notFound } from 'next/navigation';
import { Check, Mail } from 'lucide-react';
import ConsultationForm from '@/components/business/ConsultationForm';
import { TrackPage } from '@/components/business/Track';
import { CARD, Label } from '@/components/business/ui';
import { CALL_HOURS, CONSULTATION_MINUTES } from '@/lib/business/config';
import { CONSULTATION } from '@/lib/business/routes';
import { businessMeta } from '@/lib/business/seo';
import { CONTACT_EMAIL } from '@/lib/site';

export const metadata = businessMeta(CONSULTATION, 'Book a Free Software Development Consultation | VexaOs',
  `Request a free ${CONSULTATION_MINUTES}-minute consultation about custom software, mobile apps, AI integration, automation or a monthly development partnership.`);

const EXPECT = ['Talk through what you want to build', 'Get a clear recommendation: partnership or project', 'Decide whether VexaOs is the right partner'];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <section className="px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <TrackPage event="business_page_view" page="consultation" />
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Label>Free {CONSULTATION_MINUTES}-minute consultation</Label>
          <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.1] tracking-tight text-slate-950">Tell Us What You Want to Build.</h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Request a complimentary {CONSULTATION_MINUTES}-minute consultation. We’ll discuss your project, your current systems and whether a monthly development partnership or a scoped project fits better.
          </p>
          <p className="mt-4 text-lg font-medium leading-relaxed text-slate-900">No obligation. No unnecessary technical jargon. Just a practical conversation about your business.</p>
          <div className="mt-8 hidden border-t border-slate-300 pt-6 lg:block">
            <h2 className="font-semibold text-slate-950">What we’ll do together</h2>
            <ul className="mt-4 space-y-3">
              {EXPECT.map((e) => <li key={e} className="flex gap-3 text-slate-700"><Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />{e}</li>)}
            </ul>
            <p className="mt-6 text-slate-600">Calls take place between {CALL_HOURS.text}.</p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-slate-600"><Mail className="h-4 w-4" aria-hidden="true" />Prefer email? <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-700 underline">{CONTACT_EMAIL}</a></p>
          </div>
        </div>
        <div className={`${CARD} relative p-5 sm:p-9`}><ConsultationForm /></div>
      </div>
    </section>
  );
}
