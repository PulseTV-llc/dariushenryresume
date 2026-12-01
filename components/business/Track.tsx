'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { rememberVisit } from '@/lib/business/attribution';
import { trackEvent, type MarketingEvent } from '@/lib/analytics';

/** Reports a page view once. `page` is a fixed name, never a URL. */
export function TrackPage({ event, page }: { event: MarketingEvent; page: string }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent(event, { page });
  }, [event, page]);
  return null;
}

/** Reports once, when a visitor has actually scrolled its content into view. */
export function TrackSeen({ event, placement, children }: { event: MarketingEvent; placement: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      trackEvent(event, { placement });
    }, { rootMargin: '-25% 0px' });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [event, placement]);
  return <div ref={ref}>{children}</div>;
}

/** Remembers how the visitor found the site, in their own browser only (see lib/business/attribution.ts). */
export function RememberVisit() {
  const pathname = usePathname();
  useEffect(() => rememberVisit(), [pathname]);
  return null;
}
