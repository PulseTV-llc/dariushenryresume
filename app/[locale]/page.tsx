import { notFound } from 'next/navigation';
import PageView from '@/components/site/PageView';
import HomeEn, { HOME_META } from '@/components/business/HomeEn';
import { pageMeta } from '../metadata';
import { isLocale } from '@/lib/i18n/config';
import { getContent } from '@/lib/i18n/content';

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (!isLocale(params.locale)) return {};
  return pageMeta(params.locale, '/', params.locale === 'en' ? HOME_META : getContent(params.locale).pages.home.meta, true);
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (!isLocale(params.locale)) notFound();
  if (params.locale === 'en') return <HomeEn />;
  const c = getContent(params.locale);
  return <PageView locale={params.locale} c={c} page={c.pages.home} placement="home" home />;
}
