import type { NavGroup, NavItem } from '@/components/site/SiteNav';
import { AGENCY_PATH, PARTNERSHIP_PATH, PORTFOLIO, SERVICES_PATH, serviceHref } from './routes';
import { SERVICE_LIST } from './services';

/**
 * The English navigation: Home, Services, Development Partnerships, Agency Partners, Portfolio, About, Contact.
 * `current` is the navigation every other language uses. Its platform, product and solution links are kept, inside the
 * Industrial IoT column of the Services menu, so every IoT product stays one click away.
 */
export function englishNav(current: NavGroup[], storeOpen: boolean): NavGroup[] {
  const at = (href: string) => current.find((g) => g.href === href);
  const brief = (items: NavItem[] = []) => items.map(({ href, label, badge }) => ({ href, label, badge }));
  const iot: NavItem[] = [
    { href: serviceHref('industrial-iot'), label: 'Industrial IoT services' },
    { href: '/platform', label: 'How the platform works' },
    ...brief(at('/products')?.items),
    { href: '/solutions', label: 'IoT solutions by industry' },
    ...(storeOpen ? [{ href: '/store', label: 'Store' }] : []),
  ];
  const software = SERVICE_LIST.filter((s) => s.slug !== 'industrial-iot' && s.slug !== 'white-label-development');
  return [
    { label: 'Home', href: '/', exact: true },
    {
      label: 'Services', href: SERVICES_PATH, match: [SERVICES_PATH, '/platform', '/products', '/solutions', '/store', '/locate-node', '/business-solutions'],
      columns: [
        { title: 'Software development', items: [...software.slice(0, 5).map((s) => ({ href: serviceHref(s.slug), label: s.name })), { href: SERVICES_PATH, label: 'All services' }] },
        { title: 'Integration and growth', items: [...software.slice(5).map((s) => ({ href: serviceHref(s.slug), label: s.name })), { href: serviceHref('white-label-development'), label: 'White-label development' }] },
        { title: 'Industrial IoT', items: iot },
      ],
    },
    { label: 'Development Partnerships', href: PARTNERSHIP_PATH },
    { label: 'Agency Partners', href: AGENCY_PATH },
    { label: 'Portfolio', href: PORTFOLIO },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];
}
