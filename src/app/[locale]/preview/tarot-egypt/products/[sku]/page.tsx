import {notFound} from 'next/navigation';
import {tarotPreview} from '@/lib/tarot-egypt/preview';
import {catalog} from '@/lib/tarot-egypt/commerce';
import {TarotExperience} from '@/components/tarot-egypt/TarotExperience';
export const dynamic='force-dynamic';
export const metadata={title:'Tarot Egypt | Product details',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string;sku:string}>}){
 const {locale,sku}=await params;
 const preview=await tarotPreview(locale);
 const product=catalog(preview.commerce).find(p=>p.id===sku&&p.visible);
 if(!product)notFound();
 return <TarotExperience key={sku} {...preview} view="product" initialCategory={product.category} productId={sku}/>;
}
