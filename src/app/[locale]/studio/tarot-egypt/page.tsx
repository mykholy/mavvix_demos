import { tarotPreview } from '@/lib/tarot-egypt/preview';
import { TarotStudio } from '@/components/tarot-egypt/TarotStudio';
export const dynamic='force-dynamic';
export const metadata={title:'Tarot Egypt | Preview Studio',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string}>}) {
 const {locale,initial,commerce,media,references}=await tarotPreview((await params).locale);
 return <TarotStudio locale={locale} initial={initial} commerce={commerce} media={media} references={references}/>;
}
