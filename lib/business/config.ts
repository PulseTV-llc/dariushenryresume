/**
 * VexaOs development services: every price and service boundary on the site comes from this file.
 * Change a number here and the pages, FAQ and structured data all follow.
 *
 * This repository is public. Put nothing here that is not meant to be on the website
 * (no revenue targets, client names or internal rates).
 */

/** The Dedicated Development Partner plan, the main commercial offer. */
export const PARTNERSHIP = {
  name: 'Dedicated Development Partner',
  monthly: 2000,
  hours: 20,
  additionalHourly: 100,
} as const;

export const CONSULTATION_MINUTES = 30;

/** When calls can take place. `end` is when the last call must be over. Always shown as ET. */
export const CALL_HOURS = { start: 9, end: 16, zone: 'America/New_York', text: '9 AM and 4 PM ET' } as const;

/** How long an inquiry is kept after our last contact (see /privacy and the launch document). */
export const LEAD_RETENTION_YEARS = 2;

/** Indicative starting prices for scoped, one-time projects. `from: null` means the price is always quoted. */
export const PROJECTS: readonly { name: string; body: string; from: number | null }[] = [
  { name: 'Business workflow automation', body: 'Take one repetitive process from manual to automatic, end to end.', from: 1500 },
  { name: 'Custom administrative dashboards', body: 'The numbers you run the business on, together in one place.', from: 3000 },
  { name: 'Custom web applications', body: 'Purpose-built software shaped around how your team works.', from: 5000 },
  { name: 'Mobile application development', body: 'iOS and Android apps for your customers or your field team.', from: null },
  { name: 'SaaS platform development', body: 'A multi-customer product with accounts, billing and administration.', from: null },
  { name: 'API and systems integration', body: 'Connect systems that were never designed to work together.', from: null },
];

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** Small counts as words in running text: 8 becomes "eight". */
export const inWords = (n: number) => WORDS[n] ?? String(n);
