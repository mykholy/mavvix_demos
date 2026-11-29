import type { Metadata } from 'next';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/security/auth';
import { notFound } from 'next/navigation';
import { getSiteBySlug } from '@/lib/db/repositories';
import { getPageByRouteKey, getPublishedCmsPage } from '@/lib/db/cms';
import { CustomPageRenderer } from '@/components/cms/CustomPageRenderer';
import { ContactDock } from '@/components/shared/ContactDock';
import { getVertical } from '@/lib/verticals/registry';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ preview?: string }>;
  params: Promise<{
    locale: 'ar' | 'en';
    slug: string;
    pageSlug: string;
  }>;
}

const readPublishedPage = cache(getPublishedCmsPage);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  if ((await searchParams).preview === 'draft') return { robots: { index: false, follow: false } };
  const { locale, slug, pageSlug } = await params;
  const document = readPublishedPage(slug, '/p/' + pageSlug);
  if (!document) return {};
  const page = document.page;
  return {
    title: locale === 'ar' ? page.seo_title_ar || page.title_ar : page.seo_title_en || page.title_en,
    description: locale === 'ar' ? page.seo_desc_ar : page.seo_desc_en,
  };
}

export default async function CustomDynamicPage(props: Props) {
  const params = await props.params;
  const { locale, slug, pageSlug } = params;

  const site = getSiteBySlug(slug);
  if (!site) notFound();
  const sector = getVertical(slug);

  const routeKey = `/p/${pageSlug}`;
  const draft = (await props.searchParams).preview === 'draft';
  if (draft) {
    const token = (await cookies()).get('mavvix_admin_session')?.value;
    if (!token || !verifySessionToken(token)) notFound();
  }
  const cmsData = draft ? getPageByRouteKey(slug, routeKey) : readPublishedPage(slug, routeKey);

  if (!cmsData) {
    notFound();
  }

  return (
    <>
      {draft && <p className="bg-amber-100 p-3 text-center font-semibold text-slate-950">{locale === 'ar' ? 'معاينة المسودة الخاصة' : 'Private draft preview'}</p>}
      <CustomPageRenderer
        site={site}
        page={cmsData.page}
        sections={cmsData.sections}
        locale={locale}
      />
      {!draft && sector && <ContactDock locale={locale} sector={sector.slug} />}
    </>
  );
}
