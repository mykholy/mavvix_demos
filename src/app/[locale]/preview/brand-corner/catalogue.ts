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
  images?: string[];
  reference?: string;
  pieces?: number;
  collection?: 'new' | 'edit' | 'gift';
};

export const assets = '/assets/client-previews/brand-corner';
export const facebook = 'https://www.facebook.com/people/Fashion-Brand-Corner/61571109695087/';
export const categories = [
  { id: 'clothing', ar: 'الملابس', en: 'Clothing' },
  { id: 'accessories', ar: 'الإكسسوارات', en: 'Accessories' },
  { id: 'watches', ar: 'الساعات', en: 'Watches' },
  { id: 'beauty', ar: 'الكوزمتكس', en: 'Beauty' },
  { id: 'sets', ar: 'الهدايا والأطقم', en: 'Gifts & sets' },
] as const;

export const imagePath = (image: string) => image.startsWith('/') ? image : assets + '/' + image;
const sizes = ['S', 'M', 'L', 'XL'].map(size => ({ id: size, name: { ar: size, en: size } }));
const option = (ar: string, en: string): Choice[] => [{ id: 'standard', name: { ar, en } }];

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
  { id: "evening-dress", category: "clothing", name: { ar: "فستان سهرة بتصميم انسيابي", en: "Draped evening dress" }, description: { ar: "تصور لقطعة سهرة مستوحاة من مرجع أزياء تاريخي؛ الصورة مرجعية وليست صورة لمنتج فعلي.", en: "An eveningwear concept inspired by a historical fashion reference; the image is not actual inventory." }, image: "/assets/portfolio/ecommerce/gown.webp", price: 1590, collection: 'new', pieces: 1, choices: sizes, reference: "https://commons.wikimedia.org/wiki/File:Evening_dress_MET_DT414.jpg" },
  { id: "pearl-necklace", category: "accessories", name: { ar: "عقد بتصميم لؤلؤ كلاسيكي", en: "Classic pearl-style necklace" }, description: { ar: "تصور لعقد مستوحى من تصميم متحفي؛ الخامات والأسعار للتوضيح وليست مواصفات فعلية.", en: "A necklace concept inspired by a museum design; material and price are illustrative." }, image: "/assets/portfolio/ecommerce/sautoir.webp", price: 590, collection: 'new', pieces: 1, choices: option('اختيار موحد', 'Standard'), reference: "https://commons.wikimedia.org/wiki/File:Tiffany_and_Company_-_Sautoir_with_Pearl_Pendant_-_Walters_572034.jpg" },
  { id: "cape-duo", category: "clothing", name: { ar: "طقم كاب شتوي أبيض × 2", en: "White winter cape duo" }, description: { ar: "قطعتان من نفس موديل الكاب الأبيض بنفس المقاس المختار؛ اختيار مقاس موحد للعرض.", en: "Two of the same white cape in the selected size; one common size for this sample pack." }, image: "winter-cape.webp", price: 1690, collection: 'edit', pieces: 2, choices: sizes },
  { id: "bag-duo", category: "accessories", name: { ar: "ثنائي حقائب ميدنايت", en: "Midnight bag duo" }, description: { ar: "حقيبتان من نفس الموديل الكحلي؛ فكرة لهدية مشتركة.", en: "Two of the same navy bag; a shared gift idea." }, image: "bag.webp", price: 1990, collection: 'edit', pieces: 2, choices: option('اختيار موحد', 'Standard') },
  { id: "watch-duo", category: "watches", name: { ar: "ثنائي ساعات جولد كلاسيك", en: "Classic gold watch duo" }, description: { ar: "ساعتان من الموديل الذهبي نفسه في عرض واحد.", en: "Two of the same gold-tone watch in one set." }, image: "watch.webp", price: 2390, collection: 'edit', pieces: 2, choices: option('اختيار موحد', 'Standard') },
  { id: "lip-duo", category: "beauty", name: { ar: "ثنائي روج روزوود", en: "Rosewood lipstick duo" }, description: { ar: "قطعتان من نفس درجة روزوود، للاستخدام الشخصي أو الإهداء.", en: "Two lipsticks in the same rosewood shade, for yourself or a gift." }, image: "lip.webp", price: 590, collection: 'edit', pieces: 2, choices: option('اختيار موحد', 'Standard') },
  { id: "winter-style-set", category: "sets", name: { ar: "طقم أناقة الشتاء", en: "Winter style set" }, description: { ar: "الكاب الأبيض مع حقيبة ميدنايت الكحلية؛ قطعتان متناسقتان.", en: "The white cape and Midnight navy bag; two coordinated pieces." }, image: "winter-cape.webp", price: 1790, collection: 'gift', pieces: 2, choices: sizes, images: ["winter-cape.webp","bag.webp"] },
  { id: "day-to-night-set", category: "sets", name: { ar: "طقم من الصبح للمساء", en: "Day-to-night set" }, description: { ar: "حقيبة ميدنايت وساعة جولد كلاسيك لإطلالة متكاملة.", en: "Midnight bag and classic gold watch for a coordinated look." }, image: "bag.webp", price: 2190, collection: 'gift', pieces: 2, choices: option('اختيار موحد', 'Standard'), images: ["bag.webp","watch.webp"] },
  { id: "beauty-detail-set", category: "sets", name: { ar: "طقم لمسة الجمال", en: "Beauty finishing set" }, description: { ar: "ساعة جولد كلاسيك مع روج روزوود.", en: "Classic gold watch with rosewood lipstick." }, image: "watch.webp", price: 1490, collection: 'gift', pieces: 2, choices: option('اختيار موحد', 'Standard'), images: ["watch.webp","lip.webp"] },
  { id: "everyday-gift", category: "sets", name: { ar: "هدية الإطلالة اليومية", en: "Everyday gift edit" }, description: { ar: "حقيبة ميدنايت مع روج روزوود؛ قطعتان في عرض واحد.", en: "Midnight bag and rosewood lipstick in one set." }, image: "bag.webp", price: 1290, collection: 'gift', pieces: 2, choices: option('اختيار موحد', 'Standard'), images: ["bag.webp","lip.webp"] },
  { id: "winter-evening-edit", category: "sets", name: { ar: "طقم سهرة شتوية", en: "Winter evening edit" }, description: { ar: "الكاب الأبيض وساعة جولد وروج روزوود؛ ثلاث قطع متناسقة.", en: "White cape, gold-tone watch and rosewood lipstick; three coordinated pieces." }, image: "winter-cape.webp", price: 2290, collection: 'gift', pieces: 3, choices: sizes, images: ["winter-cape.webp","watch.webp","lip.webp"] },
  { id: "complete-look", category: "sets", name: { ar: "باقة الإطلالة الكاملة", en: "Complete look bundle" }, description: { ar: "الكاب الأبيض وحقيبة ميدنايت وساعة جولد وروج روزوود؛ أربع قطع في باقة واحدة.", en: "White cape, Midnight bag, gold-tone watch and rosewood lipstick; four pieces in one bundle." }, image: "winter-cape.webp", price: 3290, collection: 'gift', pieces: 4, choices: sizes, images: ["winter-cape.webp","bag.webp","watch.webp","lip.webp"] },
];

export const money = (amount: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency', currency: 'EGP', maximumFractionDigits: 2, minimumFractionDigits: 0,
  }).format(amount);

export const checkoutTotals = (subtotal: number, coupon: boolean, shipping: number) => {
  const discount = coupon ? Math.round(subtotal * 10) / 100 : 0;
  return { subtotal, discount, shipping, total: Math.round((subtotal - discount + shipping) * 100) / 100 };
};
