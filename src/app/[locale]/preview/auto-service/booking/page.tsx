import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import { autoPath } from '@/lib/verticals/auto-service/data';
import { readAutoServices } from '@/lib/verticals/auto-service/server-services';
import { AutoBookingForm } from './AutoBookingForm';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

export default async function AutoBooking(
 props:{params: Promise<{locale:Locale}>;searchParams: Promise<{service?:string}>}
) {
 const searchParams = await props.searchParams;
 const params = await props.params;

 const {
  locale
 } = params;

 const ar=locale==='ar';
 const services = readAutoServices().map(({ slug, title }) => ({ slug, title }));
 const initial = services.some(service => service.slug === searchParams.service) ? searchParams.service : undefined;
 return <div className="bg-white"><div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-24 grid lg:grid-cols-[.65fr_1.15fr] gap-12 items-start">
  <div className="lg:sticky lg:top-32"><p className="text-[#D5552C] text-xs tracking-[.2em] font-black">TORQUE / INTAKE</p><h1 className="text-4xl sm:text-5xl font-black leading-tight mt-5">{ar?'طلب فحص واضح من أول دقيقة':'A precise inspection request starts here'}</h1>
   <p className="mt-6 text-stone-600 leading-9 text-base">{ar?'الهدف من النموذج توضيح حالة السيارة والخدمة المطلوبة. لن يُطلب رقم شاسيه ولا أي معلومات مالية؛ صاحب المركز الحقيقي هو الذي يؤكد موعد الفحص عند تشغيل الموقع لصالحه.':'This flow collects only vehicle context and contact details to illustrate the request experience. No VIN, payment or diagnosis is requested. Actual workshop confirmation is a separate operational step.'}</p>
   <div className="mt-9 p-5 border border-stone-200 rounded-2xl space-y-4 text-sm"><div className="flex gap-3 items-start"><ShieldCheck size={21} className="shrink-0 text-[#D5552C]"/><span>{ar?'بيانات محدودة وطلب له رقم مرجعي':'Limited data and an individual request reference'}</span></div><div className="flex gap-3 items-start"><AlertTriangle size={21} className="shrink-0 text-[#D5552C]"/><span>{ar?'لا يوجد تأكيد حجز أو سعر إصلاح':'No booking or repair price is confirmed'}</span></div></div>
   <Link href={autoPath(locale,'diagnostics')} className="text-[#D5552C] text-sm inline-flex font-extrabold mt-7">{ar?'اقرأ دليل التحذيرات قبل الطلب':'Review warning indicators first'}</Link>
  </div>
  {services.length > 0
   ? <AutoBookingForm locale={locale} initialService={initial} services={services}/>
   : <p className="rounded-2xl border border-stone-200 p-6" role="status">{ar?'لا توجد خدمات متاحة للطلب حاليًا.':'No services are currently accepting requests.'}</p>}
 </div></div>;
}
