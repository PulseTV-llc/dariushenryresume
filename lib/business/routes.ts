/** Paths of the English-only development services pages (see ENGLISH_ONLY in lib/i18n/config.ts). */
export const SERVICES_PATH = '/services';
export const PARTNERSHIP_PATH = '/development-partnership';
export const AGENCY_PATH = '/agency-partners';
export const PORTFOLIO = '/portfolio';
export const CONSULTATION = '/consultation';
export const THANK_YOU = '/consultation/thank-you';
export const PRIVACY = '/privacy';
/** Industry pages from the first release. Still published, linked from the footer and the services page. */
export const BUSINESS_INDUSTRIES = '/business-solutions/industries';
export const COMMERCIAL_CLEANING = '/business-solutions/industries/commercial-cleaning';

export const serviceHref = (slug: string) => `${SERVICES_PATH}/${slug}`;

/** Inquiry types: which form the visitor is filling in. */
export type InquiryKind = 'project' | 'partnership' | 'agency';

/** A link to the inquiry form that remembers what the visitor was reading about. */
export function consultationHref(o: { interest?: string; industry?: string; type?: InquiryKind } = {}): string {
  const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
  return q ? `${CONSULTATION}?${q}` : CONSULTATION;
}
