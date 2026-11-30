import { query } from '@/lib/db';
import type { Locale } from '@/lib/i18n/config';

type Bilingual = Record<Locale, string>;
type StoredPortfolioService = {
  title?: Partial<Bilingual>;
  summary?: Partial<Bilingual>;
  rank?: number;
};

export function readPublicPortfolioServices<Details extends object>(sector: string) {
  return query<{ slug: string; category: string; content_json: string }>(
    'SELECT slug, category, content_json FROM portfolio_services WHERE vertical_slug = ? AND active = 1 ORDER BY slug',
    [sector],
  ).map(({ slug, category, content_json }) => {
    const data: StoredPortfolioService & Partial<Details> = JSON.parse(content_json);
    return {
      ...data,
      slug,
      category,
      title: { ar: data.title?.ar || data.title?.en || slug, en: data.title?.en || data.title?.ar || slug },
      summary: { ar: data.summary?.ar ?? '', en: data.summary?.en ?? '' },
    };
  }).sort((a, b) => (a.rank ?? Number.MAX_SAFE_INTEGER) - (b.rank ?? Number.MAX_SAFE_INTEGER));
}
