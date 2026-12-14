import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { LEAD_RETENTION_YEARS, inWords } from '@/lib/business/config';
import { PRIVACY_VERSION } from '@/lib/business/consultation';
import { PRIVACY } from '@/lib/business/routes';
import { businessMeta } from '@/lib/business/seo';
import { ADDRESS, CONTACT_EMAIL } from '@/lib/site';

export const metadata = businessMeta(PRIVACY, 'Privacy Notice | VexaOs', 'What information the VexaOs website collects, how we use it, who processes it and the choices you have.');

/*
 * Describes what the website's code does as of PRIVACY_VERSION. If you change a form, a cookie, what is stored or who
 * processes it, change this page and bump PRIVACY_VERSION (lib/business/consultation.ts).
 * NEEDS the owner's review (and ideally a lawyer's) before launch: see docs/business-solutions-launch.md.
 */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mt-10"><h2 className="text-2xl font-semibold text-slate-950">{title}</h2><div className="mt-3 space-y-4">{children}</div></section>;
}
const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-2 pl-6">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  if ((await props.params).locale !== 'en') notFound();
  const updated = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${PRIVACY_VERSION}T00:00:00Z`));
  const email = <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-700 underline">{CONTACT_EMAIL}</a>;
  return (
    <article className="px-4 pb-20 pt-28 text-lg leading-relaxed text-slate-700 sm:px-6 sm:pt-36 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight text-slate-950">Privacy Notice</h1>
        <p className="mt-3 text-base text-slate-600">Last updated {updated}</p>
        <p className="mt-6">This notice covers the website at www.vexaos.io, including its software development services pages. The VexaOs monitoring apps and client projects may have their own terms.</p>

        <Part title="Information you give us">
          <p>When you send a form, we collect what you enter. Depending on the form, this may include:</p>
          <List items={[
            'Consultation requests: your name, business name, email, industry and challenges, plus any optional details you add, such as your phone number, website, company size, budget, preferred time and message.',
            'Demo requests: your contact details, what you want to monitor and your message.',
            'Product waitlists and the Mobile Gateway launch list: your email address and the details the form asks for.',
            'Store orders, when online checkout is available: your order and delivery details. Stripe handles the payment. We do not store your card details.',
          ]} />
          <p>Please do not send passwords, payment details or other sensitive information through these forms.</p>
        </Part>

        <Part title="Information collected automatically">
          <List items={[
            'Form protection: to limit spam, we use your IP address to create a one-way code for consultation requests, waitlists and the launch list. We do not save the IP address with those requests. The demo request form does save it. If a security check is shown on a form, Cloudflare processes your connection information to run it.',
            'How you found us: your browser may keep campaign tags, the website that referred you and the first page you visited, for up to 90 days. We receive these only if you send a consultation request. We do not store them if your browser sends a Global Privacy Control signal.',
            'Website analytics: Vercel Web Analytics reports page visits and actions, such as clicking a button or sending a form. We do not send it your name, your email address or what you enter in a form.',
            'Language and region: cookies remember your language choice and may suggest a language or a regional contact option based on your country.',
            'Store cart: your browser keeps the items in your cart.',
            'Server logs: our hosting providers process technical information, such as IP addresses and browser details, to run and protect the website.',
          ]} />
        </Part>

        <Part title="How we use it">
          <List items={[
            'To respond to your request, arrange a conversation and prepare a proposal if you ask for one.',
            'To provide the updates or products you asked for.',
            'To run, protect and improve the website.',
            'To understand which marketing leads to real enquiries.',
            'To meet our legal obligations.',
          ]} />
          <p>Sending a consultation request does not sign you up for marketing emails. We do not sell the information you send through our forms.</p>
        </Part>

        <Part title="Who processes it">
          <p>We use service providers to run the website. They include Vercel (hosting and analytics), Supabase and Google Firebase (data storage), Resend (email, when it is in use), Cloudflare (security checks, when they are in use) and Stripe (payments, when checkout is in use). We may also share information when the law requires it or to protect people, our rights or our services.</p>
          <p>VexaOs has an address in the United States, and our team may also work from other countries, including in Southeast Asia. Your information may be accessed or processed in those places and wherever our providers operate.</p>
        </Part>

        <Part title="How long we keep it">
          <p>We keep consultation requests for up to {inWords(LEAD_RETENTION_YEARS)} years after our last contact with you. If you become a client, or the law requires it, we may keep the records we need for longer. We keep other requests for as long as we need them to respond, manage our business relationship, keep necessary records and meet legal obligations. Codes used to limit spam on consultation requests are removed as newer requests arrive, once they are more than two days old. You can ask us to delete your information sooner.</p>
        </Part>

        <Part title="Your choices">
          <p>Email {email} to ask for a copy of your information, or to have it corrected or deleted. We may need to confirm your identity first. Depending on where you live, you may have other privacy rights. You can also clear this site’s cookies and stored data in your browser settings.</p>
        </Part>

        <Part title="Security and children">
          <p>We use safeguards such as restricted access to protect your information. No website can promise complete security. This website is for businesses and is not directed to children under 13.</p>
        </Part>

        <Part title="Changes and contact">
          <p>If we change this notice, we will update the date at the top. If you have questions, email {email} or write to VexaOs, {ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}, United States.</p>
        </Part>
      </div>
    </article>
  );
}
