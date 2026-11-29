import { CustomPageRenderer } from '@/components/cms/CustomPageRenderer';
import { getPublishedNativeHome } from '@/lib/db/cms';
import { getSiteBySlug } from '@/lib/db/repositories';
import type { Locale } from '@/lib/i18n/config';

export function PublishedNativeHome({ sector, locale }: { sector: string; locale: Locale }) {
  const content = getPublishedNativeHome(sector);
  if (!content?.sections.length) return null;
  const site = getSiteBySlug(sector);
  if (!site) return null;
  return <div data-native-home-content><CustomPageRenderer site={site} {...content} locale={locale} onlySections /></div>;
}
