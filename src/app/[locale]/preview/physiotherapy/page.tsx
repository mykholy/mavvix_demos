import { PublishedNativeHome } from '@/components/cms/PublishedNativeHome';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import { MOTION, MOTION_PHOTO, MOTION_PHOTO_SOURCE, motionPath, motionText } from '@/lib/verticals/physiotherapy/data';
import { ArrowUpRight, ArrowLeft, ArrowRight, Activity, Target, HeartPulse, BookOpen, ShieldCheck, MoveUpRight, ClipboardCheck, Footprints, Move, Orbit, Feather, CheckCircle2, LockKeyhole, CalendarCheck, ScanSearch, ArrowDown, Info } from 'lucide-react';
import { MotionBiomechanicalCalibrator } from './MotionBiomechanicalCalibrator';
import { MotionClinicalGovernance } from './MotionClinicalGovernance';
import { MotionVisualAtelier } from './MotionVisualAtelier';

export default async function MotionLabHome(props: { params: Promise<{ locale: Locale }> }) {
  const params = await props.params;
  const { locale } = params;

  const ar = locale === 'ar', Arrow = ar ? ArrowLeft : ArrowRight;
  const special = [MOTION.services[0], MOTION.services[2], MOTION.services[6], MOTION.services[7]];
  const steps = [
    [ar ? 'ابدأ بالهدف' : 'Start with a functional goal', ar ? 'وضوح ما تريد مناقشته أهم من تشخيص نفسك في فورم عام.' : 'An administrative goal preference is not a diagnosis.'],
    [ar ? 'اختار التخصص' : 'Choose the relevant expertise', ar ? 'نوع الحركة والنشاط يساعد على تحديد الجهة المناسبة للتقييم الحقيقي.' : 'The actual clinic decides which clinician and assessment fit.'],
    [ar ? 'تقييم مع متخصص' : 'Actual qualified assessment', ar ? 'الفريق المرخص يحدد ما إذا كانت هناك حاجة لإحالة أو فحوص.' : 'A qualified provider decides examinations, referral and precautions.'],
    [ar ? 'خطة ومراجعة معتمدة' : 'Clinician-led follow-up', ar ? 'توقيت الجلسات والتعليمات يتحدد بعد تقييم، مش من الموقع.' : 'Plans, timing and instructions follow a real assessment.']
  ];

  return (<><div>
      {/* 01: typographic mobility editorial hero */}
      <section data-sector-specific="movement-hero" className="relative bg-[#E9F4EC] overflow-hidden">
        <div className="absolute top-[-150px] end-[-100px] rounded-full w-[660px] h-[660px] border border-[#B8D6C2]" aria-hidden="true" />
        <div className="absolute top-[-60px] end-[-30px] rounded-full w-[500px] h-[500px] border border-[#B8D6C2]" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 grid lg:grid-cols-[1.05fr_.95fr] gap-12 items-center relative">
          <div className="relative z-10">
            <p className="font-bold uppercase tracking-[.23em] text-xs text-[#287459] flex items-center gap-3">
              <span className="block h-px w-10 bg-[#287459]" />
              MOTION LAB / MOVE WITH METHOD
            </p>
            <h1 className="motion-display text-[clamp(3.1rem,7vw,7.4rem)] leading-[1.02] font-black mt-7 tracking-tight">
              {ar ? <>الخطوة الأولى <span className="text-[#2D826C]">فهم الحركة.</span></> : <>Movement begins with <span className="text-[#2D826C]">understanding.</span></>}
            </h1>
            <p className="text-[#3F6659] max-w-xl mt-8 leading-9 text-base sm:text-lg">
              {ar ? 'موقع يوضح خدمات التأهيل والعلاج الطبيعي بمعرفة منظمة: أهداف وظيفية واضحة، زيارة أولى مفهومة، واستفسار إداري لا يطلب ملفات طبية ولا يوهم بحجز مؤكد.' : 'A thoughtful physiotherapy site that explains functional goals, what happens at an assessment and how an enquiry should work—without inventing clinicians, treatment outcomes or appointments.'}
            </p>
            <div className="mt-9 flex gap-3 flex-wrap">
              <Link href={motionPath(locale, 'appointment')} className="inline-flex gap-3 items-center rounded-full px-8 py-5 bg-[#1D3934] text-white text-sm font-extrabold hover:bg-[#287459] transition-colors">
                {ar ? 'طلب تقييم أولي توضيحي' : 'Explore the first-visit enquiry'}
                <Arrow size={18} />
              </Link>
              <Link href={motionPath(locale, 'services')} className="rounded-full inline-flex items-center text-sm font-bold border border-[#487666] px-7 py-4 text-[#1D3934] hover:bg-[#DCEEDF] transition-colors">
                {ar ? 'تصفح التخصصات' : 'Explore movement areas'}
              </Link>
            </div>
            <div className="flex items-center gap-2 mt-9 text-xs font-bold text-[#365C4F]">
              <ShieldCheck size={19} />
              {ar ? 'الخصوصية والشفافية قبل الحجز' : 'Privacy-first. No medical promises.'}
            </div>
          </div>
          <div className="relative h-[440px] sm:h-[650px] lg:h-[720px] min-w-0">
            <div className="absolute top-2 bottom-6 end-0 start-10 rounded-[55%_55%_4rem_4rem] bg-[#A5D9C1]" />
            <img src={MOTION_PHOTO} alt={ar ? 'صورة تعليمية مرخصة لمجال العلاج الطبيعي، ليست مريضًا أو أخصائيًا تابعًا لمركز Motion Lab' : 'CC BY 4.0 editorial physiotherapy image, not Motion Lab staff or patient'} className="absolute inset-6 w-[calc(100%-1.5rem)] h-[calc(100%-3rem)] object-cover rounded-[48%_48%_2.5rem_2.5rem]" loading="eager" />
            <div className="absolute bottom-5 start-0 w-40 sm:w-48 bg-[#203F38] text-white rounded-3xl p-6 shadow-lg">
              <Activity size={29} className="text-[#A7E2C4]" />
              <p className="text-xs mt-5 font-bold leading-6">
                {ar ? 'تقييم حقيقي عند مشغّل مرخص فقط' : 'Assessment requires a real, qualified provider'}
              </p>
            </div>
            <a href={MOTION_PHOTO_SOURCE} className="absolute bottom-5 end-3 text-[10px] text-white bg-[#15372F]/90 px-3 py-2 rounded-lg" rel="noopener noreferrer" target="_blank">
              Ceibos / CC BY 4.0 / Wikimedia
            </a>
          </div>
        </div>
      </section>

      {/* 02: select functional intention, no diagnostic questions */}
      <section data-sector-specific="functional-intent" className="py-20 bg-[#FCFDF8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-[#287459] text-xs font-black tracking-widest">01 / FUNCTION BEFORE SYMPTOMS</p>
          <div className="grid lg:grid-cols-[.8fr_1fr] gap-10 items-end mt-4">
            <h2 className="motion-display text-4xl sm:text-5xl font-black">{ar ? 'إيه النشاط اللي عاوز تفهمه؟' : 'Talk about what you want to do'}</h2>
            <p className="text-[#46695C] text-sm leading-9">
              {ar ? 'الموقع لا يشخص؛ كل بطاقة مجرد مجال استفسار تعليمي يساعد الزائر يبدأ حديثًا مناسبًا مع الجهة المختصة.' : 'A service enquiry need not become an online diagnosis. Choose a broad functional interest and let the actual clinical team decide the right assessment.'}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-10">
            {[[Footprints, ar ? 'الحركة اليومية' : 'Daily movement', 'daily-movement'], [Activity, ar ? 'العودة للرياضة' : 'Sport return', 'sport-readiness'], [Target, ar ? 'أنشطة العمل' : 'Work function', 'workplace-function'], [BookOpen, ar ? 'فهم برامج الحركة' : 'Movement education', 'general-education']].map(([Icon, label, goal], i) => (
              <Link key={i} href={motionPath(locale, 'appointment') + '?goal=' + goal} className="group bg-[#EAF4EE] rounded-[2rem] p-7 min-h-[235px] flex flex-col border border-[#CEE2D4] hover:bg-[#DCEEDF] transition-colors">
                {typeof Icon !== 'string' && <Icon size={32} className="text-[#287459]" />}
                <h3 className="motion-display text-xl sm:text-2xl font-black mt-auto">{label as string}</h3>
                <span className="flex justify-between items-center border-t border-[#ACCCB8] pt-4 mt-6 font-bold text-xs">
                  {ar ? 'مجال اهتمام' : 'Explore goal'}
                  <ArrowUpRight size={17} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Signature 01: Biomechanical Pathway Calibrator */}
      <section data-sector-specific="biomechanical-calibrator" className="py-20 bg-[#F4FAF5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <MotionBiomechanicalCalibrator locale={locale} />
        </div>
      </section>

      {/* 03: authored clinical scope */}
      <section data-sector-specific="movement-services" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="flex flex-wrap gap-5 items-end justify-between">
          <div>
            <p className="font-black text-xs text-[#287459] tracking-widest">02 / MOTION SERVICE LIBRARY</p>
            <h2 className="motion-display font-black text-4xl sm:text-5xl mt-4">{ar ? 'عشر خدمات بأهداف مختلفة' : 'Ten areas of functional care'}</h2>
          </div>
          <Link href={motionPath(locale, 'services')} className="font-bold text-[#287459] text-sm flex items-center gap-2">
            {ar ? 'شرح كل خدمة' : 'Full service guide'}
            <Arrow size={17} />
          </Link>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-3 mt-11">
          {MOTION.services.map((s, i) => (
            <Link key={s.slug} href={motionPath(locale, 'services/' + s.slug)} className="bg-white border border-[#C9DCD0] p-6 rounded-xl flex flex-col min-h-[265px] hover:border-[#438D71] hover:shadow-lg transition-all">
              <span className="font-mono text-xs text-[#287459]">FUNCTION / {String(i + 1).padStart(2, '0')}</span>
              <h3 className="motion-display text-lg sm:text-xl leading-snug font-extrabold mt-10">{motionText(s.title, locale)}</h3>
              <p className="text-sm leading-7 text-[#46695C] mt-4">{motionText(s.summary, locale)}</p>
              <ArrowUpRight size={19} className="text-[#287459] mt-auto self-end" />
            </Link>
          ))}
        </div>
      </section>

      {/* 04: first visit */}
      <section data-sector-specific="initial-assessment" className="bg-[#1E4037] text-[#F5FCF4] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[.76fr_1fr] gap-14 items-center">
          <div>
            <p className="text-[#B4E9C7] font-mono text-xs tracking-widest">03 / THE FIRST VISIT</p>
            <h2 className="motion-display text-4xl sm:text-5xl mt-6 font-black">{ar ? 'زيارة أولى مبنية على التقييم... مش وعود علاج.' : 'An assessment before a plan.'}</h2>
            <p className="mt-6 leading-9 text-[#DBEFE2]">
              {ar ? 'المختص الحقيقي يراجع الحالة ويحدد مدى ملاءمة الخدمة، ويقرر إذا كانت هناك حاجة لإحالة أو تعليمات إضافية. نموذج الموقع هنا لا يحدد علاجًا ولا يحتاج ملفًا طبيًا.' : 'The real clinician evaluates the person and considers suitability, precautions or referral. This website explains the process, without collecting a medical history or prescribing therapy.'}
            </p>
            <Link href={motionPath(locale, 'first-visit')} className="text-[#B4E9C7] inline-flex items-center gap-2 mt-8 font-bold text-sm">
              {ar ? 'إيه المتوقع في الزيارة؟' : 'Understand the first visit'}
              <Arrow size={17} />
            </Link>
          </div>
          <div className="grid gap-3">
            {steps.map(([heading, body], i) => (
              <div key={i} className="flex gap-5 bg-[#2D5347] border border-[#477765] p-6 rounded-2xl">
                <span className="font-mono font-black text-[#C0F0D1] text-xl">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-extrabold text-lg">{heading}</h3>
                  <p className="text-sm leading-8 text-[#DBEFE2] mt-3">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Signature 02: Clinical Governance & Evidence-Based Protocols */}
      <section data-sector-specific="clinical-governance" className="py-20 bg-[#FCFDF8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <MotionClinicalGovernance locale={locale} />
        </div>
      </section>

      {/* 05: continuum and preferences */}
      <section data-sector-specific="activity-continuum" className="py-20 bg-[#E5F1E9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="font-black text-xs text-[#287459] tracking-widest">04 / PATHWAYS, NOT PROMISES</p>
          <h2 className="motion-display text-4xl sm:text-5xl font-black mt-5">{ar ? 'التقدم الحقيقي مش جدول ثابت للكل' : 'Progress has context, not a fixed countdown'}</h2>
          <p className="text-[#46695C] leading-9 max-w-3xl mt-5">
            {ar ? 'أهداف الحركة تختلف حسب الشخص والنشاط والتقييم. ما بنعرضش نسب تحسن أو مواعيد تعافٍ مزيفة؛ الخبرة المهنية والتوثيق هما أساس برنامج فعلي.' : 'Functional objectives depend on an individual assessment and clinical context. We do not invent recovery percentages, time-to-return promises or patient success stories.'}
          </p>
          <div className="grid md:grid-cols-4 gap-4 mt-10">
            {[[ar ? 'تقييم وظيفي' : 'Initial assessment', ar ? 'يحدده مختص وفق الحالة' : 'Clinician-led evaluation'], [ar ? 'أهداف قابلة للمراجعة' : 'Reviewable goals', ar ? 'نتائج متفق عليها دون ضمان' : 'Goals are not guarantees'], [ar ? 'برنامج مناسب' : 'Appropriate planning', ar ? 'اختيار أدوات واحتياطات حقيقية' : 'Real individualized decisions'], [ar ? 'متابعة موثقة' : 'Documented follow-up', ar ? 'مراجعة الخطة عند الحاجة' : 'Adjustments as appropriate']].map(([title, copy], i) => (
              <div key={i} className="bg-[#FCFDF8] border-t-4 border-[#438D71] p-7 rounded-sm min-h-52">
                <span className="font-mono text-[#287459]">0{i + 1}</span>
                <h3 className="font-extrabold text-lg mt-9">{title}</h3>
                <p className="text-[#46695C] text-sm leading-7 mt-4">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06: day-to-day context */}
      <section data-sector-specific="activity-domains" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-[.74fr_1.26fr] gap-12">
        <div>
          <p className="font-mono font-bold text-[#287459] text-xs">05 / EVERYDAY ACTIVITY</p>
          <h2 className="motion-display text-4xl sm:text-5xl mt-5 font-black">{ar ? 'الحركة في الشغل والبيت والرياضة' : 'Movement belongs to real life'}</h2>
          <p className="mt-6 text-sm leading-9 text-[#46695C]">
            {ar ? 'اختيار الخدمات ممكن يبدأ من نوع النشاط، لكن التشخيص والخطة فرديان ويجب أن يبقيا عند جهة مؤهلة.' : 'A practical site can explain movement contexts while leaving clinical assessment and exercise prescription to qualified care teams.'}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {special.map((s, i) => (
            <Link href={motionPath(locale, 'services/' + s.slug)} key={s.slug} className="border border-[#C9DDD0] bg-white rounded-3xl p-7 min-h-[235px] flex flex-col hover:border-[#438D71] hover:shadow-md transition-all">
              <span className="text-[#287459] font-mono text-xs">AREA / 0{i + 1}</span>
              <h3 className="font-bold mt-auto text-xl">{motionText(s.title, locale)}</h3>
              <p className="text-[#46695C] text-sm leading-7 mt-4">{motionText(s.summary, locale)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Signature 03: Clinical Facilities & Verified Reference Visual Atelier */}
      <section data-sector-specific="motion-visual-atelier" className="py-20 bg-[#F3F6F1]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <MotionVisualAtelier locale={locale} />
        </div>
      </section>

      {/* 07: authentic photograph and clinical ethics */}
      <section data-sector-specific="documented-editorial-photo" className="bg-[#14352E] text-[#F4FCF5] grid lg:grid-cols-2">
        <div className="min-h-[380px] lg:min-h-[610px] relative overflow-hidden bg-[#B4D5C2]">
          <img src={MOTION_PHOTO} alt={ar ? 'صورة حقيقية مرخصة لمجال العلاج الطبيعي، ليست جلسة لعاملين أو عملاء Motion Lab' : 'Licensed editorial physiotherapy scene, unrelated to Motion Lab clients or staff'} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-center" />
          <span className="absolute start-4 bottom-4 bg-[#14352E]/95 px-4 py-2 text-xs">Ceibos · CC BY 4.0 · editorial</span>
        </div>
        <div className="p-8 sm:p-12 lg:p-20 flex flex-col justify-center">
          <p className="text-[#B4E9C7] tracking-widest font-bold text-xs">06 / EVIDENCE, NOT CLAIMS</p>
          <h2 className="motion-display text-4xl sm:text-5xl font-black mt-6">{ar ? 'صورة واقعية، بدون اختلاق نتائج مرضى' : 'Authentic scenes, no invented treatment outcomes'}</h2>
          <p className="text-[#E0EEE4] mt-6 text-sm leading-9">
            {ar ? 'الصورة مستعملة بالترخيص الموجود في Wikimedia وتوضح المجال، لكنها مش إثبات إن Motion Lab مركز حقيقي أو إن أي شخص فيها أخذ خدمة من العلامة. كل موقع طبي فعلي يحتاج صورًا وبيانات وخبرة موثقة وموافقة مناسبة.' : 'This licensed image illustrates physiotherapy but does not represent Motion Lab practitioners, patients, clinic premises or treatment results. Real clients need documented permissions, approved clinical facts and genuine team credentials.'}
          </p>
          <a className="mt-8 text-[#C2F0D2] text-xs underline underline-offset-8" target="_blank" rel="noopener noreferrer" href={MOTION_PHOTO_SOURCE}>
            Photo: Ceibos / Wikimedia Commons / CC BY 4.0
          </a>
        </div>
      </section>

      {/* 08: privacy-first request */}
      <section data-sector-specific="health-data-privacy" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-[.7fr_1fr] gap-12 items-center">
        <div>
          <p className="text-[#287459] font-mono font-bold text-xs">07 / PRIVACY FIRST</p>
          <h2 className="motion-display text-4xl sm:text-5xl mt-6 font-black">{ar ? 'مفيش تقارير ولا أشعة في نموذج عام' : 'Your medical history is not a marketing lead field'}</h2>
          <p className="text-[#46695C] mt-6 leading-9 text-sm">
            {ar ? 'نكتفي بالخدمة المطلوبة وتفضيل الموعد والمنطقة ووسيلة التواصل، ولا نطلب تفاصيل الأعراض أو تشخيصات أو معلومات حساسة. بيانات المرضى الفعلية تتطلب نظامًا متخصصًا وحماية قانونية وتنظيمية.' : 'The sample request takes only broad service type, timing, region and contact details. Clinical records, diagnoses and images belong in an authorized secure medical system and should not enter a public portfolio form.'}
          </p>
          <Link href={motionPath(locale, 'appointment')} className="bg-[#1D3934] text-white mt-8 inline-flex gap-3 items-center px-7 py-4 rounded-full text-sm font-bold hover:bg-[#287459] transition-colors">
            {ar ? 'جرّب طلب تقييم إداري' : 'Try the privacy-minimal enquiry'}
            <Arrow size={17} />
          </Link>
        </div>
        <div className="rounded-[2.5rem] p-8 sm:p-12 bg-[#DFEEE3] border border-[#B4D4BE]">
          <LockKeyhole size={41} className="text-[#287459]" />
          <h3 className="font-black text-2xl mt-8">{ar ? 'إيه المطلوب فقط؟' : 'What this form collects'}</h3>
          <div className="mt-6 space-y-5">
            {[ar ? 'فئة خدمة عامة، بدون تشخيص' : 'Broad category, no diagnosis', ar ? 'تاريخ وفترة للمتابعة، مش حجز مؤكد' : 'Preferred date, not a booked visit', ar ? 'المنطقة وبيانات الاتصال بموافقة' : 'General area and consented contact', ar ? 'رقم مرجعي للحفظ في لوحة الإدارة' : 'Saved reference for authorized admin'].map(x => (
              <p className="flex gap-3 items-center text-sm" key={x}>
                <CheckCircle2 size={19} className="text-[#287459] shrink-0" />
                {x}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 09: movement insights */}
      <section data-sector-specific="movement-journal" className="py-20 bg-[#E5F1E9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex justify-between gap-7 items-end flex-wrap">
            <div>
              <p className="text-[#287459] text-xs font-bold tracking-widest">08 / MOVEMENT INSIGHTS</p>
              <h2 className="motion-display text-4xl sm:text-5xl mt-5 font-black">{ar ? 'محتوى يعلمك تسأل صح' : 'Good questions come before a care decision'}</h2>
            </div>
            <Link href={motionPath(locale, 'journal')} className="font-bold text-[#287459] inline-flex gap-2 text-sm">
              {ar ? 'المقالات' : 'All insights'}
              <Arrow size={18} />
            </Link>
          </div>
          <div className="grid lg:grid-cols-3 gap-4 mt-11">
            {MOTION.articles.map((a, i) => (
              <Link href={motionPath(locale, 'journal/' + a.slug)} key={a.slug} className="bg-[#FDFEF8] p-8 rounded-2xl border border-[#CBDDCE] min-h-[315px] flex flex-col hover:bg-[#F4FAF3] transition-colors">
                <BookOpen size={29} className="text-[#287459]" />
                <p className="text-xs text-[#287459] font-mono mt-8">MOVEMENT NOTE / 0{i + 1}</p>
                <h3 className="font-black text-xl mt-4 leading-8">{motionText(a.title, locale)}</h3>
                <p className="text-sm text-[#46695C] mt-4 leading-7">{motionText(a.summary, locale)}</p>
                <ArrowUpRight size={18} className="self-end mt-auto text-[#287459]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10: qualifications honesty */}
      <section data-sector-specific="real-clinician-guardrail" className="py-20 bg-[#FDFEF9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[.65fr_1.1fr] gap-12">
          <div>
            <p className="text-[#287459] text-xs font-black tracking-widest">09 / THE CLINICAL RESPONSIBILITY</p>
            <h2 className="motion-display text-4xl sm:text-5xl mt-5 font-black">{ar ? 'مؤهلات حقيقية فقط' : 'Verified credentials belong to real clinicians'}</h2>
          </div>
          <div>
            <p className="text-[#46695C] text-base leading-9">
              {ar ? 'عند تنفيذ موقع لمركز مرخص، لازم التراخيص وأسماء الأخصائيين وتخصصاتهم وصورهم تكون موثقة ومصرّح بها. التجربة هنا لا تضع أسماء وهمية ولا شهادات مختلقة ولا تقييمات مرضى.' : 'When Mavvix builds for a real practice, practitioner names, credentials, photos and professional permissions must be verified. This design never invents health licenses, patient reviews or staff members.'}
            </p>
            <div className="border-t border-[#C9DCCA] mt-9 pt-7 grid sm:grid-cols-2 gap-4">
              {[[ShieldCheck, ar ? 'التحقق من الترخيص' : 'Credential verification'], [ClipboardCheck, ar ? 'موافقة المحتوى الطبي' : 'Clinician-approved copy'], [LockKeyhole, ar ? 'نظام لحماية البيانات' : 'Appropriate patient-data safeguards'], [CalendarCheck, ar ? 'مواعيد مشغّل حقيقية' : 'Real operator calendar']].map(([Icon, t], i) => (
                <div key={i} className="flex gap-3 items-center font-bold text-sm">
                  {typeof Icon !== 'string' && <Icon size={21} className="text-[#287459] shrink-0" />}
                  {t as string}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 11: FAQs */}
      <section data-sector-specific="first-visit-answers" className="py-20 bg-[#DCEBE0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[.7fr_1fr] gap-12">
          <div>
            <p className="font-bold text-[#287459] text-xs tracking-widest">10 / CLEAR ANSWERS</p>
            <h2 className="motion-display text-4xl sm:text-5xl font-black mt-5">{ar ? 'أسئلة لازم يكون ليها رد واضح' : 'A better first visit starts with clarity'}</h2>
          </div>
          <div className="space-y-3">
            {MOTION.faq.map((f, i) => (
              <details key={i} className="rounded-xl bg-[#FDFEF9] border border-[#C5D8CB] p-6">
                <summary className="font-bold cursor-pointer text-[#1D3934]">{motionText(f.q, locale)}</summary>
                <p className="text-[#46695C] text-sm leading-8 mt-4">{motionText(f.a, locale)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12: commercial conversion */}
      <section data-sector-specific="mavvix-healthcare-cta" className="bg-[#1D3934] text-[#F7FFF7] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_auto] gap-9 items-center">
          <div>
            <p className="text-[#B4E9C7] font-bold tracking-widest text-xs">MAVVIX / FOR REAL LICENSED PRACTICES</p>
            <h2 className="motion-display text-4xl sm:text-5xl mt-5 font-black max-w-4xl">{ar ? 'مركزك الحقيقي يستاهل محتوى موثوق وتجربة واضحة' : 'Build a credible patient journey for your real clinic'}</h2>
            <p className="text-[#D5ECDC] leading-9 mt-6 max-w-3xl text-sm">
              {ar ? 'مافكس تقدر تنفذ موقعًا بهوية مركزك وخدماته وتراخيصه وبيانات فريقه الفعلية مع تكامل حجوزات مطابق لطبيعة التشغيل والمتطلبات القانونية.' : 'Mavvix can commission a distinctive site from verified clinic information, authorized team assets and compliant appointment integrations tailored to real operations.'}
            </p>
          </div>
          <a href={ar ? 'https://mavvix.com/ar/contact' : 'https://mavvix.com/en/contact'} target="_blank" rel="noopener noreferrer" className="inline-flex gap-2 items-center bg-[#B7E3C9] text-[#16362F] px-9 py-5 rounded-full text-sm font-black hover:bg-white transition-colors">
            {ar ? 'اطلب موقع لمركزك' : 'Discuss your practice website'}
            <ArrowUpRight size={19} />
          </a>
        </div>
      </section>
    </div>
      <PublishedNativeHome sector="physiotherapy" locale={locale === "ar" ? "ar" : "en"} />
    </>);
}
