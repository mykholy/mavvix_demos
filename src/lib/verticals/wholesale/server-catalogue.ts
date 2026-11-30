import { query } from '@/lib/db';
import type { TradeQuoteItem } from './data';

type CatalogueItem = TradeQuoteItem & {
  category: string;
  summary: Record<'ar' | 'en', string>;
  body?: Record<'ar' | 'en', string>;
  checkpoints?: Record<'ar' | 'en', string[]>;
  rank?: number;
};

type StoredItem = Partial<Omit<CatalogueItem, 'slug' | 'category'>>;

export function readTradeCatalogue() {
  return query<{ slug: string; category: string; content_json: string }>(
    'SELECT slug, category, content_json FROM portfolio_services WHERE vertical_slug = ? AND active = 1 ORDER BY slug',
    ['wholesale'],
  ).map(({ slug, category, content_json }): CatalogueItem => {
    const item: StoredItem = JSON.parse(content_json);
    return {
      slug,
      category,
      title: { ar: item.title?.ar || item.title?.en || slug, en: item.title?.en || item.title?.ar || slug },
      summary: { ar: item.summary?.ar ?? '', en: item.summary?.en ?? '' },
      sku: item.sku ?? null,
      unitsPerCarton: item.unitsPerCarton ?? null,
      minCartons: item.minCartons ?? 2,
      maxCartons: item.maxCartons ?? 1000,
      body: item.body,
      checkpoints: item.checkpoints,
      rank: item.rank,
    };
  }).sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
}

export function readTradeItem(slug: string) {
  return readTradeCatalogue().find(item => item.slug === slug);
}
