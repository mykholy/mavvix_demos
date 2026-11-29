import { PublishedNativeHome } from '@/components/cms/PublishedNativeHome';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowUpRight,
  Sun,
  BedDouble,
  Users,
  CalendarDays,
  Leaf,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { OASIS, oasisPath } from '@/lib/verticals/boutique-hotel/data';
import { OasisStayCalibrator } from './OasisStayCalibrator';
import { OasisHospitalityStandards } from './OasisHospitalityStandards';
import { OasisVisualAtelier } from './OasisVisualAtelier';

export default async function OasisHome({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'ar' && locale !== 'en') notFound();
  const ar = locale === 'ar',
    d = OASIS;
  const wrap = 'max-w-7xl mx-auto px-5 sm:px-8',
    label = 'text-xs font-bold tracking-[.18em] uppercase text-[#46543C]',
    heading = 'mt-4 font-serif text-4xl sm:text-6xl leading-tight text-[#282A25]',
    cta = 'inline-flex gap-3 items-center px-6 py-4 bg-[#46543C] text-white text-sm font-bold hover:bg-[#282A25] transition-colors';

  const photo = (i: number) => {
    const m = d.media[i];
    if (!m) return null;
    return (
      <figure className="relative border border-[#D9CDBB] bg-white">
        <img
          src={m.url}
          alt={m.alt[locale]}
          className="w-full h-[340px] sm:h-[540px] object-cover"
          loading={i === 0 ? 'eager' : 'lazy'}
        />
        <figcaption className="bg-[#282A25] text-white px-4 py-3 text-xs leading-6">
          <a className="underline" href={m.source}>
            {m.credit}
          </a>{' '}
          ·{' '}
          <a className="underline" href={m.licenseUrl}>
            {m.license}
          </a>{' '}
          · {ar ? 'صورة تحريرية مستقلة، اقتصاص للعرض' : 'Independent editorial photograph, display crop'}
        </figcaption>
      </figure>
    );
  };

  return (<><div>
      {/* 01: Hero Section */}
      <section
        data-sector-specific="slow-hospitality-hero"
        className={wrap + ' grid gap-9 lg:grid-cols-[.85fr_1.15fr] py-12 lg:py-20 items-center'}
      >
        <div>
          <p className={label}>OASIS & CO / THE ART OF STAYING</p>
          <h1 className="mt-6 font-serif text-[clamp(3rem,6vw,6.5rem)] leading-[1.08] tracking-tight text-[#282A25]">
            {ar ? (
              <>
                إقامة على مهل.
                <span className="block italic text-[#46543C]">تفاصيل تبقى.</span>
              </>
            ) : (
              <>
                Stay slowly.
                <span className="block italic text-[#46543C]">Remember more.</span>
              </>
            )}
          </h1>
          <p className="mt-6 text-lg leading-9 max-w-lg text-[#334155]">
            {ar
              ? 'اختيارات إقامة بطابع شخصي، من الغرف الهادئة إلى الأجنحة الرحبة. قارن التفاصيل وخطط لزيارتك دون استعجال.'
              : 'Intimate room concepts and thoughtfully imagined suites. Compare the details and plan a stay at your own pace.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className={cta} href={oasisPath(locale, 'rooms')}>
              {ar ? 'استكشف الغرف' : 'Explore rooms'}
              <ArrowUpRight size={19} />
            </Link>
            <Link
              className="inline-flex items-center border border-[#46543C] text-[#282A25] hover:bg-[#46543C] hover:text-white transition-colors px-6 py-4 font-bold text-sm"
              href={oasisPath(locale, 'stay')}
            >
              {ar ? 'خطط لإقامتك' : 'Plan your stay'}
            </Link>
          </div>
        </div>
        {photo(0)}
      </section>

      {/* 02: Quick Parameters Strip */}
      <section data-sector-specific="stay-enquiry-strip" className="bg-[#282A25] text-[#F5F0E6]">
        <div className={wrap + ' py-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] items-center'}>
          {[
            { Icon: CalendarDays, a: 'الوصول والمغادرة', e: 'Arrival & departure' },
            { Icon: Users, a: 'عدد الضيوف', e: 'Your party' },
            { Icon: BedDouble, a: 'تفضيل الغرفة', e: 'Room preference' }
          ].map(({ Icon, a, e }) => (
            <div key={e} className="flex gap-3 items-center">
              <Icon className="text-[#CBA676]" size={24} />
              <div>
                <h2 className="font-bold text-white">{ar ? a : e}</h2>
                <p className="text-xs mt-1 text-[#E7DCC9]">
                  {ar ? 'حدد في طلب الإقامة' : 'Choose in stay enquiry'}
                </p>
              </div>
            </div>
          ))}
          <Link
            href={oasisPath(locale, 'stay')}
            className="bg-[#F5F0E6] text-[#282A25] hover:bg-[#CBA676] transition-colors px-5 py-4 text-sm font-bold inline-flex items-center gap-3"
          >
            {ar ? 'ابدأ الطلب' : 'Start enquiry'}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* 03: Signature Component: Stay & Suite Calibrator */}
      <OasisStayCalibrator locale={locale} />

      {/* 04: Room Collection */}
      <section data-sector-specific="room-collection" className={wrap + ' py-16 sm:py-24'}>
        <p className={label}>01 / ROOMS & SUITES</p>
        <h2 className={heading}>{ar ? 'مساحة تناسب طريقتك في السفر' : 'Space for your way of travelling'}</h2>
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {d.services.slice(0, 6).map((s) => (
            <Link
              key={s.slug}
              href={oasisPath(locale, 'rooms/' + s.slug)}
              className="border border-[#D9CDBB] bg-white p-7 hover:border-[#46543C] transition-colors"
            >
              <p className="text-xs font-bold text-[#46543C]">
                OAS / {String(s.rank).padStart(2, '0')} · {s.category.toUpperCase()}
              </p>
              <h3 className="mt-5 font-serif text-3xl text-[#282A25]">{s.title[locale]}</h3>
              <p className="mt-4 leading-8 text-sm text-[#334155]">{s.summary[locale]}</p>
              <div className="mt-6 flex gap-2 items-center text-sm font-bold text-[#282A25]">
                <Users size={18} className="text-[#46543C]" />
                {s.maxGuests} {ar ? 'ضيوف كحد أقصى' : 'guests max'}
                <ArrowUpRight className="ms-auto text-[#46543C]" size={20} />
              </div>
            </Link>
          ))}
        </div>
        <Link href={oasisPath(locale, 'rooms')} className={cta + ' mt-8'}>
          {ar ? 'كل الغرف والأجنحة' : 'All rooms & suites'}
          <ArrowUpRight size={18} />
        </Link>
      </section>

      {/* 05: Signature Component: Hospitality Standards */}
      <OasisHospitalityStandards locale={locale} />

      {/* 06: Occupancy & Category Comparison */}
      <section data-sector-specific="occupancy-comparison" className="bg-[#E7DCC9] py-16">
        <div className={wrap + ' grid lg:grid-cols-[.7fr_1fr] gap-9'}>
          <div>
            <p className={label}>02 / FIND YOUR FIT</p>
            <h2 className={heading}>{ar ? 'قارن قبل أن تختار' : 'Compare before you choose'}</h2>
            <p className="mt-5 leading-8 text-[#334155]">
              {ar
                ? 'راجع توزيع النوم وعدد الضيوف ونطاق التجهيزات؛ التوافر الفعلي يتطلب تأكيد الفندق.'
                : 'Review sleeping arrangements, occupancy and amenity preferences. Actual inventory requires operator confirmation.'}
            </p>
            <Link className={cta + ' mt-7'} href={oasisPath(locale, 'compare')}>
              {ar ? 'قارن الغرف' : 'Compare rooms'}
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="bg-[#F5F0E6] border border-[#D9CDBB] p-6 sm:p-8">
            {d.services.slice(0, 4).map((s) => (
              <div
                key={s.slug}
                className="py-5 border-b border-[#D9CDBB] flex gap-3 justify-between items-center"
              >
                <div>
                  <h3 className="font-bold text-[#282A25]">{s.title[locale]}</h3>
                  <p className="mt-2 text-sm text-[#334155]">{s.checkpoints[locale][0]}</p>
                </div>
                <span className="font-mono text-sm font-bold text-[#46543C] shrink-0">
                  {s.maxGuests} {ar ? 'ضيوف' : 'guests'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 07: Signature Component: Visual Photographic Archive & Provenance */}
      <OasisVisualAtelier locale={locale} />

      {/* 08: The Table (Dining) */}
      <section
        data-sector-specific="dining-table"
        className={wrap + ' py-16 grid lg:grid-cols-[1fr_1fr] gap-8 items-center'}
      >
        <figure className="border border-[#D9CDBB] bg-white">
          <img
            src={d.media[1].url}
            alt={d.media[1].alt[locale]}
            className="w-full h-[280px] sm:h-[380px] object-cover"
            loading="lazy"
          />
          <figcaption className="bg-[#282A25] text-white px-4 py-3 text-xs leading-6">
            <a className="underline" href={d.media[1].source}>
              {d.media[1].credit}
            </a>{' '}
            ·{' '}
            <a className="underline" href={d.media[1].licenseUrl}>
              {d.media[1].license}
            </a>{' '}
            · {ar ? 'مائدة إفطار موسمية، صورة مستقلة' : 'Seasonal breakfast table, independent photograph'}
          </figcaption>
        </figure>
        <div>
          <p className={label}>03 / THE TABLE</p>
          <h2 className={heading}>{ar ? 'تفاصيل الضيافة تبدأ من المائدة' : 'Hospitality begins at the table'}</h2>
          <p className="mt-5 leading-8 text-[#334155]">
            {ar
              ? 'اسأل عن مواعيد الوجبات والخيارات الغذائية والأسعار لدى الفندق الحقيقي. نعتمد على خيرات مزارع الواحة المحلية.'
              : 'Ask the actual property about meal schedules, dietary choices and rates. We celebrate local grove harvests and artisan bakers.'}
          </p>
          <Link href={oasisPath(locale, 'dining')} className={cta + ' mt-7'}>
            {ar ? 'استكشف المائدة' : 'Explore dining'}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* 09: Slow Days Experience */}
      <section data-sector-specific="local-experience" className="bg-[#282A25] text-[#F5F0E6] py-16">
        <div className={wrap}>
          <p className="text-xs font-bold tracking-widest text-[#CBA676]">04 / SLOW DAYS</p>
          <h2 className="mt-4 font-serif text-4xl sm:text-6xl leading-tight text-white">
            {ar ? 'أيام تصنعها التفاصيل' : 'Days made of little things'}
          </h2>
          <figure className="mt-8 border border-[#796E5F]">
            <img
              src={d.media[2].url}
              alt={d.media[2].alt[locale]}
              className="w-full h-[280px] sm:h-[380px] object-cover"
              loading="lazy"
            />
            <figcaption className="bg-[#282A25] text-white px-4 py-3 text-xs leading-6">
              <a className="underline" href={d.media[2].source}>
                {d.media[2].credit}
              </a>{' '}
              ·{' '}
              <a className="underline" href={d.media[2].licenseUrl}>
                {d.media[2].license}
              </a>{' '}
              · {ar ? 'فناء أندلسي هادئ — صورة مستقلة، اقتصاص' : 'Tranquil cloistered courtyard — independent image'}
            </figcaption>
          </figure>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              {
                Icon: Leaf,
                a: 'وقت للهدوء',
                e: 'Time for stillness',
                ad: 'مساحات للراحة والقراءة.',
                ed: 'Space for rest and reading.'
              },
              {
                Icon: MapPin,
                a: 'اكتشاف المكان',
                e: 'Local discovery',
                ad: 'خطط لزيارة محلية بعد التحقق من التفاصيل.',
                ed: 'Plan a local visit after verifying details.'
              },
              {
                Icon: Sun,
                a: 'بداية هادئة',
                e: 'Slow mornings',
                ad: 'اترك وقتاً مرناً في جدول الرحلة.',
                ed: 'Leave room in your travel schedule.'
              }
            ].map(({ Icon, a, e, ad, ed }) => (
              <article className="border border-[#796E5F] p-7 bg-[#363832]" key={e}>
                <Icon size={29} className="text-[#CBA676]" />
                <h3 className="font-serif text-2xl mt-5 text-white">{ar ? a : e}</h3>
                <p className="mt-4 text-sm leading-8 text-[#E7DCC9]">{ar ? ad : ed}</p>
              </article>
            ))}
          </div>
          <Link
            href={oasisPath(locale, 'experiences')}
            className="mt-8 inline-flex bg-[#F5F0E6] text-[#282A25] hover:bg-[#CBA676] transition-colors px-6 py-4 font-bold text-sm gap-3"
          >
            {ar ? 'دليل التجارب' : 'Experience guide'}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* 10: Arrival Guide */}
      <section data-sector-specific="arrival-guide" className={wrap + ' py-16 grid lg:grid-cols-2 gap-9'}>
        <div>
          <p className={label}>05 / ARRIVE WELL</p>
          <h2 className={heading}>{ar ? 'وصول أسهل، إقامة أهدأ' : 'A smoother arrival'}</h2>
          <p className="mt-5 leading-8 text-[#334155]">
            {ar
              ? 'تحقق من عنوان الفندق الحقيقي وأوقات الوصول والمغادرة قبل السفر.'
              : 'Confirm the actual property address and arrival/departure times before travelling.'}
          </p>
          <Link href={oasisPath(locale, 'arrival')} className={cta + ' mt-6'}>
            {ar ? 'دليل الوصول' : 'Arrival checklist'}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="bg-white p-7 border border-[#D9CDBB] space-y-5">
          {(ar
            ? ['تأكيد توقيت الوصول والمغادرة', 'مراجعة الأمتعة والنقل', 'التأكد من سهولة الوصول', 'مراجعة سياسة الإلغاء والتكلفة']
            : ['Confirm arrival and departure times', 'Review luggage and transport', 'Verify access needs', 'Review cancellation and final charges']
          ).map((x) => (
            <p className="flex gap-3 font-bold text-sm leading-8 text-[#282A25]" key={x}>
              <CheckCircle2 className="shrink-0 text-[#46543C]" size={21} />
              {x}
            </p>
          ))}
        </div>
      </section>

      {/* 11: Policy Boundary */}
      <section data-sector-specific="stay-policy-boundary" className="bg-[#E7DCC9] py-16">
        <div className={wrap + ' flex flex-col lg:flex-row gap-7 items-start lg:items-center justify-between'}>
          <div>
            <p className={label}>06 / CLEAR EXPECTATIONS</p>
            <h2 className={heading}>{ar ? 'تفضيلات وليست حجزاً مؤكداً' : 'Preferences, not a confirmed reservation'}</h2>
            <p className="mt-5 max-w-2xl leading-8 text-[#334155]">
              {ar
                ? 'لا توجد أسعار أو توافر لحظي أو مدفوعات. راجع السياسات مع الفندق الفعلي.'
                : 'No live rates, inventory or payments. Confirm policies with an actual operator.'}
            </p>
          </div>
          <Link href={oasisPath(locale, 'policies')} className={cta + ' shrink-0'}>
            {ar ? 'اقرأ السياسات' : 'Read policies'}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* 12: Journal Field Notes */}
      <section data-sector-specific="travel-journal" className={wrap + ' py-16'}>
        <p className={label}>07 / THE JOURNAL</p>
        <h2 className={heading}>{ar ? 'دفتر الإقامة' : 'Notes on staying well'}</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-5">
          {d.articles.map((a) => (
            <Link
              key={a.slug}
              href={oasisPath(locale, 'journal/' + a.slug)}
              className="bg-white border border-[#D9CDBB] p-7 hover:border-[#46543C] transition-colors"
            >
              <h3 className="font-serif text-3xl text-[#282A25]">{a.title[locale]}</h3>
              <p className="mt-5 text-sm leading-8 text-[#334155]">{a.summary[locale]}</p>
              <ArrowUpRight className="mt-5 text-[#46543C]" size={20} />
            </Link>
          ))}
        </div>
      </section>

      {/* 13: FAQ */}
      <section data-sector-specific="stay-faq" className="bg-[#E7DCC9] py-16">
        <div className={wrap + ' grid lg:grid-cols-[.6fr_1fr] gap-8'}>
          <div>
            <p className={label}>08 / QUESTIONS</p>
            <h2 className={heading}>{ar ? 'قبل إقامتك' : 'Before you stay'}</h2>
          </div>
          <div>
            {d.faq.map((f) => (
              <details className="border-b border-[#B8A68C] py-5" key={f.question.en}>
                <summary className="cursor-pointer font-bold leading-7 text-[#282A25]">
                  {f.question[locale]}
                </summary>
                <p className="mt-4 text-sm leading-8 text-[#334155]">{f.answer[locale]}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 14: Final CTA */}
      <section data-sector-specific="stay-request-cta" className={wrap + ' py-16'}>
        <div className="bg-[#46543C] text-white p-8 sm:p-12 flex flex-col lg:flex-row gap-7 lg:items-center justify-between">
          <div>
            <h2 className="font-serif text-4xl sm:text-5xl text-white">
              {ar ? 'ابدأ بتخيل إقامتك' : 'Imagine your next stay'}
            </h2>
            <p className="mt-4 text-sm leading-8 text-[#E7DCC9]">
              {ar
                ? 'احفظ التواريخ وعدد الضيوف والفئة المفضلة للمراجعة.'
                : 'Save your dates, party and room preference for review.'}
            </p>
          </div>
          <Link
            href={oasisPath(locale, 'stay')}
            className="shrink-0 inline-flex gap-3 items-center bg-[#F5F0E6] text-[#282A25] hover:bg-[#CBA676] transition-colors px-6 py-4 font-bold text-sm"
          >
            {ar ? 'طلب إقامة' : 'Request a stay'}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </div>
      <PublishedNativeHome sector="boutique-hotel" locale={locale === "ar" ? "ar" : "en"} />
    </>);
}
