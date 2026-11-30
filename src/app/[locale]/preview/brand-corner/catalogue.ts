import type { Locale } from '@/lib/i18n/config';

export type Copy = Record<Locale, string>;
type Choice = { id: string; name: Copy };
export type Product = {
  id: string;
  category: string;
  name: Copy;
  description: Copy;
  image: string;
  price: number;
  choices: Choice[];
  source?: string;
};

export const assets = '/assets/client-previews/brand-corner';
export const facebook = 'https://www.facebook.com/people/Fashion-Brand-Corner/61571109695087/';
export const categories = [
  { id: 'clothing', ar: 'الملابس', en: 'Clothing' },
  { id: 'accessories', ar: 'الإكسسوارات', en: 'Accessories' },
  { id: 'watches', ar: 'الساعات', en: 'Watches' },
  { id: 'beauty', ar: 'الكوزمتكس', en: 'Beauty' },
] as const;

export const products: Product[] = [
  {
    id: 'white-winter-cape', category: 'clothing', image: 'winter-cape.webp', price: 895,
    name: { ar: 'كاب فرو شتوي أبيض', en: 'White winter cape' },
    description: { ar: 'كاب أبيض طويل بياقة فرو وربطة أمامية، مستوحى من التشكيلة الشتوية المعروضة على صفحة البراند.', en: 'A floor-length white cape with a plush collar and front ribbon, inspired by the winter item shown on the brand’s page.' },
    source: 'https://www.facebook.com/reel/1932225421090297/',
    choices: ['S', 'M', 'L', 'XL'].map(size => ({ id: size, name: { ar: size, en: size } })),
  },
  {
    id: 'midnight-bag', category: 'accessories', image: 'bag.webp', price: 1090,
    name: { ar: 'حقيبة ميدنايت', en: 'Midnight mini bag' },
    description: { ar: 'حقيبة كحلية صغيرة بتصميم محدد ولمسات ذهبية هادئة.', en: 'A compact navy bag with a structured silhouette and understated gold-tone hardware.' },
    choices: [{ id: 'navy', name: { ar: 'كحلي', en: 'Navy' } }],
  },
  {
    id: 'gold-watch', category: 'watches', image: 'watch.webp', price: 1290,
    name: { ar: 'ساعة جولد كلاسيك', en: 'Classic gold watch' },
    description: { ar: 'ساعة بسوار ذهبي رفيع ومينا مستطيل تناسب إطلالة النهار أو المساء.', en: 'A slim gold-tone bracelet and rectangular dial for day-to-evening styling.' },
    choices: [{ id: 'gold', name: { ar: 'ذهبي', en: 'Gold' } }],
  },
  {
    id: 'rosewood-lip', category: 'beauty', image: 'lip.webp', price: 340,
    name: { ar: 'روج روزوود', en: 'Rosewood lipstick' },
    description: { ar: 'درجة وردية دافئة تكمل الإطلالة اليومية.', en: 'A warm rosewood shade for an everyday finishing touch.' },
    choices: [{ id: 'rosewood', name: { ar: 'روزوود', en: 'Rosewood' } }],
  },
];

export const money = (amount: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency', currency: 'EGP', maximumFractionDigits: 2, minimumFractionDigits: 0,
  }).format(amount);

export const checkoutTotals = (subtotal: number, coupon: boolean, shipping: number) => {
  const discount = coupon ? Math.round(subtotal * 10) / 100 : 0;
  return { subtotal, discount, shipping, total: Math.round((subtotal - discount + shipping) * 100) / 100 };
};
