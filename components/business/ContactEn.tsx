import { Handshake, Mail, MapPin, Radio } from 'lucide-react';
import ConsultationForm from './ConsultationForm';
import { TrackPage } from './Track';
import { Breadcrumbs, CARD, Label } from './ui';
import DemoForm from '@/components/site/DemoForm';
import { AGENCY_PATH } from '@/lib/business/routes';
import type { Content } from '@/lib/i18n/content';
import { ADDRESS, CONTACT_EMAIL, INDUSTRIES } from '@/lib/site';

export const CONTACT_META = {
  title: 'Contact VexaOs | Start Your Software Project',
  description: 'Tell us about your software project, development partnership or agency partnership. VexaOs replies by email to every inquiry. Industrial IoT demo requests welcome.',
};

/** The English Contact page: the project inquiry first, with routes for agencies and Industrial IoT demos. */
export default function ContactEn({ c }: { c: Content }) {
  return (
    <section className="px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <TrackPage event="business_page_view" page="contact" />
      <div className="mx-auto max-w-6xl">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Label>Contact</Label>
            <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl">Tell us what you want to build.</h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">Share a few details about your project. We will reply by email to arrange a free 30-minute consultation.</p>
            <ul className="mt-8 space-y-5 border-t border-slate-300 pt-6 text-slate-700">
              <li className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /><span>Prefer email? <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-700 underline">{CONTACT_EMAIL}</a></span></li>
              <li className="flex gap-3"><Handshake className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /><span>Running an agency? <a href={`${AGENCY_PATH}#apply`} className="font-semibold text-blue-700 underline">Apply to become an Agency Partner</a></span></li>
              <li className="flex gap-3"><Radio className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /><span>Interested in our IoT products? <a href="#iot-demo" className="font-semibold text-blue-700 underline">Request an Industrial IoT demo</a></span></li>
              <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /><span>{ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}</span></li>
            </ul>
          </div>
          <div className={`${CARD} p-5 sm:p-9`}><ConsultationForm /></div>
        </div>

        <details id="iot-demo" className={`${CARD} group mt-16 scroll-mt-28 p-5 sm:p-9`}>
          <summary className="cursor-pointer list-none text-xl font-semibold text-slate-950 hover:text-blue-700 [&::-webkit-details-marker]:hidden">
            Industrial IoT product demo <span className="block text-base font-normal text-slate-600">Sensors, gateways and monitoring. Open to request a demo.</span>
          </summary>
          <div className="mt-8"><DemoForm locale="en" t={c.common.form} industries={INDUSTRIES.map((i) => c.catalog.industries[i.slug].name)} /></div>
        </details>
      </div>
    </section>
  );
}
