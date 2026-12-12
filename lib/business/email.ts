/**
 * SERVER ONLY. The two emails about a consultation request, sent through Resend (the platform's email provider) with
 * plain fetch. A failed email never fails the request: the lead is already saved, and the outcome is in its history.
 *
 * Nothing is sent unless this is the PRODUCTION deployment, so previews and local testing can never email a real person.
 *
 * Environment (see docs/business-solutions-launch.md):
 *   RESEND_API_KEY                       secret; sending access only
 *   CONSULTATION_EMAIL_FROM              e.g. VexaOs Business Solutions <hello@vexaos.io> (a domain verified in Resend)
 *   CONSULTATION_NOTIFY_EMAIL            who hears about new requests
 *   CONSULTATION_CONFIRMATION_EMAIL=on   also send the customer confirmation (off unless it is exactly "on")
 */
import {
  BUDGET_OPTIONS, CHALLENGE_OPTIONS, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS, INQUIRY_OPTIONS, TIMELINE_OPTIONS, availabilityText, type ConsultationRequest,
} from './consultation';

type Env = Record<string, string | undefined>;
export type Outcome = 'sent' | 'off' | 'not configured' | 'not production' | 'failed';
export interface Message { to: string; subject: string; text: string; replyTo?: string; key: string }

export const leadUrl = (id: string, env: Env = process.env) =>
  `https://${env.ADMIN_HOST || 'admin.vexaos.io'}/admin/business-solutions/leads?lead=${encodeURIComponent(id)}`;

/** Plain text only, so nothing a visitor types can become markup. The subject is a single line. */
export function internalMessage(r: ConsultationRequest, id: string, repeated: boolean, to: string, env: Env = process.env): Message {
  const row = (label: string, value: string | null | undefined) => `${label}: ${value || 'Not given'}`;
  return {
    to,
    key: `consultation-internal-${r.submission_id}`,
    replyTo: r.email,
    subject: `New inquiry (${r.inquiry_type === 'agency' ? 'agency partner' : r.inquiry_type}) — ${r.company}`.replace(/[\r\n]+/g, ' '),
    text: [
      ...(repeated ? ['This prospect already has an open lead. This new request has been added to its history.', ''] : []),
      row('Looking for', INQUIRY_OPTIONS[r.inquiry_type]),
      row('Name', `${r.first_name} ${r.last_name}`),
      row('Company', r.company),
      row('Company type', INDUSTRY_OPTIONS[r.industry]),
      row('Services', r.challenges.map((c) => CHALLENGE_OPTIONS[c]).join('; ')),
      '',
      row('Email', r.email),
      row('Phone', r.phone),
      row('Website', r.website),
      row('Employees', r.employees && EMPLOYEE_OPTIONS[r.employees]),
      row('Budget', BUDGET_OPTIONS[r.budget]),
      row('Timeline', TIMELINE_OPTIONS[r.timeline]),
      row('Requested availability (not a booked meeting)', availabilityText(r)),
      '',
      'Project description:',
      r.message || 'Not given',
      '',
      `Open the record (sign-in required): ${leadUrl(id, env)}`,
    ].join('\n'),
  };
}

/** Contains nothing the visitor typed, so the form cannot be used to send someone else a message. */
export function customerMessage(r: Pick<ConsultationRequest, 'email' | 'submission_id'>): Message {
  return {
    to: r.email,
    key: `consultation-customer-${r.submission_id}`,
    subject: 'We’ve Received Your Inquiry | VexaOs',
    text: [
      'Thank you for reaching out to VexaOs.',
      'We’ve received your inquiry and look forward to learning more about what you want to build.',
      'We will reply by email to arrange a consultation. No meeting is scheduled until we have agreed a time with you.',
      'VexaOs',
      'Your Vision. Our Technology.',
    ].join('\n\n'),
  };
}

async function send(m: Message, env: Env): Promise<Outcome> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': m.key },
      body: JSON.stringify({ from: env.CONSULTATION_EMAIL_FROM, to: [m.to], subject: m.subject, text: m.text, ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) return 'sent';
    console.error('consultation.email_failed', res.status);   // the status only: no addresses, no message
  } catch (e) {
    console.error('consultation.email_failed', e instanceof Error ? e.name : 'unknown');
  }
  return 'failed';
}

/** The customer hears from us only about a NEW lead, so repeated requests cannot flood somebody's inbox. */
export async function notify(r: ConsultationRequest, id: string, result: 'created' | 'repeated', env: Env = process.env): Promise<{ internal: Outcome; customer: Outcome }> {
  if (env.VERCEL_ENV !== 'production') return { internal: 'not production', customer: 'not production' };
  const ready = !!env.RESEND_API_KEY && !!env.CONSULTATION_EMAIL_FROM;
  const [internal, customer] = await Promise.all([
    ready && env.CONSULTATION_NOTIFY_EMAIL ? send(internalMessage(r, id, result === 'repeated', env.CONSULTATION_NOTIFY_EMAIL, env), env) : 'not configured' as const,
    env.CONSULTATION_CONFIRMATION_EMAIL !== 'on' || result !== 'created' ? 'off' as const : ready ? send(customerMessage(r), env) : 'not configured' as const,
  ]);
  return { internal, customer };
}
