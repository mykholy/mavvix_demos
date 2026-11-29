import { readPublicPortfolioServices } from '@/lib/db/public-portfolio-services';
import type { TradeQuoteItem } from './data';

type TradeDetails = Pick<TradeQuoteItem, 'sku' | 'unitsPerCarton' | 'minCartons' | 'maxCartons'> & {
  body: Record<'ar' | 'en', string>;
  checkpoints: Record<'ar' | 'en', string[]>;
};

export function readTradeCatalogue() {
  return readPublicPortfolioServices<TradeDetails>('wholesale').map(item => ({
    ...item,
    sku: item.sku ?? null,
    unitsPerCarton: item.unitsPerCarton ?? null,
    minCartons: item.minCartons ?? 2,
    maxCartons: item.maxCartons ?? 1000,
  }));
}

export function readTradeItem(slug: string) {
  return readTradeCatalogue().find(item => item.slug === slug);
}
