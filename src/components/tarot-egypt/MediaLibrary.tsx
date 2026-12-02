'use client';
import {useState} from 'react';
import Image from 'next/image';
import {UploadCloud,ImageIcon,Trash2,CheckCircle2,ShieldCheck} from 'lucide-react';
import {prepareImage} from './CommerceControls';
import {catalog,type Commerce} from '@/lib/tarot-egypt/commerce';
import {generatedProduct} from '@/lib/tarot-egypt/generated-media';
import {referenceBySku,type Lang} from '@/lib/tarot-egypt/content';
import type referencePhotos from '@/lib/tarot-egypt/reference-photos.json';
export function MediaLibrary({locale,commerce,media,references,onChange}:{locale:Lang;commerce:Commerce;media:Record<string,string>;references:typeof referencePhotos;onChange:(m:Record<string,string>)=>void}){
 const t=(a:string,e:string)=>locale==='ar'?a:e;
 const items=catalog(commerce);
 const [sku,setSku]=useState(items[0].id),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[consent,setConsent]=useState(false);
 const ref=references.find(p=>p.id===referenceBySku[sku]);
 const item=items.find(p=>p.id===sku)??items[0];
 const generated=generatedProduct(item.id,item.category);
 async function submit(file?:File,remove=false){
  if(!remove&&(!file||!consent))return;
  setBusy(true);setMessage('');
  try{
   const body=remove?undefined:await (await fetch(await prepareImage(file!,900,900))).blob();
   const result=await fetch('/api/tarot-preview/media/'+encodeURIComponent(sku),{method:'POST',headers:{'Content-Type':remove?'application/x-tarot-remove':'image/webp'},body});
   if(!result.ok)throw Error(String(result.status));
   const data=await result.json();const next={...media};if(data.revision)next[sku]=data.revision;else delete next[sku];onChange(next);setMessage(t('تم حفظ الصورة وتحديث عرض المنتج.','Product image saved and storefront updated.'));
  }catch(e){setMessage(t('تعذر حفظ الصورة.','Image could not be saved.')+' '+(e instanceof Error?e.message:''));}finally{setBusy(false);}
 }
 return <div className="space-y-6"><div className="grid md:grid-cols-3 gap-4"><div className="border rounded-xl p-5 bg-[#F7F2E9]"><ImageIcon className="text-[#806335]"/><p className="text-sm mt-3">{t('صور المنتجات المرفوعة','Uploaded product images')}</p><p className="text-3xl mt-2">{Object.keys(media).length} / {items.length}</p></div><div className="md:col-span-2 p-5 rounded-xl border bg-[#FBF5E8] flex items-start gap-3"><ShieldCheck className="shrink-0"/><p className="text-sm leading-7">{t('ارفع الصور المعتمدة من صاحبة النشاط. تحفظ كل صورة بشكل منفصل داخل مساحة المعاينة، ولا يتم نشرها في معرض مافيكس العام.','Upload approved brand photographs only. Each image is stored separately in your private preview, never in the public Mavvix gallery.')}</p></div></div>
 <label className="block">{t('المنتج','Product')}<select disabled={busy} value={sku} onChange={e=>{setSku(e.target.value);setMessage('')}} className="block w-full p-3 mt-2 border rounded-lg">{items.map(p=><option key={p.id} value={p.id}>{p.id} — {p.name[locale]} {media[p.id]?'✓':''}</option>)}</select></label>
 <div className="grid md:grid-cols-2 gap-4"><div className="relative aspect-[5/4] bg-[#F7F2E9] border border-[#D8CCB9] rounded-xl overflow-hidden grid place-items-center">{media[sku]?<Image fill unoptimized className="object-contain" src={'/api/tarot-preview/media/'+sku+'?v='+media[sku]} alt={items.find(p=>p.id===sku)?.name[locale]??''} sizes="(max-width:768px) 100vw, 400px"/>:<><Image fill unoptimized alt={generated.specific?item.name[locale]:t('صورة المجموعة','Collection image')} src={generated.src} sizes="400px" className="object-cover"/><span className="absolute bottom-2 start-2 bg-black/75 text-white p-2 text-xs">{generated.specific?t('تصوير فني بالذكاء الاصطناعي','AI-styled image'):t('صورة المجموعة','Collection image')}</span></>}</div>
 <div className="space-y-4"><label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{t('لدي إذن باستخدام هذه الصورة في المعاينة.','I have permission to use this photograph in the preview.')}</label><label className="block border border-dashed rounded-xl p-5"><UploadCloud className="mb-3"/>{t('رفع صورة PNG أو JPEG أو WebP','Upload PNG, JPEG or WebP')}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={!consent||busy} className="block w-full mt-3 text-sm" onChange={e=>{const file=e.target.files?.[0];if(file)void submit(file);e.target.value=''}}/></label>{ref&&!media[sku]&&<a className="block text-sm underline" href={ref.source} target="_blank" rel="noreferrer">{ref.author} · CC BY-SA</a>}{media[sku]&&<button type="button" disabled={busy} onClick={()=>void submit(undefined,true)} className="flex gap-2 text-red-800 items-center border rounded-lg p-3"><Trash2 size={17}/>{t('حذف الصورة','Remove image')}</button>}</div></div>
 <p role="status" className="text-sm flex gap-2">{busy?t('جارٍ تجهيز الصورة','Preparing image'):message}</p>
 <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">{items.map(p=><button type="button" disabled={busy} onClick={()=>setSku(p.id)} key={p.id} className={'text-start border rounded-xl overflow-hidden '+(sku===p.id?'ring-2 ring-[#C5A36A]':'')}><div className="relative aspect-square grid place-items-center bg-[#F7F2E9]">{media[p.id]?<Image fill unoptimized alt={p.name[locale]} src={'/api/tarot-preview/media/'+p.id+'?v='+media[p.id]} sizes="160px" className="object-contain"/>:<ImageIcon strokeWidth={1} className="text-[#806335]"/>}</div><div className="p-3"><p className="text-xs text-slate-600">{p.id}</p><p className="text-sm">{p.name[locale]}</p>{media[p.id]&&<CheckCircle2 size={16} className="text-green-800 mt-2"/>}</div></button>)}</div></div>;
}
