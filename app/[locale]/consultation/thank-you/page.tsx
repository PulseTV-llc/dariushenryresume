import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { CARD, LinkButton } from '@/components/business/ui';
import { PORTFOLIO, SERVICES_PATH, THANK_YOU } from '@/lib/business/routes';
import { businessMeta } from '@/lib/business/seo';

export const metadata = businessMeta(THANK_YOU, 'Request Received | VexaOs', 'Thank you for contacting VexaOs.', false);

const PREPARE = [
  'Write down what you want to build or improve, in your own words.',
  'List the software and systems you use today.',
  'Gather any designs, documents or examples that help explain the idea.',
  'Think about your budget range and when you would like to start.',
];

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  return (
    <section className="px-4 pb-20 pt-28 sm:px-6 sm:pt-36 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <CheckCircle2 className="h-12 w-12 text-emerald-700" aria-hidden="true" />
        <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight text-slate-950">Thank You for Contacting VexaOs.</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-700">We’ve received your inquiry and look forward to learning more about what you want to build.</p>
        <p className="mt-3 text-lg leading-relaxed text-slate-700">Our team will contact you to confirm the next steps. Your meeting is not scheduled until we have agreed a time with you.</p>
        <div className={`${CARD} mt-10 p-6 sm:p-8`}>
          <h2 className="text-xl font-semibold text-slate-950">How to prepare</h2>
          <ol className="mt-5 space-y-4">
            {PREPARE.map((step, i) => (
              <li key={step} className="flex gap-4 text-slate-700">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700" aria-hidden="true">{i + 1}</span>{step}
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton href={PORTFOLIO}>See Our Portfolio</LinkButton>
          <LinkButton href={SERVICES_PATH}>Explore Our Services</LinkButton>
        </div>
      </div>
    </section>
  );
}
