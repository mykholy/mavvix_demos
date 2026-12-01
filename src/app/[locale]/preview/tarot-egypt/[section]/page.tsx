import {notFound} from 'next/navigation';
import {tarotPreview} from '@/lib/tarot-egypt/preview';
import {TarotExperience,type TarotView} from '@/components/tarot-egypt/TarotExperience';
export const dynamic='force-dynamic';
export const metadata={title:'Tarot Egypt | Private preview',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string;section:string}>}){
 const {locale,section}=await params;
 if(!['shop','sessions','guide','about'].includes(section))notFound();
 const preview=await tarotPreview(locale);
 return <TarotExperience key={section} {...preview} view={section as TarotView}/>;
}
