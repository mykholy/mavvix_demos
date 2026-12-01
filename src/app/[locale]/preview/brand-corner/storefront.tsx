'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronRight, Globe2, Heart, MessageCircle, Minus, Pause, Play, Plus, Search, ShoppingBag, X } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import { assets, categories, checkoutTotals, facebook, imagePath, money, products, whatsapp, type Product } from './catalogue';
import sourceMedia from './source-media.json';

type PostMedia = { source: string; kind: string; shared: boolean; images: string[] };
const postMedia: Record<string, PostMedia> = sourceMedia;
const getPostMedia = (product: Product) => {
  const media = postMedia[product.id];
  return media && media.source === product.source && media.images.length ? media : undefined;
};
const needsIllustration = (product: Product) => !!product.concept && !getPostMedia(product);

type Line = { product: string; choice: string; quantity: number };
type Receipt = { id: string; total: number; quantity: number };
type LocalState = {
  cart: Line[];
  coupon: boolean;
  favorites?: string[];
  orders: Receipt[];
  catalog: Record<string, { price: number; visible: boolean }>;
};
const storageKey = 'mavvix.brand-corner.preview.v1';
const initialState: LocalState = { cart: [], coupon: false, favorites: [], orders: [], catalog: {} };
const initialSnapshot = JSON.stringify(initialState);
const subscribers = new Set<() => void>();
let memory = initialSnapshot;

function subscribe(callback: () => void) {
  subscribers.add(callback);
  const onStorage = (event: StorageEvent) => { if (event.key === storageKey) callback(); };
  window.addEventListener('storage', onStorage);
  return () => {
    subscribers.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

function snapshot() {
  try { return window.localStorage.getItem(storageKey) ?? memory; }
  catch { return memory; }
}

function parseState(value: string): LocalState {
  try {
    const state = JSON.parse(value) as LocalState;
    if (Array.isArray(state.cart) && Array.isArray(state.orders) && state.catalog) {
      return state;
    }
  } catch {}
  return initialState;
}

function saveState(update: (current: LocalState) => LocalState) {
  memory = JSON.stringify(update(parseState(snapshot())));
  try { window.localStorage.setItem(storageKey, memory); } catch {}
  subscribers.forEach(callback => callback());
}

function CategoryLinks({ locale, link, active }: { locale: Locale; link: (path?: string) => string; active?: string }) {
  return categories.map(category => (
    <Link key={category.id} href={link('shop?category=' + category.id)} aria-current={active === category.id ? 'page' : undefined}>
      {category[locale]}
    </Link>
  ));
}

const conceptShapes: Record<string, string> = {
  jar: 'M63 106H169V136H63Z M57 138H175V196Q175 207 164 207H68Q57 207 57 196Z M78 157H154V184H78Z',
  pump: 'M101 47H131V73H101Z M94 41H148V51H125V76H105V51H94Z M93 77H139L156 103V207H76V103Z M89 130H143V173H89Z',
  spray: 'M101 49H131V82H101Z M99 40H147V52H99Z M86 83H146L155 105V213H77V105Z M91 126H141V173H91Z',
  bottle: 'M101 46H131V83H101Z M96 83H136L151 107V211H81V107Z M93 128H139V172H93Z',
  stick: 'M94 61H138V138H94Z M91 139H141V215H91Z M97 154H135V180H97Z',
  soap: 'M60 111Q58 97 76 97H156Q174 97 172 111V177Q172 193 156 193H76Q60 193 60 177Z M79 116H153V176H79Z',
  dryer: 'M53 85H132Q170 85 173 111Q175 139 148 144H125L116 214H89L96 144H53Z M53 85H43V144H53Z M143 99V128 M101 165H121',
  cup: 'M78 74H154L145 210H87Z M77 65H155V80H77Z M133 29H145V68H133Z M155 96Q195 99 190 141Q185 172 149 172',
  gift: 'M58 101H174V198H58Z M51 84H181V111H51Z M109 84V198H123V84 M116 84Q66 48 81 65Q94 82 116 84Q166 48 151 65Q138 82 116 84',
  romper: 'M87 52L103 40L116 64L129 40L145 52L174 86L155 126L142 116L151 205H122L116 145L110 205H81L90 116L77 126L58 86Z M89 121H143',
  shorts: 'M78 80H154L167 173H122L116 132L110 173H65Z M78 96H154',

  blazer: 'M82 51L104 39L116 59L128 39L150 51L177 83L159 135L145 128L145 203H87V128L73 135L55 83Z M104 39L96 80L116 115L136 80L128 39 M116 115V203',
  coat: 'M82 50L104 38L116 60L128 38L150 50L175 86L159 143L145 137L151 220H81L87 137L73 143L57 86Z M104 38L94 83L116 119L138 83L128 38 M116 119V220',
  knit: 'M83 52L103 43Q116 65 129 43L149 52L179 86L158 135L144 129V193H88V129L74 135L53 86Z M88 178H144 M103 43Q116 81 129 43',
  dress: 'M96 39L106 39Q116 62 126 39H136L145 91L137 120L170 221H62L95 120L87 91Z M95 120H137',
  blouse: 'M87 55L103 43L116 66L129 43L145 55L180 91L162 137L143 124V174H89V124L70 137L52 91Z M116 66V174 M89 160H143',
  pants: 'M80 55H152L157 216H122L116 113L110 216H75Z M80 73H152 M116 55V113',
  skirt: 'M91 65H141L170 212H62Z M91 83H141 M102 83L88 212 M116 83V212 M130 83L144 212',
  bag: 'M70 91H162L177 200H55Z M92 91V74Q116 38 140 74V91 M65 112H167 M110 112H122V128H110Z',
  clutch: 'M58 101Q58 90 70 90H162Q174 90 174 102V175Q174 187 162 187H70Q58 187 58 175Z M59 101L116 142L173 101 M110 135H122V149H110Z',
  earrings: 'M95 63Q64 63 64 113Q64 162 95 162Q126 162 126 113Q126 83 109 72 M143 82Q112 82 112 132Q112 181 143 181Q174 181 174 132Q174 102 157 91',
  bracelet: 'M116 81C52 81 52 167 116 167C180 167 180 81 116 81Z M116 92C66 92 66 156 116 156C166 156 166 92 116 92Z',
  scarf: 'M79 48H154L168 205L133 215L116 101L99 215L64 205Z M86 70L151 70 M86 82L151 82 M92 101L116 101',
  watch: 'M100 33H132L138 94H94Z M94 166H138L132 227H100Z M116 88A42 42 0 1 0 116 172A42 42 0 1 0 116 88Z M116 130V107 M116 130L134 141',
  lip: 'M99 111H133V206H99Z M104 111V77L127 52V111Z M96 145H136V207H96Z',
  compact: 'M61 111H171V186H61Z M61 111Q116 47 171 111 M116 122A26 26 0 1 0 116 174A26 26 0 1 0 116 122Z',
  palette: 'M51 91H181V181H51Z M64 104H168V130H64Z M65 143H83V166H65Z M91 143H109V166H91Z M117 143H135V166H117Z M143 143H161V166H143Z',
  brush: 'M108 115H124L128 211H104Z M99 115L91 77Q116 26 141 77L133 115Z M104 115H128V136H104Z',
};

function ConceptArt({ product, locale }: { product: Product; locale: Locale }) {
  const concept = product.concept!;
  return <div className="bc-concept-art" role="img" aria-label={product.name[locale] + (locale === 'ar' ? ' — رسم توضيحي غير مطابق للصورة الأصلية' : ' — illustrative artwork, not original photography')}>
    <svg viewBox="0 0 232 260" aria-hidden="true" fill="none"><ellipse cx="116" cy="230" rx="69" ry="9" fill="#d8cdbd" opacity=".45" />
      <path d={conceptShapes[concept.shape] ?? conceptShapes.bag} fill={['earrings', 'bracelet'].includes(concept.shape) ? 'none' : concept.tone} fillOpacity=".88" stroke="#66584d" strokeWidth={['earrings', 'bracelet'].includes(concept.shape) ? 7 : 1.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
    <span>{product.source ? (locale === 'ar' ? 'منشور رسمي · رسم توضيحي' : 'Official post · illustration') : (locale === 'ar' ? 'تصور مقترح · الصورة قيد الاعتماد' : 'Concept · photo pending')}</span>
  </div>;
}

const campaigns = [
  { key: 'winter', label: 'THE WINTER EDIT', ar: 'كل تفصيلة تكمّل إطلالتك.', en: 'Every detail makes the look.', arText: 'ملابس وإكسسوارات وساعات وكوزمتكس تختاريها من مكان واحد.', enText: 'Clothing, accessories, watches and beauty in one place.', image: 'winter-hero.webp', to: 'shop', arCta: 'تسوّقي التشكيلة', enCta: 'Shop the collection' },
  { key: 'accessories', label: 'THE ACCESSORY EDIT', ar: 'لمسات صغيرة. حضور مختلف.', en: 'Little details. Lasting style.', arText: 'اكتشفي أطقم الساعات والإكسسوارات من تشكيلات البراند.', enText: 'Discover watch and accessory sets from the brand.', image: 'bag.webp', to: 'shop?category=accessories', arCta: 'تسوّقي الإكسسوارات', enCta: 'Shop accessories' },
  { key: 'watches', label: 'TIMELESS DETAILS', ar: 'أناقة في كل لحظة.', en: 'Make every moment stylish.', arText: 'اكتشفي أطقم الساعات والمحافظ من تشكيلات البراند.', enText: 'Explore watch and wallet sets from the brand.', image: 'watch.webp', to: 'shop?category=watches', arCta: 'اكتشفي الساعات', enCta: 'Explore watches' },
  { key: 'beauty', label: 'THE BEAUTY EDIT', ar: 'لون يعبّر عنك.', en: 'Color that feels like you.', arText: 'اكتشفي منتجات العناية بالبشرة والكوزمتكس من البراند.', enText: 'Discover the brand’s published skincare and beauty products.', image: 'lip.webp', to: 'shop?category=beauty', arCta: 'تسوّقي الكوزمتكس', enCta: 'Shop beauty' },
] as const;

function HeroSlider({ locale, link, campaignImages }: { locale: Locale; link: (path?: string) => string; campaignImages: Record<string,string> }) {
  const ar = locale === 'ar';
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (!playing || hovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % campaigns.length), 6500);
    return () => window.clearInterval(timer);
  }, [playing, hovered]);
  const slide = campaigns[index];
  const campaignFile = {winter:'hero-winter',accessories:'hero-gifts',watches:'hero-accessories',beauty:'hero-beauty'}[slide.key];
  const heroPhoto = campaignImages[campaignFile] ?? imagePath(slide.image);
  function change(next: number) { setIndex((next + campaigns.length) % campaigns.length); setPlaying(false); }
  const prev = ar ? <ArrowRight size={19} /> : <ArrowLeft size={19} />;
  const next = ar ? <ArrowLeft size={19} /> : <ArrowRight size={19} />;
  return <section className="bc-campaign" aria-label={ar ? 'التشكيلات المميزة' : 'Featured collections'} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPlaying(false); }}>
    <div className="bc-hero" data-campaign={slide.key} data-campaign-art="true">
      <div className="bc-hero-copy">
        <p className="bc-overline">{slide.label}</p>
        <h1>{ar ? slide.ar : slide.en}</h1><p>{ar ? slide.arText : slide.enText}</p>
        <div className="bc-hero-actions"><Link className="bc-button" href={link(slide.to)}>{ar ? slide.arCta : slide.enCta}{next}</Link>
          <a className="bc-text-link" href="#collections">{ar ? 'تصفّحي الأقسام' : 'Browse categories'}<ArrowDown size={16} /></a></div>
      </div>
      <div className="bc-hero-media"><Image key={slide.key} src={heroPhoto} alt={ar ? slide.ar : slide.en} fill sizes="(max-width: 760px) 100vw, 54vw" priority={index === 0} /></div>
    </div>
    <div className="bc-campaign-controls"><span className="bc-campaign-index" aria-live={playing ? 'off' : 'polite'}>{String(index + 1).padStart(2,'0')} / 04</span>
      <div className="bc-campaign-dots">{campaigns.map((entry, i) => <button key={entry.key} type="button" aria-label={(ar ? 'التشكيلة ' : 'Collection ') + (i + 1)} aria-pressed={index === i} onClick={() => change(i)} />)}</div>
      <div className="bc-campaign-arrows"><button type="button" aria-label={ar ? 'السابق' : 'Previous slide'} onClick={() => change(index - 1)}>{prev}</button>
      <button type="button" aria-label={playing ? (ar ? 'إيقاف السلايدر' : 'Pause slideshow') : (ar ? 'تشغيل السلايدر' : 'Play slideshow')} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
      <button type="button" aria-label={ar ? 'التالي' : 'Next slide'} onClick={() => change(index + 1)}>{next}</button></div>
    </div>
  </section>;
}

function ProductMedia({ product, locale, sizes, priority = false }: { product: Product; locale: Locale; sizes: string; priority?: boolean }) {
  const official = getPostMedia(product);
  if (official) return <div className="bc-post-photo"><Image src={official.images[0]} alt={product.name[locale]} fill sizes={sizes} priority={priority} /></div>;
  if (product.concept) return <ConceptArt product={product} locale={locale} />;
  const images = product.images?.length ? product.images : [product.image];
  if (images.length === 1) return <Image src={imagePath(images[0])} alt={product.name[locale]} fill sizes={sizes} priority={priority} />;
  return <div className={'bc-mosaic bc-mosaic-' + images.length}>{images.map((image, index) => <div key={image + index}><Image src={imagePath(image)} alt={index === 0 ? product.name[locale] : ''} fill sizes={sizes} priority={priority && index === 0} /></div>)}</div>;
}

function ProductCard({ product, locale, link, saved = false, toggle }: { product: Product; locale: Locale; link: (path?: string) => string; saved?: boolean; toggle?: () => void }) {
  return <article className="bc-product" data-price={product.price} data-concept={needsIllustration(product) ? 'true' : 'false'} data-original-photo={getPostMedia(product) ? 'true' : 'false'} data-source={product.source ? 'true' : 'false'}>
    <div className="bc-product-visual"><Link href={link('product/' + product.id)} className="bc-product-image">
      <ProductMedia product={product} locale={locale} sizes="(max-width: 620px) 48vw, (max-width: 980px) 33vw, 24vw" />
    </Link>{product.pieces && product.pieces > 1 ? <span className="bc-product-tag">{product.pieces} {locale === 'ar' ? 'قطع' : 'pieces'}</span> : null}
      {toggle && <button type="button" className="bc-favorite" aria-label={(locale === 'ar' ? 'المفضلة: ' : 'Wishlist: ') + product.name[locale]} aria-pressed={saved} onClick={toggle}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button>}
    </div>
    <div className="bc-product-info">
      <div>
        <p className="bc-meta">{categories.find(category => category.id === product.category)?.[locale]}{product.brand ? ' · ' + product.brand : ''}</p>
        <h3><Link href={link('product/' + product.id)}>{product.name[locale]}</Link></h3>
        <p className="bc-price">{money(product.price, locale)}</p>
      </div>
      <Link className="bc-icon" href={link('product/' + product.id)}
        aria-label={(locale === 'ar' ? 'اعرض ' : 'View ') + product.name[locale]}><ShoppingBag size={17} /></Link>
    </div>
  </article>;
}

function ProductDetail({ product, locale, link, add }: { product: Product; locale: Locale; link: (path?: string) => string; add: (line: Line) => void }) {
  const ar = locale === 'ar';
  const [choice, choose] = useState(product.choices.length === 1 ? product.choices[0].id : '');
  const [added, setAdded] = useState(false);
  const official = getPostMedia(product);
  const [photoIndex, setPhotoIndex] = useState(0);
  return <section className="bc-shell bc-space">
    <Link className="bc-text-link" href={link('shop?category=' + product.category)}>{ar ? 'العودة للقسم' : 'Back to collection'}</Link>
    <div className="bc-detail">
      <div className="bc-detail-gallery"><div className="bc-detail-image">
        {official ? <div className="bc-post-photo"><Image src={official.images[Math.min(photoIndex, official.images.length - 1)]} alt={product.name[locale] + ' — ' + (photoIndex + 1)} fill sizes="(max-width: 720px) 95vw, 50vw" priority /></div> : <ProductMedia product={product} locale={locale} sizes="(max-width: 720px) 95vw, 50vw" priority />}
      </div>{official && <><div className="bc-gallery-thumbs">{official.images.map((image,i) => <button key={image} type="button" aria-label={(ar ? 'الصورة ' : 'Photo ') + (i+1)} aria-pressed={photoIndex === i} onClick={() => setPhotoIndex(i)}><Image src={image} alt="" fill sizes="80px" /></button>)}</div><p className="bc-source-note">{ar ? 'قد تختلف تفاصيل الألوان والمقاسات؛ يرجى تأكيد الاختيار قبل الطلب.' : 'Confirm the selected style, color and size before ordering.'}</p></>}</div>
      <div className="bc-detail-copy">
        <p className="bc-overline">{categories.find(category => category.id === product.category)?.[locale]}</p>
        <h1>{product.name[locale]}</h1>
        <p className="bc-price">{money(product.price, locale)}</p>
        <p className="bc-prose">{product.description[locale]}</p>{product.sku && <p className="bc-meta" dir="ltr">SKU: {product.sku}</p>}{product.brand && <p className="bc-meta" dir="auto">{product.brand}</p>}{product.sourceDate && <p className="bc-source-note" data-publication-date={product.sourceDate}>{ar ? 'التوافر حسب المخزون' : 'Availability subject to confirmation'}</p>}
        {product.source && <a className="bc-text-link" href={product.source} target="_blank" rel="noreferrer">
          {ar ? 'شاهدي القطعة على صفحة البراند' : 'See the item on the official page'}
        </a>}
        {product.reference && <a className="bc-text-link" href={product.reference} target="_blank" rel="noreferrer">{ar ? 'مرجع الصورة التوضيحية (متحف)' : 'Illustrative image reference (museum)'}</a>}
        <fieldset className="bc-choices">
          <legend>{(product.category === 'clothing' || product.category === 'men' || product.choices.some(option => option.id === 'S')) ? (ar ? 'اختاري المقاس' : 'Select a size') : (ar ? 'الاختيار' : 'Option')}</legend>
          {product.choices.map(option => <button className="bc-chip" type="button" key={option.id} aria-pressed={option.id === choice}
            onClick={() => { choose(option.id); setAdded(false); }}>{option.name[locale]}</button>)}
        </fieldset>
        <button className="bc-button" disabled={!choice} onClick={() => { add({ product: product.id, choice, quantity: 1 }); setAdded(true); }}>
          <ShoppingBag size={18} />{ar ? 'إضافة للسلة' : 'Add to bag'}
        </button>
        <div className="bc-detail-notes"><p>{ar ? 'السعر النهائي والتوافر يتم تأكيدهما عند الطلب.' : 'Final price and availability are confirmed when ordering.'}</p><Link className="bc-text-link" href={link('help')}>{ar ? 'تفاصيل الطلب والتوصيل' : 'Order & delivery details'}</Link></div>
        {product.source && <a className="bc-button bc-outline" href={whatsapp + '?text=' + encodeURIComponent((ar ? 'أهلاً، عايزة أستفسر عن: ' : 'Hello, I would like to ask about: ') + product.name[locale])} target="_blank" rel="noreferrer"><MessageCircle size={18} />{ar ? 'استفسري عن السعر والتوافر' : 'Ask about price & availability'}</a>}
        <div className="bc-status" role="status">
          {added && <Link href={link('cart')}><Check size={17} />{ar ? 'تمت الإضافة · عرض السلة' : 'Added · View bag'}</Link>}
        </div>
      </div>
    </div>
  </section>;
}

function Heading({ label, description }: { label: string; description?: string }) {
  return <div className="bc-page-heading"><h1>{label}</h1>{description && <p className="bc-prose">{description}</p>}</div>;
}

export function BrandCorner({ locale, screen, id, category, query, initialBudget, initialBrand, campaignImages }: {
  locale: Locale; screen: string; id?: string; category?: string; query?: string; initialBudget?: string; initialBrand?: string; campaignImages: Record<string,string>;
}) {
  const ar = locale === 'ar';
  const router = useRouter();
  const store = useSyncExternalStore(subscribe, snapshot, () => initialSnapshot);
  const state = useMemo(() => parseState(store), [store]);
  const [couponText, setCouponText] = useState('');
  const [couponError, setCouponError] = useState(false);
  const [zone, setZone] = useState('cairo');
  const [sort, setSort] = useState('featured');
  const [budget, setBudget] = useState(['under500', 'under1000', 'under2000', 'over1000'].includes(initialBudget ?? '') ? initialBudget! : 'all');
  const [brandFilter, setBrandFilter] = useState(typeof initialBrand === 'string' && products.some(item => item.brand === initialBrand) ? initialBrand : 'all');
  const [edit, setEdit] = useState('clothing');
  const favorites = Array.isArray(state.favorites) ? state.favorites : [];
  function toggleFavorite(productId: string) {
    saveState(current => { const ids = Array.isArray(current.favorites) ? current.favorites : []; return { ...current, favorites: ids.includes(productId) ? ids.filter(item => item !== productId) : [...ids, productId] }; });
  }

  const link = (path = '') => '/' + locale + '/preview/brand-corner' + (path ? '/' + path : '');
  const otherLocale = ar ? 'en' : 'ar';
  const arrow = ar ? <ArrowLeft size={18} /> : <ArrowRight size={18} />;
  const items = products.map(product => ({ ...product, price: state.catalog[product.id]?.price ?? product.price, visible: state.catalog[product.id]?.visible ?? true }));
  const visible = items.filter(product => product.visible);
  const brands = Array.from(new Set(visible.flatMap(item => item.brand ? [item.brand] : []))).sort();
  const sourceFirst = [...visible].sort((a,b) => Number(!!getPostMedia(b)) - Number(!!getPostMedia(a)));
  const homeFeaturedIds = ['white-winter-cape','shein-leather-jacket','shein-denim-romper','avant-night-cream','cetaphil-daily-cream','whistler-sampton-fleece','shein-gift-box','luckymeet-duck-cup'];
  const featured = homeFeaturedIds.flatMap(id => visible.filter(product => product.id === id));
  const cart = state.cart.flatMap(line => {
    const product = visible.find(item => item.id === line.product);
    const choice = product?.choices.find(option => option.id === line.choice);
    return product && choice && Number.isInteger(line.quantity) && line.quantity > 0 ? [{ ...line, item: product, option: choice }] : [];
  });
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce((sum, line) => sum + line.quantity * line.item.price, 0);
  const amounts = checkoutTotals(subtotal, state.coupon, screen === 'checkout' && count ? (zone === 'cairo' ? 60 : 95) : 0);
  const activeCategory = categories.find(entry => entry.id === category);
  const search = typeof query === 'string' ? query.trim().slice(0, 80) : '';
  const shown = visible.filter(item => (!activeCategory || item.category === activeCategory.id)
    && (!search || Object.values(item.name).some(name => name.toLowerCase().includes(search.toLowerCase())) || item.sku?.toLowerCase().includes(search.toLowerCase()) || item.brand?.toLowerCase().includes(search.toLowerCase()))
    && (budget === 'all' || (budget === 'under500' ? item.price < 500 : budget === 'under1000' ? item.price < 1000 : budget === 'under2000' ? item.price < 2000 : item.price >= 1000))
    && (brandFilter === 'all' || item.brand === brandFilter)).sort((a, b) => sort === 'price-asc' ? a.price - b.price : sort === 'price-desc' ? b.price - a.price : sort === 'name' ? a.name[locale].localeCompare(b.name[locale], locale) : 0);
  const cards = (list: Product[]) => list.map(product => <ProductCard key={product.id} product={product} locale={locale} link={link} saved={favorites.includes(product.id)} toggle={() => toggleFavorite(product.id)} />);
  const otherPath = screen === 'home' ? '' : '/' + screen + (id ? '/' + id : '');
  const localeQuery = new URLSearchParams();
  if (screen === 'shop' && activeCategory) localeQuery.set('category', activeCategory.id);
  if (screen === 'shop' && search) localeQuery.set('q', search);
  if (screen === 'shop' && budget !== 'all') localeQuery.set('budget', budget);
  if (screen === 'shop' && brandFilter !== 'all') localeQuery.set('brand', brandFilter);
  const localeSuffix = localeQuery.size ? '?' + localeQuery.toString() : '';

  function setQuantity(line: Line, quantity: number) {
    saveState(current => {
      const same = (entry: Line) => entry.product === line.product && entry.choice === line.choice;
      const rest = current.cart.filter(entry => !same(entry));
      return { ...current, cart: quantity > 0 ? [...rest, { product: line.product, choice: line.choice, quantity: Math.min(quantity, 10) }] : rest };
    });
  }

  function add(line: Line) {
    const existing = cart.find(entry => entry.product === line.product && entry.choice === line.choice);
    setQuantity(line, (existing?.quantity ?? 0) + 1);
  }

  function applyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valid = couponText.trim().toUpperCase() === 'DEMO10';
    setCouponError(!valid);
    if (valid) saveState(current => ({ ...current, coupon: true }));
  }

  function completeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!count || !parseState(snapshot()).cart.length) return;
    const receipt = { id: 'BC-' + crypto.randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase(), total: amounts.total, quantity: count };
    saveState(current => ({ ...current, cart: [], coupon: false, orders: [receipt, ...current.orders].slice(0, 20) }));
    router.push(link('order/' + receipt.id));
  }

  function updateItem(id: string, price: number, visible: boolean) {
    saveState(current => ({ ...current, catalog: { ...current.catalog, [id]: { price, visible } } }));
  }

  function sectionTitle(arTitle: string, enTitle: string) {
    return <div className="bc-section-heading"><h2>{ar ? arTitle : enTitle}</h2>
      <Link className="bc-text-link" href={link('shop')}>{ar ? 'كل المنتجات' : 'All products'}{arrow}</Link>
    </div>;
  }

  const receipt = state.orders.find(order => order.id === id);
  const detail = visible.find(product => product.id === id);
  let content: ReactNode;
  if (screen === 'home') {
    content = <>
      <HeroSlider locale={locale} link={link} campaignImages={campaignImages} />
      <div className="bc-shell bc-service-strip"><span><ShoppingBag size={20} />{ar ? 'تشكيلات متنوعة' : 'Curated collections'}</span><span><Heart size={20} />{ar ? 'احفظي اختياراتك' : 'Save your favorites'}</span><span><Check size={20} />{ar ? 'خطوات طلب بسيطة' : 'Easy checkout'}</span></div>
      <section className="bc-shell bc-space" id="collections">
        {sectionTitle('تسوّقي حسب القسم', 'Shop by category')}
        <div className="bc-category-grid">
          {categories.map(entry => { const cover = sourceFirst.find(product => product.category === entry.id) ?? products.find(product => product.category === entry.id)!; return <Link className="bc-category" key={entry.id} href={link('shop?category=' + entry.id)}>
            <div className="bc-category-image"><ProductMedia product={cover} locale={locale} sizes="(max-width: 620px) 48vw, 22vw" /></div>
            <span>{entry[locale]}{arrow}</span><small>{visible.filter(product => product.category === entry.id).length} {ar ? 'اختيارات' : 'options'}</small>
          </Link>; })}
        </div>
      </section>
      <section className="bc-shell bc-editorial-collections" aria-label={ar ? 'تشكيلات مختارة' : 'Curated collections'}>{[{id:'clothing',file:'collection-fashion',fallback:'winter-hero.webp',ar:'أناقة كل يوم',en:'Everyday elegance'},{id:'beauty',file:'collection-beauty',fallback:'lip.webp',ar:'طقوس الجمال',en:'Beauty rituals'},{id:'accessories',file:'collection-accessories',fallback:'watch.webp',ar:'تفاصيل لا تُنسى',en:'Unforgettable details'},{id:'sets',file:'collection-lifestyle',fallback:'bag.webp',ar:'اختيارات للهدايا',en:'Curated gifting'}].map(tile=><Link key={tile.id} href={link('shop?category='+tile.id)} className="bc-editorial-tile"><Image src={campaignImages[tile.file] ?? imagePath(tile.fallback)} alt="" fill sizes="(max-width: 720px) 48vw, 25vw"/><div><p className="bc-overline">FASHION BRAND CORNER</p><h2>{ar?tile.ar:tile.en}</h2><span>{ar?'اكتشفي التشكيلة':'Explore collection'}{arrow}</span></div></Link>)}</section>
      <section className="bc-shell bc-space bc-after">
        {sectionTitle('اختيارات من التشكيلة', 'From the collection')}
        <div className="bc-four">{cards(featured)}</div>
      </section>
      <section className="bc-shell bc-space bc-discovery">
        <div className="bc-section-heading"><div><p className="bc-overline">CURATED FOR YOU</p><h2>{ar ? 'اكتشفي اختياراتك' : 'Find your next favorite'}</h2></div><Link className="bc-text-link" href={link('shop')}>{ar ? 'عرض الكل' : 'View all'}{arrow}</Link></div>
        <div className="bc-discovery-tabs" role="group" aria-label={ar ? 'اختيار التشكيلة' : 'Choose collection'}>{categories.map(entry => <button type="button" key={entry.id} aria-pressed={edit === entry.id} onClick={() => setEdit(entry.id)}>{entry[locale]}</button>)}</div>
        <div className="bc-rail">{cards(sourceFirst.filter(product => product.category === edit).slice(0, 8))}</div>
        <Link className="bc-text-link" href={link('shop?category=' + edit)}>{ar ? 'تصفّحي القسم بالكامل' : 'Explore entire collection'}{arrow}</Link>
      </section>
      <section className="bc-shell bc-brand-strip" aria-label={ar ? 'تسوّقي حسب البراند' : 'Shop by brand'}><div><p className="bc-overline">BRAND DIRECTORY</p><h2>{ar ? 'براندات في تشكيلتنا' : 'Brands in the collection'}</h2></div><div className="bc-brand-rail">{brands.map(brand => <Link key={brand} href={link('shop?brand=' + encodeURIComponent(brand))} lang="en">{brand}<span>{visible.filter(item => item.brand === brand).length}</span></Link>)}</div></section>
      <section className="bc-shell bc-editorial">
        <div className="bc-editorial-media bc-editorial-split">{['shein-leather-jacket','shein-metallic-jacket'].map(id => {const item = products.find(product => product.id === id)!;return <Link key={id} href={link('product/' + id)} aria-label={item.name[locale]}><ProductMedia product={item} locale={locale} sizes="(max-width: 720px) 50vw, 25vw" /></Link>;})}</div>
        <div className="bc-editorial-copy"><p className="bc-overline">THE WINTER EDIT</p><h2>{ar ? 'اختاري تفاصيل إطلالتك' : 'Make the look your own'}</h2><p>{ar ? 'من الكاب الشتوي للجاكيتات والفساتين، اختاري القطع التي تعبّر عن أسلوبك.' : 'From winter capes to jackets and dresses, discover your personal style.'}</p><Link className="bc-button" href={link('shop?category=clothing')}>{ar ? 'اكتشفي الملابس' : 'Explore clothing'}{arrow}</Link></div>
      </section>
      <section className="bc-shell bc-space">{sectionTitle('هدايا وأطقم مختارة', 'Gifts & coordinated sets')}
        <div className="bc-four">{cards(sourceFirst.filter(product => ['sets','watches','accessories'].includes(product.category)).slice(0, 4))}</div>
        <Link className="bc-button bc-outline bc-centered" href={link('shop?category=sets')}>{ar ? 'شاهدي تشكيلة الهدايا' : 'View gift collection'}{arrow}</Link>
      </section>
      <section className="bc-shell bc-lookbook">
        <div className="bc-lookbook-intro"><p className="bc-overline">STYLE JOURNAL / 01</p><h2>{ar ? 'نسّقي إطلالتك من البداية للنهاية' : 'Style the whole look'}</h2><p>{ar ? 'اختاري من الكاب الأبيض والجاكيت الفضي والفساتين وأطقم الإكسسوارات، ونسّقي إطلالتك.' : 'Choose from the white cape, metallic jacket, dresses and accessory sets to style your look.'}</p><Link className="bc-button" href={link('shop')}>{ar ? 'شاهدي التشكيلة' : 'View collection'}{arrow}</Link></div>
        <div className="bc-lookbook-grid">{visible.filter(product => ['white-winter-cape','shein-metallic-jacket','shein-fuchsia-midi-dress','silver-chain-watch-set'].includes(product.id)).map(product => <Link key={product.id} href={link('product/' + product.id)} className="bc-lookbook-item"><div><ProductMedia product={product} locale={locale} sizes="(max-width: 760px) 45vw, 22vw" /></div><span>{product.name[locale]}{arrow}</span></Link>)}</div>
      </section>
      <section className="bc-shell bc-space">{sectionTitle('وصل حديثاً', 'New arrivals')}
        <p className="bc-prose bc-section-description">{ar ? 'اختيارات متجددة من الملابس والعناية والإكسسوارات. يتم تأكيد الأسعار والتوافر عند الطلب.' : 'Explore new fashion, beauty and accessory selections. Confirm current prices and availability when ordering.'}</p>
        <div className="bc-four">{cards(visible.filter(product => product.source).sort((a,b) => (b.sourceDate ?? '').localeCompare(a.sourceDate ?? '')).slice(0, 8))}</div>
      </section>
      <section className="bc-shell bc-space">{sectionTitle('عناية بالبشرة والجمال', 'Skin & beauty edit')}<div className="bc-four">{cards(visible.filter(product => product.category === 'beauty' && product.source).slice(0, 8))}</div><Link className="bc-button bc-outline bc-centered" href={link('shop?category=beauty')}>{ar ? 'تسوّقي قسم العناية' : 'Shop beauty & care'}{arrow}</Link></section>
      <section className="bc-shell bc-space">{sectionTitle('اختيارات بأسعار متنوعة', 'Discover by price')}
        <div className="bc-budget-grid">{[{max:500,ar:'أقل من 500 جنيه',en:'Under EGP 500'},{max:1000,ar:'أقل من 1,000 جنيه',en:'Under EGP 1,000'},{max:2000,ar:'أقل من 2,000 جنيه',en:'Under EGP 2,000'}].map((tier,i) => {const item = sourceFirst.find(product => !needsIllustration(product) && product.price < tier.max && (i === 0 || product.price >= (i === 1 ? 500 : 1000)));return <Link className="bc-budget-card" key={tier.max} href={link('shop?budget=under' + tier.max)}><span>0{i+1} / PRICE EDIT</span><h3>{ar ? tier.ar : tier.en}</h3><p>{visible.filter(product => product.price < tier.max).length} {ar ? 'اختياراً مقترحاً' : 'sample choices'}</p>{item && <div className="bc-budget-media"><ProductMedia product={item} locale={locale} sizes="(max-width: 760px) 90vw, 30vw" /></div>}<span>{ar ? 'استكشفي المنتجات' : 'Explore products'}{arrow}</span></Link>;})}</div>
      </section>
      <section className="bc-shell bc-space">{sectionTitle('تفاصيل تكمل إطلالتك', 'Finishing touches')}
        <div className="bc-four">{cards(visible.filter(product => ['watches', 'beauty'].includes(product.category)).slice(0, 8))}</div>
      </section>
      <section className="bc-shell bc-social"><div><p className="bc-overline">BRAND CORNER / SOCIAL</p><h2>{ar ? 'تابعي التشكيلات على فيسبوك' : 'Stay connected on Facebook'}</h2><p>{ar ? 'تواصلي مع الصفحة الرسمية للتأكد من المنتجات المتوفرة والمقاسات والأسعار الفعلية.' : 'Contact the official page to confirm availability, sizes and current prices.'}</p><a className="bc-button" href={facebook} target="_blank" rel="noreferrer">{ar ? 'زيارة صفحة البراند' : 'Visit the brand page'}{arrow}</a><a className="bc-button bc-outline" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18}/>{ar ? 'واتساب البراند' : 'Brand WhatsApp'}</a></div><div className="bc-social-mark"><Image src={assets + '/logo.jpg'} width={160} height={160} alt="Fashion Brand Corner" /></div></section>
      <section className="bc-shell bc-faq"><div><p className="bc-overline">SHOPPING GUIDE</p><h2>{ar ? 'تسوّقي بسهولة' : 'Shopping made simple'}</h2><p>{ar ? 'اختاري القسم والمقاس المناسب واحفظي المفضلة أو أضيفي للسلة.' : 'Choose a category and size, save favorites or add to your bag.'}</p><Link className="bc-text-link" href={link('help')}>{ar ? 'دليل الطلبات والتوصيل' : 'Orders & delivery guide'}{arrow}</Link></div><div>
        <details><summary>{ar ? 'كيف أختار المقاس؟' : 'How do I select a size?'}</summary><p>{ar ? 'اختاري المقاس من صفحة القطعة. القياسات الفعلية تُؤكد مع البراند قبل الشراء.' : 'Choose a size on the product page. Confirm actual measurements with the brand before purchase.'}</p></details>
        <details><summary>{ar ? 'كيف أعرف سعر التوصيل؟' : 'How is delivery calculated?'}</summary><p>{ar ? 'يظهر تقدير توضيحي أثناء إتمام الطلب حسب المنطقة.' : 'An illustrative estimate appears at checkout based on area.'}</p></details>
        <details><summary>{ar ? 'كيف أتواصل مع البراند؟' : 'How can I contact the brand?'}</summary><p><a className="bc-text-link" href={facebook} target="_blank" rel="noreferrer">{ar ? 'راسلينا على الصفحة الرسمية بفيسبوك' : 'Message the official Facebook page'}</a></p></details>
      </div></section>
      <section className="bc-shell bc-launch"><div><p className="bc-overline">FASHION BRAND CORNER</p><h2>{ar ? 'خلّي كل تفصيلة تعبّر عنك' : 'Let every detail express you'}</h2><p>{ar ? 'اكتشفي المزيد من التشكيلات واحتفظي بالقطع اللي حبيتيها.' : 'Discover more collections and keep the pieces you love.'}</p></div><Link className="bc-button" href={link('shop')}>{ar ? 'ابدئي التسوّق' : 'Start shopping'}{arrow}</Link></section>
    </>;
  } else if (screen === 'shop') {
    content = <section className="bc-shell bc-space">
      <Heading label={activeCategory?.[locale] ?? (ar ? 'تسوّقي التشكيلة' : 'Shop the collection')} />
      <div className="bc-toolbar">
        <nav aria-label={ar ? 'تصفية المتجر' : 'Filter store'} className="bc-filters">
          <Link href={link('shop')} aria-current={!activeCategory ? 'page' : undefined}>{ar ? 'الكل' : 'All'}</Link>
          <CategoryLinks locale={locale} link={link} active={activeCategory?.id} />
        </nav>
        <form action={link('shop')} className="bc-search">
          {activeCategory && <input type="hidden" name="category" value={activeCategory.id} />}
          <input name="q" defaultValue={search} aria-label={ar ? 'ابحثي عن منتج' : 'Search products'} placeholder={ar ? 'ابحثي عن منتج' : 'Search products'} maxLength={80} />
          <button className="bc-icon" aria-label={ar ? 'بحث' : 'Search'}><Search size={18} /></button>
        </form>
      </div>
      <div className="bc-results"><span role="status">{shown.length} {ar ? 'اختيارات' : 'results'}</span><label>{ar ? 'ترتيب حسب' : 'Sort by'} <select aria-label={ar ? 'ترتيب حسب' : 'Sort by'} value={sort} onChange={event => setSort(event.target.value)}><option value="featured">{ar ? 'المختارة' : 'Featured'}</option><option value="price-asc">{ar ? 'السعر: الأقل أولاً' : 'Price: low to high'}</option><option value="price-desc">{ar ? 'السعر: الأعلى أولاً' : 'Price: high to low'}</option><option value="name">{ar ? 'الاسم' : 'Name'}</option></select></label></div>
      <div className="bc-extra-filters"><label>{ar ? 'نطاق السعر' : 'Price range'}<select aria-label={ar ? 'نطاق السعر' : 'Price range'} value={budget} onChange={event => setBudget(event.target.value)}><option value="all">{ar ? 'كل الأسعار' : 'Any price'}</option><option value="under500">{ar ? 'أقل من 500' : 'Under 500'}</option><option value="under1000">{ar ? 'أقل من 1000' : 'Under 1000'}</option><option value="under2000">{ar ? 'أقل من 2000' : 'Under 2000'}</option><option value="over1000">{ar ? '1000 فأكثر' : '1000 and above'}</option></select></label><label>{ar ? 'البراند' : 'Brand'}<select aria-label={ar ? 'البراند' : 'Brand'} value={brandFilter} onChange={event => setBrandFilter(event.target.value)}><option value="all">{ar ? 'كل البراندات' : 'All brands'}</option>{brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}</select></label><button type="button" className="bc-text-link" onClick={() => { setSort('featured'); setBudget('all'); setBrandFilter('all'); router.push(link('shop')); }}>{ar ? 'إعادة ضبط الفلاتر' : 'Reset filters'}</button></div>
      {shown.length ? <div className="bc-four">{cards(shown)}</div>
        : <p className="bc-panel">{ar ? 'مفيش منتجات مطابقة للبحث.' : 'No products match your search.'}</p>}
    </section>;
  } else if (screen === 'favorites') {
    const saved = visible.filter(product => favorites.includes(product.id));
    content = <section className="bc-shell bc-space"><Heading label={ar ? 'المفضلة' : 'Wishlist'} description={ar ? 'اختياراتك محفوظة على هذا المتصفح.' : 'Your saved picks are kept in this browser.'} />{saved.length ? <div className="bc-four">{cards(saved)}</div> : <div className="bc-panel bc-empty"><Heart size={36} /><p>{ar ? 'احفظي القطع اللي بتحبيها.' : 'Save the pieces you love.'}</p><Link className="bc-button" href={link('shop')}>{ar ? 'تصفّحي المنتجات' : 'Explore products'}{arrow}</Link></div>}</section>;
  } else if (screen === 'product') {
    content = detail ? <><ProductDetail key={detail.id} product={detail} locale={locale} link={link} add={add} /><section className="bc-shell bc-space">{sectionTitle('قد يعجبك أيضاً', 'You may also like')}<div className="bc-four">{cards([...visible.filter(product => product.id !== detail.id && product.category === detail.category), ...visible.filter(product => product.id !== detail.id && product.category !== detail.category)].slice(0, 4))}</div></section></> :
      <section className="bc-shell bc-space"><Heading label={ar ? 'المنتج غير متاح في المعاينة' : 'Item unavailable in this preview'} />
        <Link className="bc-button" href={link('shop')}>{ar ? 'عرض المنتجات' : 'View products'}</Link></section>;
  } else if (screen === 'cart' || screen === 'checkout') {
    const checkout = screen === 'checkout';
    content = <section className="bc-shell bc-space">
      <Heading label={checkout ? (ar ? 'إتمام الطلب' : 'Checkout') : (ar ? 'سلة التسوّق' : 'Shopping bag')} />
      {!count ? <div className="bc-panel bc-empty"><ShoppingBag size={38} /><p>{ar ? 'السلة فاضية لسه.' : 'Your bag is empty.'}</p>
        <Link className="bc-button" href={link('shop')}>{ar ? 'تصفّحي المنتجات' : 'Explore products'}{arrow}</Link></div> :
        <div className="bc-summary-grid">
          {checkout ? <form id="bc-checkout" className="bc-panel bc-checkout" onSubmit={completeOrder}>
            <h2>{ar ? 'بيانات التوصيل' : 'Delivery details'}</h2>
            <p className="bc-prose">{ar ? 'استخدمي بيانات تجريبية لإكمال المعاينة. البيانات دي مش بتتسجل.' : 'Use sample details to complete the preview. These fields are not stored.'}</p>
            <label>{ar ? 'الاسم' : 'Name'}<input required maxLength={80} placeholder={ar ? 'عميلة تجريبية' : 'Sample customer'} /></label>
            <label>{ar ? 'رقم الهاتف' : 'Phone'}<input required type="tel" placeholder="01000000000" pattern="\+?[0-9 ]{8,20}" /></label>
            <label>{ar ? 'منطقة التوصيل' : 'Delivery area'}<select value={zone} onChange={event => setZone(event.target.value)}>
              <option value="cairo">{ar ? 'القاهرة والجيزة' : 'Cairo & Giza'}</option>
              <option value="other">{ar ? 'محافظة أخرى' : 'Other governorate'}</option>
            </select></label>
            <label>{ar ? 'العنوان' : 'Address'}<textarea required rows={2} maxLength={180} /></label>
            <div className="bc-notice"><Check size={17} />{ar ? 'الدفع عند الاستلام · محاكاة فقط' : 'Cash on delivery · simulation only'}</div>
          </form> : <div className="bc-panel">
            {cart.map(line => <div key={line.product + ':' + line.choice} className="bc-cart-line">
              <div className="bc-cart-media"><ProductMedia product={line.item} locale={locale} sizes="72px" /></div>
              <div className="bc-cart-name"><Link href={link('product/' + line.product)}>{line.item.name[locale]}</Link><p>{line.option.name[locale]}</p>
                <div className="bc-stepper">
                  <button type="button" onClick={() => setQuantity(line, line.quantity - 1)} aria-label={ar ? 'تقليل الكمية' : 'Decrease quantity'}><Minus size={15} /></button>
                  <span aria-label={ar ? 'الكمية' : 'Quantity'}>{line.quantity}</span>
                  <button type="button" disabled={line.quantity >= 10} onClick={() => setQuantity(line, line.quantity + 1)} aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'}><Plus size={15} /></button>
                </div>
              </div>
              <strong>{money(line.quantity * line.item.price, locale)}</strong>
              <button className="bc-icon" onClick={() => setQuantity(line, 0)} aria-label={ar ? 'إزالة المنتج' : 'Remove item'}><X size={17} /></button>
            </div>)}
            <form className="bc-coupon" onSubmit={applyCoupon}>
              <label htmlFor="bc-coupon">{ar ? 'كود خصم تجريبي' : 'Sample coupon'}</label>
              <div><input id="bc-coupon" value={couponText} onChange={event => { setCouponText(event.target.value); setCouponError(false); }} placeholder="DEMO10" />
                <button className="bc-button bc-outline">{ar ? 'تطبيق' : 'Apply'}</button></div>
              {couponError && <p role="alert">{ar ? 'استخدمي الكود DEMO10 في المعاينة.' : 'Use DEMO10 in this preview.'}</p>}
              {state.coupon && <p role="status">{ar ? 'تم تطبيق خصم المعاينة.' : 'The sample discount is applied.'}
                <button type="button" className="bc-text-link" onClick={() => saveState(current => ({ ...current, coupon: false }))}>{ar ? 'إلغاء' : 'Remove'}</button>
              </p>}
            </form>
          </div>}
          <aside className="bc-panel bc-summary">
            <h2>{ar ? 'ملخص الطلب' : 'Order summary'}</h2>
            <dl>
              <div><dt>{ar ? 'المنتجات' : 'Items'}</dt><dd>{money(amounts.subtotal, locale)}</dd></div>
              {state.coupon && <div><dt>{ar ? 'خصم تجريبي' : 'Sample discount'}</dt><dd>−{money(amounts.discount, locale)}</dd></div>}
              <div><dt>{ar ? 'التوصيل' : 'Delivery'}</dt><dd>{checkout ? money(amounts.shipping, locale) : (ar ? 'عند إتمام الطلب' : 'At checkout')}</dd></div>
              <div><dt>{ar ? 'الإجمالي' : 'Total'}</dt><dd>{money(amounts.total, locale)}</dd></div>
            </dl>
            {checkout ? <button className="bc-button" form="bc-checkout">{ar ? 'تأكيد طلب تجريبي' : 'Place sample order'}{arrow}</button>
              : <Link className="bc-button" href={link('checkout')}>{ar ? 'إتمام الطلب' : 'Continue to checkout'}{arrow}</Link>}
          </aside>
        </div>}
    </section>;
  } else if (screen === 'order') {
    content = <section className="bc-shell bc-space">
      <div className="bc-panel bc-empty"><Check size={40} />
        <Heading label={receipt ? (ar ? 'اكتملت تجربة الطلب' : 'Checkout preview completed') : (ar ? 'الإيصال غير موجود على المتصفح ده' : 'Receipt unavailable in this browser')} />
        {receipt && <><strong dir="ltr">{receipt.id}</strong><p>{receipt.quantity} {ar ? 'منتج' : 'items'} · {money(receipt.total, locale)}</p></>}
        <p className="bc-prose">{ar ? 'دي معاينة للرحلة كاملة. مفيش دفع أو طلب حقيقي.' : 'This is a preview of the customer journey. No payment or real order was made.'}</p>
        <Link className="bc-button" href={link('shop')}>{ar ? 'رجوع للتسوّق' : 'Continue shopping'}{arrow}</Link>
      </div>
    </section>;
  } else if (screen === 'owner') {
    content = <section className="bc-shell bc-space">
      <Heading label={ar ? 'تجربة إدارة المتجر' : 'Store management preview'}
        description={ar ? 'تعديلات الكتالوج والطلبات التجريبية متاحة على المتصفح ده.' : 'Catalogue edits and sample orders are available in this browser.'} />
      <div className="bc-owner-stats"><div><strong>{items.length}</strong><span>{ar ? 'منتجات وأطقم' : 'Products & sets'}</span></div><div><strong>{visible.length}</strong><span>{ar ? 'معروضة' : 'Visible'}</span></div><div><strong>{state.orders.length}</strong><span>{ar ? 'طلبات تجريبية' : 'Sample orders'}</span></div></div>
      <div className="bc-summary-grid">
        <div className="bc-panel bc-owner">
          <h2>{ar ? 'الكتالوج التجريبي' : 'Sample catalogue'}</h2>
          {items.map(item => <form key={item.id + ':' + item.price + ':' + item.visible} className="bc-owner-row" onSubmit={event => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const price = Number(fields.get('price'));
            if (Number.isFinite(price) && price >= 0) updateItem(item.id, price, fields.get('show') === 'on');
          }}>
            <strong>{item.name[locale]}</strong>
            <label>{ar ? 'السعر' : 'Price'}<input name="price" type="number" min="0" max="50000" step="0.01" required defaultValue={item.price} /></label>
            <label className="bc-checkbox"><input name="show" type="checkbox" defaultChecked={item.visible} />{ar ? 'ظاهر' : 'Visible'}</label>
            <button className="bc-button bc-outline">{ar ? 'حفظ' : 'Save'}</button>
          </form>)}
          <button className="bc-text-link" onClick={() => {
            saveState(() => initialState);
            router.push(link('shop'));
          }}>{ar ? 'إعادة ضبط المعاينة' : 'Reset preview'}</button>
        </div>
        <div className="bc-panel">
          <h2>{ar ? 'الطلبات التجريبية' : 'Sample orders'}</h2>
          {state.orders.length ? <ul className="bc-orders">{state.orders.map(order => <li key={order.id}>
            <Link href={link('order/' + order.id)} dir="ltr">{order.id}</Link><strong>{money(order.total, locale)}</strong>
          </li>)}</ul> : <p className="bc-prose">{ar ? 'كمّلي طلب من المتجر عشان يظهر هنا.' : 'Complete the sample checkout to see an order here.'}</p>}
        </div>
      </div>
    </section>;
  } else {
    const help = screen === 'help';
    content = <section className="bc-shell bc-space">
      <Heading label={help ? (ar ? 'الطلبات والتوصيل' : 'Orders & delivery') : (ar ? 'عن Fashion Brand Corner' : 'About Fashion Brand Corner')} />
      <div className="bc-panel bc-copy-panel">
        {help ? <>
          <h2>{ar ? 'إزاي أجرب الطلب؟' : 'How can I try checkout?'}</h2>
          <p>{ar ? 'ضيفي منتج للسلة، جرّبي كود DEMO10، وكمّلي بالبيانات التجريبية.' : 'Add an item, try DEMO10, and complete the form with sample information.'}</p>
          <h2>{ar ? 'الطلبات الفعلية' : 'Actual orders'}</h2>
          <p>{ar ? 'الأسعار ورسوم التوصيل في المعاينة أمثلة. تواصلي مع الصفحة الرسمية لمعرفة تفاصيل المنتجات والتوافر.' : 'Preview prices and delivery rates are illustrative. Contact the official page for product details and availability.'}</p>
        </> : <p>{ar ? 'Fashion Brand Corner يجمع الملابس والإكسسوارات والساعات ومنتجات العناية في وجهة واحدة. اكتشفي تشكيلات متنوعة واختاري ما يناسب إطلالتك.' : 'Fashion Brand Corner brings together clothing, accessories, watches and beauty in one curated destination.'}</p>}
        <a className="bc-text-link" href={facebook} target="_blank" rel="noreferrer">{ar ? 'الصفحة الرسمية على فيسبوك' : 'Official Facebook page'}<ChevronRight size={17} /></a>
      </div>
    </section>;
  }

  return <div className="bc-site" lang={locale} dir={ar ? 'rtl' : 'ltr'}>
    <a className="bc-skip" href="#bc-content">{ar ? 'تخطي إلى المحتوى' : 'Skip to content'}</a>
    <div className="bc-banner">{ar ? 'Fashion Brand Corner | أزياء وجمال وتفاصيل تكمّل إطلالتك' : 'Fashion Brand Corner | Fashion, beauty & finishing touches'}</div>
    <header className="bc-header">
      <div className="bc-shell bc-header-row">
        <Link href={link()} className="bc-wordmark" aria-label="Fashion Brand Corner">
          <Image src={assets + '/logo.jpg'} alt="" width={54} height={54} />
          <span lang="en" dir="ltr">Fashion Brand<br /><small>CORNER</small></span>
        </Link>
        <nav className="bc-desktop-nav" aria-label={ar ? 'أقسام المتجر' : 'Store categories'}><CategoryLinks locale={locale} link={link} active={activeCategory?.id} /></nav>
        <div className="bc-header-actions">
          <Link className="bc-icon bc-search-toggle" href={link('shop')} aria-label={ar ? 'بحث في المتجر' : 'Search store'}><Search size={20} /></Link>
          <Link className="bc-language" href={'/' + otherLocale + '/preview/brand-corner' + otherPath + localeSuffix}
            aria-label={ar ? 'English' : 'العربية'}><Globe2 size={17} /><span>{ar ? 'EN' : 'ع'}</span></Link>
          <Link className="bc-icon" href={link('favorites')} aria-label={ar ? 'المفضلة' : 'Wishlist'}><Heart size={20} /></Link>
          <Link className="bc-bag" href={link('cart')} aria-label={(ar ? 'السلة' : 'Shopping bag') + ' (' + count + ')'}>
            <ShoppingBag size={20} /><span>{count}</span>
          </Link>
        </div>
      </div>
      <nav className="bc-mobile-nav" aria-label={ar ? 'أقسام المتجر' : 'Store categories'}><CategoryLinks locale={locale} link={link} active={activeCategory?.id} /></nav>
    </header>
    <div id="bc-content" tabIndex={-1} className="bc-content">{content}</div>
    <a className="bc-wa-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label={ar ? 'تواصل مع البراند على واتساب' : 'Contact brand on WhatsApp'}><MessageCircle size={23} /></a>
    <footer className="bc-footer">
      <div className="bc-shell bc-footer-grid">
        <div><strong lang="en">Fashion Brand Corner</strong><p>{ar ? 'ملابس · إكسسوارات · ساعات · كوزمتكس' : 'Clothing · Accessories · Watches · Beauty'}</p></div>
        <nav aria-label={ar ? 'روابط إضافية' : 'More links'}>
          <Link href={link('about')}>{ar ? 'عن البراند' : 'About'}</Link>
          <Link href={link('help')}>{ar ? 'الطلبات والتوصيل' : 'Orders & delivery'}</Link>
          <Link href={link('favorites')}>{ar ? 'المفضلة' : 'Wishlist'}</Link>
          <a href={facebook} target="_blank" rel="noreferrer">Facebook</a><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
        </nav>
        <div className="bc-footer-preview"><strong>{ar ? 'خدمة العملاء' : 'Customer care'}</strong><a href={whatsapp} target="_blank" rel="noreferrer">{ar ? 'تواصلي معنا عبر واتساب' : 'Contact us on WhatsApp'}{arrow}</a></div>
      </div>
    </footer>
  </div>;
}
