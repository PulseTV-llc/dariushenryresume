import type { ReactNode } from 'react';
import { Breadcrumbs, Label } from './ui';

/** The top of every development services page: breadcrumbs, label, one strong headline, a summary and the actions. */
export default function PageHero({ crumbs, label, title, children, actions, aside }: {
  crumbs: { name: string; path: string }[]; label: string; title: string; children?: ReactNode; actions?: ReactNode; aside?: ReactNode;
}) {
  return (
    <section className="border-b border-slate-200 bg-white px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8">
      <div className={`mx-auto max-w-6xl ${aside ? 'grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center' : ''}`}>
        <div className={aside ? '' : 'max-w-3xl'}>
          <Breadcrumbs items={crumbs} />
          <div className="mt-8"><Label>{label}</Label></div>
          <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-slate-950 sm:text-5xl lg:text-[3.4rem]">{title}</h1>
          {children && <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-600">{children}</div>}
          {actions && <div className="mt-9 flex flex-col gap-3 sm:flex-row">{actions}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}
