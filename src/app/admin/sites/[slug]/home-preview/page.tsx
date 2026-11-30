import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { CustomPageRenderer } from '@/components/cms/CustomPageRenderer';
import { getPageByRouteKey } from '@/lib/db/cms';
import { getSiteBySlug } from '@/lib/db/repositories';
import { verifySessionToken } from '@/lib/security/auth';

export default async function HomePreview({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ locale?: string }>;
}) {
  const token = (await cookies()).get('mavvix_admin_session')?.value;
  if (!token || !verifySessionToken(token)) notFound();
  const { slug } = await params;
  const locale = (await searchParams).locale === 'ar' ? 'ar' : 'en';
  const site = getSiteBySlug(slug);
  if (!site) notFound();
  const content = getPageByRouteKey(slug, '/');
  if (!content) notFound();
  return <div lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
    <h1 className="px-5 py-4 text-lg font-semibold">{locale === 'ar' ? 'معاينة خاصة لأقسام الرئيسية' : 'Private homepage section preview'}</h1>
    <CustomPageRenderer site={site} {...content} locale={locale} onlySections />
  </div>;
}
