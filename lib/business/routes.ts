/** Paths of the Business Solutions pages. They exist in English only (see ENGLISH_ONLY in lib/i18n/config.ts). */
export const BUSINESS = '/business-solutions';
export const BUSINESS_INDUSTRIES = '/business-solutions/industries';
export const COMMERCIAL_CLEANING = '/business-solutions/industries/commercial-cleaning';
export const OUR_WORK = '/our-work';
export const CONSULTATION = '/consultation';
export const THANK_YOU = '/consultation/thank-you';
export const PRIVACY = '/privacy';

/** Listed in the English sitemap. The thank-you page is deliberately left out (noindex). */
export const BUSINESS_PATHS: { path: string; priority: number }[] = [
  { path: BUSINESS, priority: 0.9 },
  { path: COMMERCIAL_CLEANING, priority: 0.9 },
  { path: BUSINESS_INDUSTRIES, priority: 0.7 },
  { path: CONSULTATION, priority: 0.8 },
  { path: OUR_WORK, priority: 0.7 },
  { path: PRIVACY, priority: 0.2 },
];

/** A link to the consultation form that remembers what the visitor was reading about. */
export function consultationHref(o: { interest?: string; industry?: string } = {}): string {
  const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
  return q ? `${CONSULTATION}?${q}` : CONSULTATION;
}
