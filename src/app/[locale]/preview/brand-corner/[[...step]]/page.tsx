import type { Metadata } from 'next';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import type { Locale } from '@/lib/i18n/config';
import { BrandCorner } from '../storefront';
import { assets, products } from '../catalogue';
import '../storefront.css';

const pages = new Set(['shop', 'cart', 'checkout', 'order', 'about', 'help', 'owner', 'favorites']);

type Input = {
  params: Promise<{ locale: string; step?: string[] }>;
  searchParams: Promise<{ category?: string; q?: string; budget?: string; brand?: string }>;
};

export async function generateMetadata({ params }: Input): Promise<Metadata> {
  const { step, locale } = await params;
  const ar = locale === 'ar';
  const product = step?.[0] === 'product' && products.find(item => item.id === step[1]);
  const title = (product ? product.name[ar ? 'ar' : 'en'] + ' | ' : '') + 'Fashion Brand Corner';
  return {
    title,
    description: ar ? 'تسوّقي الأزياء والإكسسوارات والساعات ومنتجات العناية من Fashion Brand Corner.' : 'Explore fashion, accessories, watches and beauty at Fashion Brand Corner.',
    robots: { index: false, follow: false },
    icons: { icon: assets + '/logo.jpg' },
  };
}

export default async function Preview({ params, searchParams }: Input) {
  const { locale, step = [] } = await params;
  if (locale !== 'ar' && locale !== 'en') notFound();
  const [screen = 'home', id] = step;
  if (screen === 'product' ? step.length !== 2 || !products.some(item => item.id === id)
    : screen === 'order' ? step.length !== 2 || !/^BC-[A-Z0-9]{8}$/.test(id)
    : screen === 'home' ? step.length > 0 : step.length !== 1 || !pages.has(screen)) notFound();

  const query = screen === 'shop' ? await searchParams : {};
  const campaignImages: Record<string,string> = {};
  for (const name of ['hero-winter','hero-accessories','hero-gifts','hero-beauty','collection-fashion','collection-beauty','collection-accessories','collection-lifestyle']) {
    const url = assets + '/campaign/' + name + '.webp';
    if (existsSync(join(process.cwd(), 'public', url.slice(1)))) campaignImages[name] = url;
  }
  return <BrandCorner campaignImages={campaignImages} key={locale + ':' + screen + ':' + (id ?? '') + ':' + (query.budget ?? '') + ':' + (query.brand ?? '')} initialBrand={query.brand} initialBudget={query.budget} locale={locale as Locale} screen={screen} id={id} category={query.category} query={query.q} />;
}
