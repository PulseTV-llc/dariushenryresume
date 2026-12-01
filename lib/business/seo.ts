import type { Metadata } from 'next';
import { OG_IMAGES, SITE_URL } from '@/lib/site';
import { PARTNERSHIP, usd } from './config';
import type { Faq } from './content';
import { BUSINESS } from './routes';

const ORG = { '@id': `${SITE_URL}/#organization` };

/** Metadata for an English-only page: its own canonical URL and no language alternates. Titles are used as written. */
export function businessMeta(path: string, title: string, description: string, index = true): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: 'website', siteName: 'VexaOs', locale: 'en_US', title, description, url,
      images: [{ ...OG_IMAGES[0], alt: 'VexaOs' }],
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${SITE_URL}${item.path === '/' ? '' : item.path}` })),
});

export const faqSchema = (items: Faq[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const serviceSchema = (o: { name: string; description: string; path: string; audience?: string }) => ({
  '@context': 'https://schema.org', '@type': 'Service',
  name: o.name, description: o.description, url: `${SITE_URL}${o.path}`,
  serviceType: 'Business automation and technology consulting',
  provider: ORG, areaServed: { '@type': 'Country', name: 'United States' },
  ...(o.audience ? { audience: { '@type': 'BusinessAudience', name: o.audience } } : {}),
});

export const partnershipSchema = () => ({
  ...serviceSchema({
    name: 'VexaOs Business Automation Partnership', path: BUSINESS,
    description: `Ongoing technology consulting. Initial ${PARTNERSHIP.commitmentMonths}-month commitment and a one-time ${usd(PARTNERSHIP.onboarding)} onboarding fee.`,
  }),
  offers: {
    '@type': 'Offer', url: `${SITE_URL}${BUSINESS}#partnership`, priceCurrency: 'USD', price: PARTNERSHIP.monthly,
    priceSpecification: { '@type': 'UnitPriceSpecification', price: PARTNERSHIP.monthly, priceCurrency: 'USD', unitText: 'month' },
  },
});
