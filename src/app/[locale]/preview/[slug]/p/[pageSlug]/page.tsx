import { notFound } from 'next/navigation';
import { getSiteBySlug } from '@/lib/db/repositories';
import { getPageByRouteKey } from '@/lib/db/cms';
import { CustomPageRenderer } from '@/components/cms/CustomPageRenderer';
import { ContactDock } from '@/components/shared/ContactDock';
import { getVertical } from '@/lib/verticals/registry';

interface Props {
  params: Promise<{
    locale: 'ar' | 'en';
    slug: string;
    pageSlug: string;
  }>;
}

export default async function CustomDynamicPage(props: Props) {
  const params = await props.params;
  const { locale, slug, pageSlug } = params;

  const site = getSiteBySlug(slug);
  if (!site) notFound();
  const sector = getVertical(slug);

  const routeKey = `/p/${pageSlug}`;
  const cmsData = getPageByRouteKey(slug, routeKey);

  if (!cmsData || cmsData.page.status !== 'published') {
    notFound();
  }

  return (
    <>
      <CustomPageRenderer
        site={site}
        page={cmsData.page}
        sections={cmsData.sections}
        locale={locale}
      />
      {sector && <ContactDock locale={locale} sector={sector.slug} />}
    </>
  );
}
