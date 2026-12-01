'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronRight, Globe2, Heart, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import { assets, categories, checkoutTotals, facebook, imagePath, money, products, type Product } from './catalogue';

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

function ProductMedia({ product, locale, sizes, priority = false }: { product: Product; locale: Locale; sizes: string; priority?: boolean }) {
  const images = product.images?.length ? product.images : [product.image];
  if (images.length === 1) return <Image src={imagePath(images[0])} alt={product.name[locale]} fill sizes={sizes} priority={priority} />;
  return <div className={'bc-mosaic bc-mosaic-' + images.length}>{images.map((image, index) => <div key={image + index}><Image src={imagePath(image)} alt={index === 0 ? product.name[locale] : ''} fill sizes={sizes} priority={priority && index === 0} /></div>)}</div>;
}

function ProductCard({ product, locale, link, saved = false, toggle }: { product: Product; locale: Locale; link: (path?: string) => string; saved?: boolean; toggle?: () => void }) {
  return <article className="bc-product">
    <div className="bc-product-visual"><Link href={link('product/' + product.id)} className="bc-product-image">
      <ProductMedia product={product} locale={locale} sizes="(max-width: 620px) 48vw, (max-width: 980px) 33vw, 24vw" />
    </Link>{product.pieces && product.pieces > 1 ? <span className="bc-product-tag">{product.pieces} {locale === 'ar' ? 'قطع' : 'pieces'}</span> : null}
      {toggle && <button type="button" className="bc-favorite" aria-label={(locale === 'ar' ? 'المفضلة: ' : 'Wishlist: ') + product.name[locale]} aria-pressed={saved} onClick={toggle}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button>}
    </div>
    <div className="bc-product-info">
      <div>
        <p className="bc-meta">{categories.find(category => category.id === product.category)?.[locale]}</p>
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
  return <section className="bc-shell bc-space">
    <Link className="bc-text-link" href={link('shop?category=' + product.category)}>{ar ? 'العودة للقسم' : 'Back to collection'}</Link>
    <div className="bc-detail">
      <div className="bc-detail-image">
        <ProductMedia product={product} locale={locale} sizes="(max-width: 720px) 95vw, 50vw" priority />
      </div>
      <div className="bc-detail-copy">
        <p className="bc-overline">{categories.find(category => category.id === product.category)?.[locale]}</p>
        <h1>{product.name[locale]}</h1>
        <p className="bc-price">{money(product.price, locale)}</p>
        <p className="bc-prose">{product.description[locale]}</p>
        {product.source && <a className="bc-text-link" href={product.source} target="_blank" rel="noreferrer">
          {ar ? 'شاهدي القطعة على صفحة البراند' : 'See the item on the official page'}
        </a>}
        {product.reference && <a className="bc-text-link" href={product.reference} target="_blank" rel="noreferrer">{ar ? 'مرجع الصورة التوضيحية (متحف)' : 'Illustrative image reference (museum)'}</a>}
        <fieldset className="bc-choices">
          <legend>{(product.category === 'clothing' || product.choices.some(option => option.id === 'S')) ? (ar ? 'اختاري المقاس' : 'Select a size') : (ar ? 'الاختيار' : 'Option')}</legend>
          {product.choices.map(option => <button className="bc-chip" type="button" key={option.id} aria-pressed={option.id === choice}
            onClick={() => { choose(option.id); setAdded(false); }}>{option.name[locale]}</button>)}
        </fieldset>
        <button className="bc-button" disabled={!choice} onClick={() => { add({ product: product.id, choice, quantity: 1 }); setAdded(true); }}>
          <ShoppingBag size={18} />{ar ? 'إضافة للسلة' : 'Add to bag'}
        </button>
        <div className="bc-detail-notes"><p>{ar ? 'الصور والأسعار للتوضيح؛ تأكدي من التوافر والمواصفات مع الصفحة الرسمية.' : 'Images and prices are illustrative; confirm availability and specifications with the official page.'}</p><Link className="bc-text-link" href={link('help')}>{ar ? 'تفاصيل الطلب والتوصيل' : 'Order & delivery details'}</Link></div>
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

export function BrandCorner({ locale, screen, id, category, query }: {
  locale: Locale; screen: string; id?: string; category?: string; query?: string;
}) {
  const ar = locale === 'ar';
  const router = useRouter();
  const store = useSyncExternalStore(subscribe, snapshot, () => initialSnapshot);
  const state = useMemo(() => parseState(store), [store]);
  const [couponText, setCouponText] = useState('');
  const [couponError, setCouponError] = useState(false);
  const [zone, setZone] = useState('cairo');
  const [sort, setSort] = useState('featured');
  const favorites = Array.isArray(state.favorites) ? state.favorites : [];
  function toggleFavorite(productId: string) {
    saveState(current => { const ids = Array.isArray(current.favorites) ? current.favorites : []; return { ...current, favorites: ids.includes(productId) ? ids.filter(item => item !== productId) : [...ids, productId] }; });
  }

  const link = (path = '') => '/' + locale + '/preview/brand-corner' + (path ? '/' + path : '');
  const otherLocale = ar ? 'en' : 'ar';
  const arrow = ar ? <ArrowLeft size={18} /> : <ArrowRight size={18} />;
  const items = products.map(product => ({ ...product, price: state.catalog[product.id]?.price ?? product.price, visible: state.catalog[product.id]?.visible ?? true }));
  const visible = items.filter(product => product.visible);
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
    && (!search || Object.values(item.name).some(name => name.toLowerCase().includes(search.toLowerCase())))).sort((a, b) => sort === 'price-asc' ? a.price - b.price : sort === 'price-desc' ? b.price - a.price : sort === 'name' ? a.name[locale].localeCompare(b.name[locale], locale) : 0);
  const cards = (list: Product[]) => list.map(product => <ProductCard key={product.id} product={product} locale={locale} link={link} saved={favorites.includes(product.id)} toggle={() => toggleFavorite(product.id)} />);
  const otherPath = screen === 'home' ? '' : '/' + screen + (id ? '/' + id : '');
  const localeQuery = new URLSearchParams();
  if (screen === 'shop' && activeCategory) localeQuery.set('category', activeCategory.id);
  if (screen === 'shop' && search) localeQuery.set('q', search);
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
      <section className="bc-hero">
        <div className="bc-hero-copy">
          <p className="bc-overline">FASHION BRAND CORNER</p>
          <h1>{ar ? <>كل تفصيلة<br />تكمّل إطلالتك.</> : <>Every detail<br />makes the look.</>}</h1>
          <p>{ar ? 'ملابس وإكسسوارات وساعات وكوزمتكس تختاريها من مكان واحد.' : 'Clothing, accessories, watches and beauty in one place.'}</p>
          <div className="bc-hero-actions">
            <Link className="bc-button" href={link('shop')}>{ar ? 'تسوّقي التشكيلة' : 'Shop the collection'}{arrow}</Link>
            <a className="bc-text-link" href="#collections">{ar ? 'تصفّحي الأقسام' : 'Browse categories'}<ArrowDown size={16} /></a>
          </div>
        </div>
        <div className="bc-hero-media">
          <Image src={assets + '/winter-hero.webp'} alt={ar ? 'إطلالة بكاب شتوي أبيض في استوديو بإضاءة دافئة' : 'A white winter cape styled in a warmly lit studio'} fill sizes="(max-width: 760px) 100vw, 54vw" priority />
        </div>
      </section>
      <div className="bc-shell bc-service-strip"><span><ShoppingBag size={20} />{ar ? 'تشكيلات متنوعة' : 'Curated collections'}</span><span><Heart size={20} />{ar ? 'احفظي اختياراتك' : 'Save your favorites'}</span><span><Check size={20} />{ar ? 'خطوات طلب بسيطة' : 'Easy checkout'}</span></div>
      <section className="bc-shell bc-space" id="collections">
        {sectionTitle('تسوّقي حسب القسم', 'Shop by category')}
        <div className="bc-category-grid">
          {categories.map(entry => { const cover = products.find(product => product.category === entry.id)!; return <Link className="bc-category" key={entry.id} href={link('shop?category=' + entry.id)}>
            <div className="bc-category-image"><ProductMedia product={cover} locale={locale} sizes="(max-width: 620px) 48vw, 22vw" /></div>
            <span>{entry[locale]}{arrow}</span><small>{visible.filter(product => product.category === entry.id).length} {ar ? 'اختيارات' : 'options'}</small>
          </Link>; })}
        </div>
      </section>
      <section className="bc-shell bc-space bc-after">
        {sectionTitle('اختيارات من التشكيلة', 'From the collection')}
        <div className="bc-four">{cards(visible.filter(product => product.category !== 'sets').slice(0, 8))}</div>
      </section>
      <section className="bc-shell bc-editorial">
        <div className="bc-editorial-media"><Image src={assets + '/winter-hero.webp'} alt={ar ? 'إطلالة الشتاء' : 'Winter styling'} fill sizes="(max-width: 720px) 100vw, 50vw" /></div>
        <div className="bc-editorial-copy"><p className="bc-overline">THE WINTER EDIT</p><h2>{ar ? 'اختاري تفاصيل إطلالتك' : 'Make the look your own'}</h2><p>{ar ? 'من الكاب الشتوي للحقيبة والساعة، نسّقي القطع المفضلة في إطلالة واحدة.' : 'From the winter cape to bags and watches, discover pieces that work beautifully together.'}</p><Link className="bc-button" href={link('shop?category=sets')}>{ar ? 'اكتشفي الأطقم' : 'Explore the sets'}{arrow}</Link></div>
      </section>
      <section className="bc-shell bc-space">{sectionTitle('هدايا وأطقم مختارة', 'Gifts & coordinated sets')}
        <div className="bc-four">{cards(visible.filter(product => product.category === 'sets').slice(0, 4))}</div>
        <Link className="bc-button bc-outline bc-centered" href={link('shop?category=sets')}>{ar ? 'كل الهدايا والأطقم' : 'All gifts & sets'}{arrow}</Link>
      </section>
      <section className="bc-shell bc-space">{sectionTitle('تفاصيل تكمل إطلالتك', 'Finishing touches')}
        <div className="bc-four">{cards(visible.filter(product => ['watches', 'beauty'].includes(product.category)))}</div>
      </section>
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
      <div className="bc-results"><span role="status">{shown.length} {ar ? 'اختيارات' : 'results'}</span><label>{ar ? 'ترتيب حسب' : 'Sort by'} <select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">{ar ? 'المختارة' : 'Featured'}</option><option value="price-asc">{ar ? 'السعر: الأقل أولاً' : 'Price: low to high'}</option><option value="price-desc">{ar ? 'السعر: الأعلى أولاً' : 'Price: high to low'}</option><option value="name">{ar ? 'الاسم' : 'Name'}</option></select></label></div>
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
              <Image src={imagePath(line.item.image)} alt="" width={72} height={84} />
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
        </> : <p>{ar ? 'Fashion Brand Corner يجمع الملابس والإكسسوارات والساعات والكوزمتكس. المعاينة دي بتوضح شكل أول متجر إلكتروني للبراند ورحلة التسوّق فيه.' : 'Fashion Brand Corner brings together clothing, accessories, watches and beauty. This preview shows what its first online shop could feel like.'}</p>}
        <a className="bc-text-link" href={facebook} target="_blank" rel="noreferrer">{ar ? 'الصفحة الرسمية على فيسبوك' : 'Official Facebook page'}<ChevronRight size={17} /></a>
      </div>
    </section>;
  }

  return <div className="bc-site" lang={locale} dir={ar ? 'rtl' : 'ltr'}>
    <a className="bc-skip" href="#bc-content">{ar ? 'تخطي إلى المحتوى' : 'Skip to content'}</a>
    <div className="bc-banner">{ar ? 'معاينة مخصصة من Mavvix · الصور والأسعار أمثلة للعرض' : 'Mavvix preview · product images and prices are illustrative'}</div>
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
    <footer className="bc-footer">
      <div className="bc-shell bc-footer-grid">
        <div><strong lang="en">Fashion Brand Corner</strong><p>{ar ? 'ملابس · إكسسوارات · ساعات · كوزمتكس' : 'Clothing · Accessories · Watches · Beauty'}</p></div>
        <nav aria-label={ar ? 'روابط إضافية' : 'More links'}>
          <Link href={link('about')}>{ar ? 'عن البراند' : 'About'}</Link>
          <Link href={link('help')}>{ar ? 'الطلبات والتوصيل' : 'Orders & delivery'}</Link>
          <Link href={link('favorites')}>{ar ? 'المفضلة' : 'Wishlist'}</Link>
          <a href={facebook} target="_blank" rel="noreferrer">Facebook</a>
        </nav>
        <div className="bc-footer-preview">
          <Link href={link('owner')}><SlidersHorizontal size={16} />{ar ? 'جرّب لوحة المتجر' : 'Try store management'}</Link>
          <a href={'https://mavvix.com/' + locale + '/contact'}>{ar ? 'ناقش تنفيذ متجرك مع Mavvix' : 'Discuss building your store with Mavvix'}{arrow}</a>
        </div>
      </div>
    </footer>
  </div>;
}
