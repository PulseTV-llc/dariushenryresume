/**
 * VexaOs Business Solutions: every price and service boundary on the site comes from this file.
 * Change a number here and the pages, FAQ and structured data all follow.
 *
 * This repository is public. Put nothing here that is not meant to be on the website
 * (no revenue targets, client names or internal rates).
 */
export const PARTNERSHIP = {
  monthly: 1000,
  onboarding: 1500,
  commitmentMonths: 3,
  technicalHours: 8,
  strategyMeetingMinutes: 45,
} as const;

export const CONSULTATION_MINUTES = 30;

/** `from: null` means the price is always quoted. */
export const PROJECTS: readonly { name: string; body: string; from: number | null }[] = [
  { name: 'Business workflow automation', body: 'Take one repetitive process from manual to automatic, end to end.', from: 1500 },
  { name: 'Professional business websites', body: 'A fast, credible website that turns visitors into enquiries.', from: 2500 },
  { name: 'Custom business dashboards', body: 'The numbers you run the business on, together in one place.', from: 3000 },
  { name: 'Custom business applications', body: 'Purpose-built software shaped around how your team works.', from: 5000 },
  { name: 'Advanced software integrations', body: 'Connect systems that were never designed to work together.', from: null },
  { name: 'Mobile application development', body: 'iOS and Android apps for your customers or your field team.', from: null },
];

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** Small counts as words in running text: 8 becomes "eight". */
export const inWords = (n: number) => WORDS[n] ?? String(n);
