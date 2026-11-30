import content from '../../../../data/verticals/wholesale.json';
import type {Locale} from '@/lib/i18n/config';
export const TRADEBRIDGE=content;
export const tradePath=(locale:Locale,suffix='')=>'/'+locale+'/preview/wholesale'+(suffix?'/'+suffix:'');
export type TradeQuoteItem = {
  slug: string;
  title: Record<Locale, string>;
  sku: string | null;
  unitsPerCarton: number | null;
  minCartons: number;
  maxCartons: number;
};
export const tradeArticle=(slug:string)=>content.articles.find(a=>a.slug===slug)??null;
