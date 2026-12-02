'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {ChevronLeft,ChevronRight,Pause,Play,ArrowUpRight} from 'lucide-react';
import {asset,slideIds,slideCopy,type SlideId} from '@/lib/tarot-egypt/generated-media';
import type {Lang} from '@/lib/tarot-egypt/content';
import {BrandIcon} from './BrandIcon';
export function HeroSlider({locale,base,headline,intro,customImage,enabled,auto=true}:{locale:Lang;base:string;headline:string;intro:string;customImage?:string;enabled?:SlideId[];auto?:boolean}){
 const ar=locale==='ar',t=(a:string,e:string)=>ar?a:e;
 const ids=enabled?.length?enabled:slideIds;
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[hover,setHover]=useState(false),[focus,setFocus]=useState(false);
 const current=index%ids.length,id=ids[current],slide=slideCopy[id];
 const next=(delta:number)=>setIndex(i=>(i+delta+ids.length)%ids.length);
 useEffect(()=>{if(!auto||paused||hover||focus||ids.length<2||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=window.setInterval(()=>{if(!document.hidden)setIndex(i=>(i+1)%ids.length)},6500);return()=>window.clearInterval(timer)},[auto,paused,hover,focus,ids.length]);
 const imageSrc=id==='hero-01'&&customImage?customImage:asset(id);
 const right=slide.space==='right';
 return <section id="home" role="region" aria-roledescription={t('عارض شرائح','carousel')} aria-label={t('مختارات تاروت إيجيبت','Tarot Egypt highlights')} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setFocus(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();next(ar?-1:1)}if(e.key==='ArrowLeft'){e.preventDefault();next(ar?1:-1)}}} className="relative isolate overflow-hidden bg-[#180D1C] text-[#F7F2E9]">
 <div className="relative min-h-[620px] md:min-h-[600px] xl:min-h-[650px] flex items-end md:items-center" style={{direction:'ltr'}}>
 <Image key={id} fill src={imageSrc} unoptimized alt="" loading="eager" fetchPriority={current===0?'high':'auto'} sizes="100vw" className={'object-cover '+(right?'object-[28%_center]':'object-[72%_center]')}/>
 <div className="absolute inset-0 bg-gradient-to-t from-[#140B19] via-[#140B19]/65 to-transparent md:hidden"/>
 <div className={'hidden md:block absolute inset-0 '+(right?'bg-gradient-to-l':'bg-gradient-to-r')+' from-[#140B19]/95 via-[#140B19]/40 to-transparent'}/>
 <div className={'relative w-full max-w-[1440px] mx-auto px-7 sm:px-12 lg:px-24 pt-32 pb-24 md:py-24 flex '+(right?'md:justify-end':'md:justify-start')}><div dir={ar?'rtl':'ltr'} className="w-full md:max-w-[47%] text-start min-w-0"><div className="flex gap-3 items-center text-xs uppercase tracking-[.19em] text-[#E8CA8D]"><BrandIcon name="sun" className="w-10 h-10 shrink-0"/> TAROT EGYPT</div><h1 className="mt-4 font-serif font-medium text-[clamp(2rem,4.4vw,4.4rem)] leading-[1.25] break-words">{id==='hero-01'?headline:slide.title[locale]}</h1><p className="mt-4 text-base md:text-lg text-[#F1DFCF] leading-8 max-w-xl">{id==='hero-01'?intro:slide.description[locale]}</p><div className="mt-7 flex flex-wrap gap-3"><Link href={base+slide.route} className="min-h-12 inline-flex gap-2 items-center rounded-full bg-[#E4CA92] px-6 py-3 font-semibold text-sm text-[#160F24] hover:bg-[#F7E4B3]">{slide.cta[locale]}<ArrowUpRight size={18}/></Link><Link href={base+'/sessions'} className="min-h-12 inline-flex items-center rounded-full border border-[#E4CA92] px-6 py-3 text-sm text-white">{t('الجلسات','Sessions')}</Link></div></div></div>
 </div>
 {ids.length>1&&<div className="absolute bottom-4 inset-x-0 px-2 sm:px-12 flex justify-center items-center gap-1 sm:gap-3" dir={ar?'rtl':'ltr'}><button type="button" aria-label={t('الشريحة السابقة','Previous slide')} onClick={()=>{next(-1);setPaused(true)}} className="shrink-0 w-11 h-11 grid place-items-center rounded-full border border-[#E4CA92]/70 bg-[#160F24]/80 text-[#E4CA92]">{ar?<ChevronRight/>:<ChevronLeft/>}</button><div className="flex items-center gap-1" aria-label={t('اختيار الشريحة','Choose slide')}>{ids.map((key,i)=><button key={key} type="button" aria-label={t('الشريحة ','Slide ')+(i+1)} aria-pressed={current===i} onClick={()=>{setIndex(i);setPaused(true)}} className="w-6 sm:w-8 h-11 grid place-items-center"><span className={'h-2 rounded-full transition-all '+(current===i?'w-5 sm:w-7 bg-[#E4CA92]':'w-2 bg-white/60')}/></button>)}</div><button type="button" aria-label={t('الشريحة التالية','Next slide')} onClick={()=>{next(1);setPaused(true)}} className="shrink-0 w-11 h-11 grid place-items-center rounded-full border border-[#E4CA92]/70 bg-[#160F24]/80 text-[#E4CA92]">{ar?<ChevronLeft/>:<ChevronRight/>}</button>{auto&&<button type="button" aria-label={paused?t('تشغيل الشرائح','Play slides'):t('إيقاف الشرائح','Pause slides')} onClick={()=>setPaused(v=>!v)} className="shrink-0 w-11 h-11 grid place-items-center text-[#E4CA92]">{paused?<Play size={18}/>:<Pause size={18}/>}</button>}</div>}
 </section>;
}
