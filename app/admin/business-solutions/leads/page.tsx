import type { Metadata } from 'next';
import LeadsInbox from '@/components/business-admin/LeadsInbox';

export const metadata: Metadata = { title: 'Consultation requests', robots: { index: false, follow: false } };

export default function Page() {
  return <div className="min-h-screen bg-slate-50 text-slate-900"><LeadsInbox /></div>;
}
