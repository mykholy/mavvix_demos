import { tarotPreview } from '@/lib/tarot-egypt/preview';
import { TarotExperience } from '@/components/tarot-egypt/TarotExperience';
export const dynamic='force-dynamic';
export const metadata={title:'Tarot Egypt | Private preview',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string}>}) {
 const {locale,initial,commerce,media,references}=await tarotPreview((await params).locale);
 return <TarotExperience locale={locale} initial={initial} commerce={commerce} media={media} references={references}/>;
}
