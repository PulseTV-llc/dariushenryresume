import type { NavGroup, NavItem } from '@/components/site/SiteNav';
import { BUSINESS, BUSINESS_INDUSTRIES, COMMERCIAL_CLEANING, OUR_WORK } from './routes';

/**
 * The English navigation: both divisions side by side. `current` is the navigation every other language uses. All of
 * its platform, product, solution and store links are kept, inside the Industrial IoT menu.
 */
export function englishNav(current: NavGroup[], storeOpen: boolean): NavGroup[] {
  const at = (href: string) => current.find((g) => g.href === href)!;
  const platform: NavItem[] = [
    { href: '/platform', label: 'How the platform works' },
    { href: '/products', label: 'All products' },
    { href: '/solutions', label: 'All solutions' },
    ...(storeOpen ? [{ href: '/store', label: 'Store' }] : []),
    { href: '/contact', label: 'Book a demo' },
  ];
  // Short entries: these panels are for scanning.
  const brief = (items: NavItem[] = []) => items.map(({ href, label, badge }) => ({ href, label, badge }));
  return [
    {
      label: 'Industrial IoT', href: '/platform', match: ['/platform', '/products', '/solutions', '/store', '/locate-node'],
      columns: [
        { title: 'Platform', items: platform },
        { title: 'Products', items: brief(at('/products').items) },
        { title: 'Solutions', items: brief(at('/solutions').items) },
      ],
    },
    {
      label: 'Business Solutions', href: BUSINESS, exact: true,
      items: [
        { href: BUSINESS, label: 'Overview' },
        { href: `${BUSINESS}#business-automation`, label: 'Business Automation' },
        { href: `${BUSINESS}#custom-software`, label: 'Custom Software Development' },
        { href: `${BUSINESS}#systems-integration`, label: 'Systems Integration' },
        { href: `${BUSINESS}#technology-consulting`, label: 'Technology Consulting' },
        { href: `${BUSINESS}#partnership`, label: 'Monthly Partnership' },
        { href: BUSINESS_INDUSTRIES, label: 'Industries We Serve' },
      ],
    },
    {
      label: 'Industries', href: BUSINESS_INDUSTRIES,
      items: [
        { href: COMMERCIAL_CLEANING, label: 'Commercial Cleaning' },
        { href: BUSINESS_INDUSTRIES, label: 'All Business Solutions industries' },
        { href: '/solutions', label: 'Industrial IoT by industry' },
      ],
    },
    { label: 'Our Work', href: OUR_WORK },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];
}
