import { lumenPhotos } from './media';
import type { Locale } from '@/lib/i18n/config';

export function ClinicalReferencePhoto({slug,locale,hero=false}:{slug:string;locale:Locale;hero?:boolean}) {
  const key=slug.toLowerCase();
  const id=/implant|bridge|crown|prosthe|denture|restor/.test(key)?'prosthetics':
    /hygiene|clean|prevent|scal|gum|check/.test(key)?'hygiene':
    /consult|assessment|diagnos|examin/.test(key)?'consultation':
    /child|pediatr|comfort/.test(key)?'suite':'operatory';
  const photo=lumenPhotos.find(p=>p.id===id)??lumenPhotos[0];
  return <figure className="min-w-0 overflow-hidden rounded-xl bg-[#EDF5F2] text-[#193A39]">
    <img src={photo.url} alt={locale==='ar'?photo.ar:photo.en} loading={hero?'eager':'lazy'}
      className={hero?'w-full aspect-[16/7] object-cover':'w-full aspect-[16/9] object-cover'} />
    <figcaption className="px-3 py-2 text-[11px] leading-5 break-words">
      {locale==='ar'?'صورة تعليمية مرجعية؛ ليست لمرفق لومِن أو نتيجة علاج.':'Educational reference; not a Lumen facility or treatment outcome.'}
      {' '}<a href={photo.source} className="underline" target="_blank" rel="noopener noreferrer">{photo.author}</a>
      {' · '}<a href={photo.licenseUrl} className="underline" target="_blank" rel="noopener noreferrer">{photo.license}</a>
      {' · '}{locale==='ar'?'عرض مقتص حسب الإطار':'Display cropped to frame'}
    </figcaption>
  </figure>;
}
