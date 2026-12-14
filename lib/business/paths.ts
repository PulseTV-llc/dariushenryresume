import { AGENCY_PATH, BUSINESS_INDUSTRIES, COMMERCIAL_CLEANING, CONSULTATION, PARTNERSHIP_PATH, PORTFOLIO, PRIVACY, SERVICES_PATH } from './routes';
import { SERVICE_PATHS } from './services';

/** English-only pages listed in the sitemap. The thank-you page is deliberately left out (noindex). */
export const BUSINESS_PATHS: { path: string; priority: number }[] = [
  { path: SERVICES_PATH, priority: 0.9 },
  { path: PARTNERSHIP_PATH, priority: 0.9 },
  { path: AGENCY_PATH, priority: 0.9 },
  ...SERVICE_PATHS.map((path) => ({ path, priority: 0.8 })),
  { path: PORTFOLIO, priority: 0.7 },
  { path: CONSULTATION, priority: 0.8 },
  { path: BUSINESS_INDUSTRIES, priority: 0.5 },
  { path: COMMERCIAL_CLEANING, priority: 0.6 },
  { path: PRIVACY, priority: 0.2 },
];
