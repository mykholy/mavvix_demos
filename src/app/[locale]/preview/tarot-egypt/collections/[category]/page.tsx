import {notFound} from 'next/navigation';
import {tarotPreview} from '@/lib/tarot-egypt/preview';
import {categories} from '@/lib/tarot-egypt/content';
import {TarotExperience} from '@/components/tarot-egypt/TarotExperience';
export const dynamic='force-dynamic';
export const metadata={title:'Tarot Egypt | Collections',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string;category:string}>}){
 const {locale,category}=await params;
 if(!categories.some(c=>c[0]===category))notFound();
 const preview=await tarotPreview(locale);
 return <TarotExperience key={category} {...preview} view="shop" initialCategory={category}/>;
}
