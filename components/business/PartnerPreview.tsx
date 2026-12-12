import { CheckCircle2, CircleDot, GitPullRequest, MessageSquare } from 'lucide-react';
import { PARTNERSHIP as P } from '@/lib/business/config';

/**
 * An illustration of a monthly partnership view: hours used, shipped work and what is next.
 * Generic sample content, not a real client. It is decorative for screen readers, which get one summary sentence.
 */
const SHIPPED = ['Customer portal: invoice download', 'CRM sync for new leads', 'AI summary for support tickets'];
const NEXT = ['Role permissions for managers', 'Weekly operations report'];

export default function PartnerPreview() {
  const used = 14.5;
  return (
    <figure className="relative">
      <div aria-hidden="true" className="overflow-hidden rounded-2xl bg-[#0b1324] text-slate-200 shadow-2xl shadow-blue-950/20 ring-1 ring-slate-900/10">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-3 text-xs text-slate-400">Development partnership · Monthly report</span>
        </div>
        <div className="grid gap-px bg-white/10 sm:grid-cols-[1.1fr_1fr]">
          <div className="bg-[#0b1324] p-5">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Hours this month</p>
            <p className="mt-2 text-3xl font-semibold text-white">{used} <span className="text-base font-normal text-slate-400">of {P.hours}</span></p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-sky-400" style={{ width: `${(used / P.hours) * 100}%` }} /></div>
            <p className="mt-5 text-xs uppercase tracking-[0.14em] text-slate-400">Shipped</p>
            <ul className="mt-2 space-y-2 text-sm">
              {SHIPPED.map((s) => <li key={s} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{s}</li>)}
            </ul>
          </div>
          <div className="bg-[#0b1324] p-5">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Up next</p>
            <ul className="mt-2 space-y-2 text-sm">
              {NEXT.map((s) => <li key={s} className="flex gap-2"><CircleDot className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />{s}</li>)}
            </ul>
            <div className="mt-5 rounded-xl bg-white/5 p-3 text-sm ring-1 ring-white/10">
              <p className="flex items-center gap-2 text-xs text-slate-400"><GitPullRequest className="h-3.5 w-3.5" />Ready for review</p>
              <p className="mt-1 text-white">Manager approval workflow</p>
            </div>
            <div className="mt-3 rounded-xl bg-sky-400/10 p-3 text-sm ring-1 ring-sky-400/20">
              <p className="flex items-center gap-2 text-xs text-sky-300"><MessageSquare className="h-3.5 w-3.5" />Your developer</p>
              <p className="mt-1 text-slate-100">Approval flow is on staging. Can you test it before Friday?</p>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-slate-500">Illustration of a monthly progress view, with sample content.</figcaption>
    </figure>
  );
}
