import { oaklinePhotos } from './media';
import type { Locale } from '@/lib/i18n/config';

const references: Record<string,string> = {
  'modular-sofa':'sofa','accent-armchair':'living','oak-coffee-table':'vignette',
  'storage-console':'joinery','platform-bed':'bedroom','wardrobe-front':'bedroom',
  'dining-table':'dining','bench-seating':'dining','writing-desk':'joinery','open-bookshelf':'joinery'
};

export function OaklineReferencePhoto({slug,locale,hero=false}:{slug:string;locale:Locale;hero?:boolean}) {
  const photo=oaklinePhotos.find(p=>p.id===references[slug])??oaklinePhotos[0];
  return <figure className="min-w-0 overflow-hidden rounded-lg bg-[#F3E9DC] text-[#513D2A]">
    <img src={photo.url} alt={locale==='ar'?photo.ar:photo.en} loading={hero?'eager':'lazy'}
      className={hero?'w-full aspect-[4/3] object-cover':'w-full aspect-[16/10] object-cover'} />
    <figcaption className="px-3 py-2 text-[11px] leading-5 break-words">
      {locale==='ar'?'صورة مرجعية للخامات أو الغرفة، وليست صورة للقطعة المعروضة.':'Design / material reference, not a photograph of the listed item.'}
      {' '}<a href={photo.source} className="underline" target="_blank" rel="noopener noreferrer">{photo.author}</a>
      {' · '}<a href={photo.licenseUrl} className="underline" target="_blank" rel="noopener noreferrer">{photo.license}</a>
      {' · '}{locale==='ar'?'عرض مقتص حسب الإطار':'Display cropped to frame'}
    </figcaption>
  </figure>;
}
