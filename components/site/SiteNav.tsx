'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { trackEvent, type MarketingEvent } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n/config';
import VexaLogo from './VexaLogo';
import LocaleSwitcher from './LocaleSwitcher';

export interface NavItem {
  href: string;
  label: string;
  description?: string;
  badge?: string;
}
export interface NavGroup {
  label: string;
  href: string;
  items?: NavItem[];
  /** A wide panel with several short lists, instead of `items`. */
  columns?: { title: string; items: NavItem[] }[];
  /** Other paths that belong to this entry. */
  match?: string[];
  /** Current only on this exact page (its subpages belong to another entry). */
  exact?: boolean;
  /** Set when the link leads to a page in another language. */
  lang?: string;
}
export interface NavLabels {
  home: string;
  main: string;
  skip: string;
  openMenu: string;
  closeMenu: string;
  bookDemo: string;
  language: string;
}

/** Hrefs arrive already localized from the layout. */
export default function SiteNav({ locale, groups, ctaHref, ctaEvent, homeHref, t }: { locale: Locale; groups: NavGroup[]; ctaHref: string; ctaEvent: MarketingEvent; homeHref: string; t: NavLabels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // dark product pages (the Locate Node and Mobile Gateway stories) get a dark bar; the open mobile menu is always light
  const dark = /\/(locate-node|products\/mobile-gateway(\/unsubscribe)?)\/?$/.test(pathname ?? '') && !open;
  const isActive = (group: NavGroup) => (group.match ?? [group.href]).some((href) => pathname === href || (!group.exact && pathname.startsWith(`${href}/`)));
  // Mobile: the grouped (English) menus fold up. The other languages keep their open lists.
  const folds = groups.some((g) => g.columns);
  const onCta = () => trackEvent(ctaEvent, ctaEvent === 'nav_demo_click' ? { locale } : { placement: 'nav' });
  const mobileLink = (item: NavItem) => (
    <Link href={item.href} onClick={() => setOpen(false)} className={`flex flex-wrap items-center gap-2 pl-3 text-slate-700 ${folds ? 'min-h-[2.75rem] text-base' : 'py-1.5 text-sm'}`}>
      {item.label}
      {item.badge && <span className={badgeCls}>{item.badge}</span>}
    </Link>
  );
  const badgeCls = 'rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200';

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors ${dark ? (scrolled ? 'border-b border-white/10 bg-[#04060b]/75 backdrop-blur-xl' : 'bg-transparent') : scrolled || open ? 'border-b border-slate-200/70 bg-white/85 backdrop-blur-xl' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-blue-700">
        {t.skip}
      </a>
      <nav aria-label={t.main} className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href={homeHref} aria-label={t.home} className="rounded-lg">
          <VexaLogo tone={dark ? 'light' : 'dark'} />
        </Link>

        {/* Desktop */}
        <ul className="hidden items-center gap-0.5 xl:flex">
          {groups.map((group) => (
            <li key={group.href} className="group relative"
              onKeyDown={(e) => { if (e.key === 'Escape') (document.activeElement as HTMLElement | null)?.blur(); }}>
              <Link href={group.href} hrefLang={group.lang} lang={group.lang} aria-current={isActive(group) ? (pathname === group.href ? 'page' : 'true') : undefined}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${dark ? 'text-slate-200 hover:text-white' : isActive(group) ? 'text-blue-700' : 'text-slate-700 hover:text-slate-900'}`}>
                {group.label}
                {(group.items || group.columns) && <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />}
              </Link>
              {group.columns && (
                <div className="invisible absolute -left-4 top-full pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="grid w-[46rem] grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-blue-900/10">
                    {group.columns.map((col) => (
                      <div key={col.title}>
                        <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">{col.title}</p>
                        <ul>
                          {col.items.map((item) => (
                            <li key={item.href}>
                              <Link href={item.href} className="flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 hover:bg-blue-50">
                                {item.label}
                                {item.badge && <span className={badgeCls}>{item.badge}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {group.items && (
                <div className="invisible absolute left-1/2 top-full w-80 -translate-x-1/2 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-blue-900/10">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block rounded-xl px-3 py-2.5 hover:bg-blue-50">
                          <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                            {item.label}
                            {item.badge && <span className={badgeCls}>{item.badge}</span>}
                          </span>
                          {item.description && <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-500">{item.description}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <LocaleSwitcher locale={locale} label={t.language} tone={dark ? 'light' : 'dark'} />
          <Link href={ctaHref} onClick={onCta}
            className="hidden whitespace-nowrap rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 sm:inline-flex">
            {t.bookDemo}
          </Link>
          <button type="button" className={`inline-flex h-10 w-10 items-center justify-center rounded-xl xl:hidden ${dark ? 'text-white hover:bg-white/10' : 'text-slate-800 hover:bg-slate-100'}`}
            aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t.closeMenu : t.openMenu} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile */}
      {open && (
        <div id="mobile-menu" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 pb-6 pt-2 xl:hidden">
          {folds && (
            <Link href={ctaHref} onClick={() => { onCta(); setOpen(false); }} className="mb-2 mt-2 flex min-h-[3rem] w-full items-center justify-center rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white sm:hidden">
              {t.bookDemo}
            </Link>
          )}
          {folds && <Link href={homeHref} onClick={() => setOpen(false)} className="flex min-h-[3rem] items-center border-b border-slate-100 text-base font-semibold text-slate-900">Home</Link>}
          {groups.map((group) => (folds && (group.items || group.columns) ? (
            <details key={group.href} className="group border-b border-slate-100">
              <summary className="flex min-h-[3rem] cursor-pointer list-none items-center justify-between text-base font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                {group.label}
                <ChevronDown className="h-5 w-5 text-slate-600 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <div className="pb-3">
                {(group.columns ?? [{ title: '', items: group.items ?? [] }]).map((col) => (
                  <div key={col.title}>
                    {col.title && <p className="pl-3 pt-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">{col.title}</p>}
                    <ul>{col.items.map((item) => <li key={item.href}>{mobileLink(item)}</li>)}</ul>
                  </div>
                ))}
              </div>
            </details>
          ) : (
            <div key={group.href} className={`border-b border-slate-100 ${folds ? '' : 'py-3'}`}>
              <Link href={group.href} hrefLang={group.lang} lang={group.lang} onClick={() => setOpen(false)}
                className={`text-base font-semibold text-slate-900 ${folds ? 'flex min-h-[3rem] items-center' : 'block py-1.5'}`}>{group.label}</Link>
              {group.items && <ul className="mt-1 space-y-0.5">{group.items.map((item) => <li key={item.href}>{mobileLink(item)}</li>)}</ul>}
            </div>
          )))}
          {!folds && (
            <Link href={ctaHref} onClick={onCta} className="mt-4 flex w-full items-center justify-center rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">
              {t.bookDemo}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
