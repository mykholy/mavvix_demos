import { PublishedNativeHome } from '@/components/cms/PublishedNativeHome';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import {
  LEDGERPOINT,
  LEDGER_HERO,
  LEDGER_HERO_SOURCE,
  ledgerPath,
  ledgerText
} from '@/lib/verticals/accounting/data';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ChartNoAxesCombined,
  ShieldCheck,
  BookOpen,
  Layers,
  RefreshCcw,
  ReceiptText,
  Globe2
} from 'lucide-react';
import { LedgerScopeCalibrator } from './LedgerScopeCalibrator';
import { LedgerGovernanceStandards } from './LedgerGovernanceStandards';
import { LedgerVisualAtelier } from './LedgerVisualAtelier';

export default async function LedgerHome({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'ar' && locale !== 'en') notFound();
  const ar = locale === 'ar';
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const services = LEDGERPOINT.services;

  return (<><div>
      {/* 01 - data-led editorial art direction */}
      <section
        data-sector-specific="finance-editorial-hero"
        className="relative overflow-hidden bg-[#1C3343] text-white"
      >
        <div
          className="absolute -end-40 -top-32 h-[420px] w-[420px] rounded-full border-[65px] border-[#50C2C3]/10"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[1.07fr_.93fr] gap-14 items-center relative">
          <div>
            <p className="text-[#8FEBE5] text-xs tracking-[.18em] font-bold uppercase flex items-center gap-3">
              <span className="w-10 h-px bg-[#50C2C3]" /> ACCOUNTING, WITHOUT THE FOG
            </p>
            <h1 className="ledger-display font-black text-[clamp(3.25rem,6.7vw,7rem)] leading-[1.04] tracking-tight mt-7">
              {ar ? (
                <>
                  أرقام أوضح. <span className="text-[#65D4D2]">قرارات أهدى.</span>
                </>
              ) : (
                <>
                  Clarity changes <span className="text-[#65D4D2]">everything.</span>
                </>
              )}
            </h1>
            <p className="text-[#D5E4E7] text-base sm:text-lg leading-9 max-w-2xl mt-7">
              {ar
                ? 'من تسجيل المعاملات للتسويات والتقارير، كل خدمة لها نطاق يمكن فهمه. جرّب تحديد احتياج نشاطك دون رفع أي مستندات مالية أو ادعاء أن الموقع مكتب محاسبة يعمل فعلًا.'
                : 'Explore clear, independently authored accounting service scopes, meaningful reporting journeys and a privacy-minimal project brief. No real firm engagement or confidential records are involved.'}
            </p>
            <div className="flex flex-wrap gap-3 mt-9">
              <Link
                href={ledgerPath(locale, 'quote')}
                className="px-8 py-4 bg-[#6FD9D6] text-[#142B37] text-sm font-black inline-flex gap-3 items-center"
              >
                {ar ? 'جهّز نطاق العمل' : 'Scope an enquiry'}
                <Arrow size={18} />
              </Link>
              <Link
                href={ledgerPath(locale, 'services')}
                className="px-8 py-4 border border-[#A2C6C8] font-bold text-sm"
              >
                {ar ? 'الخدمات المحاسبية' : 'Explore services'}
              </Link>
            </div>
            <div className="mt-11 flex gap-4 text-sm items-center text-[#B9D0D6]">
              <ShieldCheck size={20} className="text-[#6FD9D6]" />
              <span>
                {ar
                  ? 'لا كشوف بنوك أو أرقام ضريبية في النموذج'
                  : 'No bank statements or taxpayer identifiers collected'}
              </span>
            </div>
          </div>
          <div className="relative min-h-[430px] sm:min-h-[590px]">
            <div className="absolute inset-[0_10%_9%_0] bg-[#E6E6DE] overflow-hidden">
              <img
                src={LEDGER_HERO}
                className="w-full h-full object-cover"
                loading="eager"
                alt={
                  ar
                    ? 'صورة تحريرية حقيقية لمكتب عليه لابتوب وآلة حاسبة، لا تتبع عملاء LedgerPoint'
                    : 'CC0 editorial photo of a real desk with laptop and calculator, unrelated to LedgerPoint clients'
                }
              />
            </div>
            <div className="absolute end-0 bottom-0 bg-[#F3F0E9] text-[#1C3343] p-6 sm:p-8 w-48 sm:w-60 shadow-2xl">
              <p className="text-xs uppercase tracking-widest text-[#2F6C70] font-bold">
                THE MONTH-END LOOP
              </p>
              <div className="grid grid-cols-2 gap-4 mt-5">
                {[
                  ['01', ar ? 'سجّل' : 'Record'],
                  ['02', ar ? 'طابق' : 'Reconcile'],
                  ['03', ar ? 'راجع' : 'Review'],
                  ['04', ar ? 'اعتمد' : 'Approve']
                ].map(([n, t]) => (
                  <div key={n}>
                    <span className="font-mono text-[#24858A] text-2xl font-black">{n}</span>
                    <p className="text-xs font-bold mt-2">{t}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 - operational data problem */}
      <section data-sector-specific="transaction-to-insight" className="bg-[#F0EEE8] py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[.8fr_1.15fr] gap-14">
          <div>
            <p className="text-[#176C72] uppercase font-black tracking-widest text-xs">
              THE INFORMATION PIPELINE
            </p>
            <h2 className="ledger-display text-4xl sm:text-6xl font-bold mt-6">
              {ar ? 'من فاتورة عادية... لمعلومة مفيدة' : 'From a source document to a better decision'}
            </h2>
            <p className="text-sm leading-9 text-[#455F6C] mt-6">
              {ar
                ? 'تبدأ الثقة في التقرير من معرفة مصدر كل رقم ومن راجع الأخطاء. واجهة جميلة وحدها لا تحوّل بيانات ناقصة إلى أرقام صحيحة.'
                : 'A credible report needs traceable source records, reconciled balances and documented review, not merely attractive charts.'}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              [
                ReceiptText,
                ar ? 'المستند المصدر' : 'Source record',
                ar
                  ? 'تصنيف واضح، تاريخ ومسؤول عن الاعتماد.'
                  : 'Clear classification, cut-off and approval.'
              ],
              [
                Layers,
                ar ? 'دليل الحسابات' : 'Account structure',
                ar ? 'تعريف موحد للفئات والحركات.' : 'Consistent classification and controls.'
              ],
              [
                RefreshCcw,
                ar ? 'التسويات' : 'Reconciliation',
                ar ? 'تفسير الفروقات قبل الإقفال.' : 'Resolve exceptions before closing.'
              ],
              [
                ChartNoAxesCombined,
                ar ? 'التقرير' : 'Reporting',
                ar ? 'أرقام وتعريفات يمكن مراجعتها.' : 'Figures with transparent definitions.'
              ]
            ].map(([Icon, t, d], i) => (
              <div key={i} className="bg-white border border-[#D1DCDB] p-7 min-h-48">
                <Icon size={28} className="text-[#15858C]" />
                <h3 className="font-bold text-lg mt-7">{t as string}</h3>
                <p className="text-sm mt-4 leading-8 text-[#455F6C]">{d as string}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 - service-specific taxonomy */}
      <section data-sector-specific="accounting-services-matrix" className="bg-white py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5 mb-10">
            <div>
              <p className="text-xs tracking-[.2em] uppercase font-black text-[#176C72]">
                THE SERVICE LEDGER
              </p>
              <h2 className="ledger-display text-4xl sm:text-6xl mt-5">
                {ar ? 'ثمانية مسارات، ومفيش خدمة مبهمة' : 'Eight distinct accounting scopes'}
              </h2>
            </div>
            <Link
              href={ledgerPath(locale, 'services')}
              className="inline-flex gap-2 text-sm font-bold items-center underline underline-offset-8"
            >
              {ar ? 'الدليل الكامل' : 'All service dossiers'}
              <Arrow size={17} />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 border-t border-[#CBD9D9]">
            {services.map((s, i) => (
              <Link
                key={s.slug}
                href={ledgerPath(locale, 'services/' + s.slug)}
                className="group border-b border-[#CBD9D9] p-6 sm:p-8 flex gap-6 min-h-[175px] hover:bg-[#ECF8F7] transition-colors"
              >
                <span className="font-mono text-[#126A72] text-sm">0{i + 1}</span>
                <div className="flex-1">
                  <h3 className="ledger-display font-bold text-2xl">{ledgerText(s.title, locale)}</h3>
                  <p className="text-[#455F6C] text-sm leading-8 mt-4">
                    {ledgerText(s.summary, locale)}
                  </p>
                </div>
                <ArrowUpRight size={20} className="shrink-0 text-[#15858C]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 04 - signature interactive scope calibrator */}
      <LedgerScopeCalibrator locale={locale} />

      {/* 05 - reconciliation story */}
      <section
        data-sector-specific="reconciliation-exceptions"
        className="bg-[#E0EDEB] py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_.9fr] gap-12 items-center">
          <div>
            <p className="font-black text-xs tracking-widest text-[#176C72] uppercase">
              RECONCILIATION MATTERS
            </p>
            <h2 className="ledger-display text-4xl sm:text-6xl mt-5">
              {ar ? 'الفرق في الرقم محتاج تفسير، مش إخفاء' : 'Exceptions deserve answers'}
            </h2>
            <p className="text-[#455F6C] mt-6 leading-9">
              {ar
                ? 'سجل المبيعات والحسابات البنكية ممكن يختلفا بسبب التوقيت أو رسوم أو عمليات ناقصة أو تسجيل مزدوج. الحل يبدأ بمراجعة مؤرخة وموثّقة، وليس زرًا سحريًا يساوي الأرقام.'
                : 'Discrepancies may arise from timing, charges, missing entries or duplicate postings. Responsible close processes preserve exceptions, supporting evidence and reviewer approval rather than automatically forcing totals to match.'}
            </p>
            <Link
              href={ledgerPath(locale, 'services/bank-reconciliation')}
              className="inline-flex items-center gap-2 font-bold text-sm underline underline-offset-8 mt-7"
            >
              {ar ? 'كيف تُفهم التسوية البنكية؟' : 'Understand the reconciliation process'}
              <Arrow size={17} />
            </Link>
          </div>
          <div className="bg-[#1C3343] text-[#F3FAF9] p-7 sm:p-11">
            <p className="text-[#92E3E1] text-xs uppercase tracking-widest font-bold">
              EXCEPTION HANDLING / PROCESS
            </p>
            {[
              [ar ? 'الدفتر' : 'Ledger', ar ? 'حركات مسجّلة' : 'Posted entries'],
              [ar ? 'المصدر' : 'Statement', ar ? 'مرجع مستقل' : 'Independent evidence'],
              [ar ? 'الفروقات' : 'Exceptions', ar ? 'بنود تحت التحقق' : 'Items to investigate'],
              [ar ? 'الاعتماد' : 'Sign-off', ar ? 'نتيجة قابلة للمراجعة' : 'Reviewable outcome']
            ].map(([title, desc], i) => (
              <div key={i} className="flex gap-5 border-b border-[#47616C] py-6">
                <span className="font-mono text-[#92E3E1]">0{i + 1}</span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="text-[#C7DADB] mt-2 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06 - reports domain */}
      <section data-sector-specific="management-reporting" className="bg-[#F9F8F4] py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[.7fr_1fr] gap-12 items-center">
            <div>
              <p className="text-[#176C72] text-xs tracking-widest font-black">
                MANAGEMENT VIEW / DEFINITION FIRST
              </p>
              <h2 className="ledger-display text-4xl sm:text-6xl mt-5">
                {ar ? 'التقرير الجيد بيجاوب على سؤال واضح' : 'A dashboard should explain, not impress'}
              </h2>
              <p className="text-[#455F6C] leading-9 mt-6">
                {ar
                  ? 'الفاتورة غير المحصلة لا تساوي دائمًا دخلًا نقديًا، وتوقيت الاعتراف بالعناصر يحتاج قواعد مهنية فعلية. هنا نشرح نوع القرارات بدل عرض نتائج وهمية لعملاء غير موجودين.'
                  : 'Receivables, cash movements, expense categories and timing concepts need definitions. We demonstrate report anatomy with clearly illustrative figures—never fabricated customer results.'}
              </p>
              <Link
                href={ledgerPath(locale, 'reporting')}
                className="inline-flex gap-2 items-center mt-8 text-sm font-bold underline underline-offset-8"
              >
                {ar ? 'استكشف بنية التقرير' : 'Understand reporting structure'}
                <Arrow size={17} />
              </Link>
            </div>
            <div className="bg-white border border-[#D5DEDA] p-7 sm:p-10">
              <p className="text-[#176C72] font-black text-xs uppercase tracking-widest">
                SAMPLE REPORT STRUCTURE — NO BUSINESS RESULTS
              </p>
              <div className="mt-9 grid grid-cols-3 gap-3">
                {[
                  [ar ? 'المبيعات' : 'Sales'],
                  [ar ? 'التكاليف' : 'Costs'],
                  [ar ? 'المستحقات' : 'Receivables']
                ].map(([t], i) => (
                  <div key={i} className="bg-[#EAF3F0] p-4">
                    <span className="block text-xs text-[#455F6C]">{t}</span>
                    <span className="font-mono block mt-5 text-lg font-black text-[#1C3343]">—</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 items-end h-40 border-b-2 border-[#CBD9D9] mt-9">
                {[42, 57, 39, 68, 55, 78, 62, 88].map((height, i) => (
                  <div
                    key={i}
                    className="bg-[#50C2C3] flex-1"
                    style={{ height: height + '%' }}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs text-[#455F6C] mt-4">
                {ar
                  ? 'الشكل تجريدي توضيحي فقط، ولا يمثّل بيانات شركة.'
                  : 'Abstract illustration only; not an accounting statement or actual company data.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 07 - cross jurisdiction without tax advice */}
      <section
        data-sector-specific="egypt-saudi-compliance"
        className="py-20 sm:py-28 bg-[#1C3343] text-white"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[.7fr_1fr] gap-11">
            <div>
              <p className="text-[#86E3E3] text-xs font-bold tracking-widest">
                COUNTRY-SPECIFIC ACCOUNTING
              </p>
              <h2 className="ledger-display text-4xl sm:text-6xl mt-5">
                {ar ? 'الدولة تغير نطاق الالتزام' : 'Context matters across borders'}
              </h2>
            </div>
            <p className="leading-9 text-[#CCDDDF]">
              {ar
                ? 'مصر والسعودية عندهم متطلبات محاسبية وضريبية مختلفة. الخدمة الحقيقية تحتاج فحص نشاط العميل وقواعد التسجيل وأنواع الإقرارات ومهني معتمد. بدون افتراض نسب أو مواعيد موحدة.'
                : 'Egyptian and Saudi reporting and tax frameworks differ. A real licensed practitioner should verify the entity, registration, reporting obligations and current rules—never apply one generic rate or filing date to every client.'}
            </p>
          </div>
          <div className="mt-11 grid md:grid-cols-3 gap-4">
            {[
              [
                ar ? 'مصر' : 'Egypt',
                ar
                  ? 'تصنيف النشاط والسجلات والفواتير قبل المراجعة المحلية.'
                  : 'Industry, ledgers and invoicing first, then jurisdiction review.'
              ],
              [
                ar ? 'السعودية' : 'Saudi Arabia',
                ar
                  ? 'تمييز الزكاة والضريبة والفوترة حسب الكيان والقواعد السارية.'
                  : 'Zakat, taxes and e-invoicing depend on the actual legal entity.'
              ],
              [
                ar ? 'نشاط دولي' : 'Cross-border',
                ar
                  ? 'تعدد الولايات يعني مراجعات منفصلة ومشاركة آمنة للمستندات.'
                  : 'Multiple jurisdictions require qualified local interpretation.'
              ]
            ].map(([title, desc], i) => (
              <div key={i} className="p-8 border border-[#527680]">
                <Globe2 size={30} className="text-[#7DE0DC]" />
                <h3 className="mt-8 font-bold text-xl">{title}</h3>
                <p className="mt-5 text-[#CCDDDF] leading-8 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 08 - signature financial governance standards */}
      <LedgerGovernanceStandards locale={locale} />

      {/* 09 - transparent scope pricing */}
      <section data-sector-specific="scoped-proposal" className="py-20 sm:py-28 bg-[#E6F2EF]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[.65fr_1fr] gap-12 items-start">
          <div>
            <p className="text-xs uppercase text-[#176C72] tracking-widest font-black">
              SCOPE BEFORE FEE
            </p>
            <h2 className="ledger-display mt-5 text-4xl sm:text-6xl">
              {ar ? 'قبل عرض السعر... حدّد الشغل' : 'Fees begin with the scope'}
            </h2>
            <p className="leading-9 text-[#455F6C] mt-6">
              {ar
                ? 'نحتاج تعرف حجم المستندات وطبيعة النشاط ودورية الخدمة والنظام الحالي، مش رصيد الحساب أو مرتب الموظف.'
                : 'A responsible quote asks for volume bands, current software, cadence and the nature of the work—not confidential balances or salaries.'}
            </p>
          </div>
          <div className="space-y-4">
            {[
              [
                ar ? 'النطاق' : 'Work type',
                ar
                  ? 'مسك دفاتر أو تسويات أو تقارير أو استشارة التزام.'
                  : 'Bookkeeping, reconciliations, reporting or compliance orientation.'
              ],
              [
                ar ? 'الحجم' : 'Monthly volume',
                ar
                  ? 'فئات عدد فواتير تقريبية، دون أي إجمالي مبيعات.'
                  : 'Invoice-count bands, never private revenue figures.'
              ],
              [
                ar ? 'الإيقاع' : 'Cadence',
                ar
                  ? 'خدمة مرة واحدة أو شهرية أو دورية متفق عليها.'
                  : 'One-off, monthly or periodic engagement preference.'
              ],
              [
                ar ? 'النتيجة' : 'Deliverables',
                ar
                  ? 'تقارير ونطاق ومراجعات يحددها المشغّل في عرض فعلي.'
                  : 'Actual reports and approvals require an operator-authored proposal.'
              ]
            ].map(([title, desc], i) => (
              <div
                key={i}
                className="bg-white border border-[#D0E1DF] px-7 py-6 grid md:grid-cols-[75px_.5fr_1fr] gap-4 items-start"
              >
                <span className="font-mono text-2xl text-[#15858C] font-black">0{i + 1}</span>
                <h3 className="font-bold text-lg">{title}</h3>
                <p className="text-[#455F6C] leading-8 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10 - signature visual atelier with 6 assets */}
      <LedgerVisualAtelier locale={locale} />

      {/* 11 - real image, honest credit */}
      <section
        data-sector-specific="editorial-workspace-photo"
        className="bg-[#F4F2EC] grid lg:grid-cols-2"
      >
        <div className="min-h-[360px] lg:min-h-[530px] relative bg-[#BDC7BE] overflow-hidden">
          <img
            src={LEDGER_HERO}
            loading="lazy"
            className="w-full h-full object-cover absolute inset-0"
            alt={
              ar
                ? 'صورة مرخصة لسطح مكتب حقيقي عليه لابتوب وآلة حاسبة، لا تتبع عميلًا لـLedgerPoint'
                : 'CC0 editorial photograph of a real desk, laptop and calculator, unrelated to LedgerPoint clients'
            }
          />
          <span className="absolute bottom-5 start-5 bg-[#142B37]/90 text-white text-xs px-3 py-2">
            Oliver Thomas Klein · CC0 · Wikimedia Commons
          </span>
        </div>
        <div className="px-7 sm:px-14 lg:px-20 py-16 flex flex-col justify-center">
          <p className="text-[#176C72] text-xs uppercase tracking-widest font-bold">
            REAL EDITORIAL SOURCE
          </p>
          <h2 className="ledger-display text-4xl sm:text-6xl mt-5">
            {ar ? 'صورة حقيقية. وبدون نتائج مالية متخيلة.' : 'Actual photography. No fabricated client outcomes.'}
          </h2>
          <p className="mt-7 leading-9 text-[#455F6C]">
            {ar
              ? 'الصورة تحريرية مرخصة للمكتب والأجهزة، وليست مقر LedgerPoint أو كشف حساب عميل. في التنفيذ التجاري تُستبدل بصور المكان والفريق المعتمدة من صاحب الشركة.'
              : 'This licensed office photograph is an illustrative scene, not a LedgerPoint office, client ledger or delivered accounting project. A real firm would supply its own approved brand and staff imagery.'}
          </p>
          <a
            href={LEDGER_HERO_SOURCE}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 underline underline-offset-8 text-sm font-bold inline-flex gap-2"
          >
            {ar ? 'مصدر الصورة والترخيص' : 'Photo provenance & CC0 license'}
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>

      {/* 12 - original articles */}
      <section
        data-sector-specific="accounting-learning-journal"
        className="bg-[#F0EEE8] py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex justify-between items-end gap-5 flex-wrap mb-12">
            <div>
              <p className="text-[#176C72] tracking-widest text-xs font-bold">
                PRACTICAL FIELD NOTES
              </p>
              <h2 className="ledger-display text-4xl sm:text-6xl mt-5">
                {ar ? 'تفاصيل تفهم منها الفرق' : 'Knowledge that helps scope work'}
              </h2>
            </div>
            <Link
              href={ledgerPath(locale, 'resources')}
              className="text-sm font-bold underline underline-offset-8"
            >
              {ar ? 'كل المقالات' : 'All resources'}
            </Link>
          </div>
          <div className="grid lg:grid-cols-3 gap-4">
            {LEDGERPOINT.articles.map((a, i) => (
              <Link
                key={a.slug}
                href={ledgerPath(locale, 'resources/' + a.slug)}
                className="border border-[#D1DCDB] bg-white p-8 sm:p-9 min-h-[325px] flex flex-col hover:shadow-lg"
              >
                <BookOpen size={30} className="text-[#176C72]" />
                <p className="font-mono text-xs mt-7 text-[#176C72]">KNOWLEDGE / 0{i + 1}</p>
                <h3 className="ledger-display text-2xl sm:text-3xl mt-4">
                  {ledgerText(a.title, locale)}
                </h3>
                <p className="mt-4 text-sm leading-8 text-[#455F6C]">
                  {ledgerText(a.summary, locale)}
                </p>
                <span className="mt-auto pt-7 inline-flex gap-2 items-center font-bold text-sm">
                  {ar ? 'اقرأ الدليل' : 'Read article'}
                  <Arrow size={17} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 13 - FAQs */}
      <section data-sector-specific="accounting-buyer-faq" className="bg-white py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[.66fr_1fr] gap-12">
          <div>
            <p className="text-[#176C72] tracking-widest text-xs font-bold">
              THE QUESTIONS BEFORE THE QUOTE
            </p>
            <h2 className="ledger-display text-4xl sm:text-6xl mt-6">
              {ar ? 'أسئلة لازم إجابتها واضحة' : 'Trust starts with honest answers'}
            </h2>
          </div>
          <div className="space-y-4">
            {LEDGERPOINT.faq.map((f, i) => (
              <details key={i} className="bg-[#F5F4EF] border border-[#D7E0DE] p-6">
                <summary className="font-bold text-base cursor-pointer">
                  {ledgerText(f.q, locale)}
                </summary>
                <p className="leading-8 text-[#455F6C] text-sm mt-5">{ledgerText(f.a, locale)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 14 - Mavvix sales */}
      <section
        data-sector-specific="mavvix-accounting-conversion"
        className="bg-[#1C3343] text-white py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_auto] items-center gap-12">
          <div>
            <p className="font-bold uppercase tracking-widest text-[#7DE0DC] text-xs">
              MAVVIX / PROFESSIONAL SERVICE WEBSITES
            </p>
            <h2 className="ledger-display text-4xl sm:text-6xl mt-5 max-w-4xl">
              {ar
                ? 'مكتب المحاسبة بتاعك يستاهل واجهة واضحة'
                : 'Your real accounting firm, presented with care'}
            </h2>
            <p className="mt-6 leading-9 text-[#CCDDDF] max-w-2xl">
              {ar
                ? 'مافكس تقدر تطور موقعًا بالخدمات والفريق الحقيقي ونظام استقبال استفسارات وربط برامج محاسبية حسب مشروعك.'
                : 'Mavvix can develop a website with your verified accounting services, licensed professionals and inquiry/CRM workflow, tailored to your actual practice.'}
            </p>
          </div>
          <a
            href={ar ? 'https://mavvix.com/ar/contact' : 'https://mavvix.com/en/contact'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex gap-3 items-center px-8 py-5 bg-[#79DEDA] text-[#142B37] text-sm font-black"
          >
            {ar ? 'اطلب موقع لمكتبك' : 'Request a project proposal'}
            <ArrowUpRight size={19} />
          </a>
        </div>
      </section>
    </div>
      <PublishedNativeHome sector="accounting" locale={locale === "ar" ? "ar" : "en"} />
    </>);
}
