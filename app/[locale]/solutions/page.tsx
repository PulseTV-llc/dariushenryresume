import { notFound } from 'next/navigation';
import PageView from '@/components/site/PageView';
import { pageMeta } from '../../metadata';
import { isLocale } from '@/lib/i18n/config';
import { getContent } from '@/lib/i18n/content';

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (!isLocale(params.locale)) return {};
  return pageMeta(params.locale, '/solutions', getContent(params.locale).pages.solutions.meta);
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (!isLocale(params.locale)) notFound();
  const c = getContent(params.locale);
  return <PageView locale={params.locale} c={c} page={c.pages.solutions} placement="solutions" />;
}
