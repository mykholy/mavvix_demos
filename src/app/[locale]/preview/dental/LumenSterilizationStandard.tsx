'use client';

import { useState } from 'react';
import type { Locale } from '@/lib/i18n/config';

const topics = [
  {
    id: 'instruments',
    title: { ar: 'الأدوات', en: 'Instruments' },
    questions: {
      ar: ['كيف يمكنني معرفة طريقة تجهيز الأدوات المستخدمة في زيارتي؟', 'بمن أتواصل إذا كانت لدي أسئلة عن تجهيز الغرفة قبل الموعد؟'],
      en: ['How can I learn how the instruments for my visit are prepared?', 'Who can I ask about how the room is prepared before an appointment?'],
    },
  },
  {
    id: 'air',
    title: { ar: 'تهوية الغرفة', en: 'Room ventilation' },
    questions: {
      ar: ['كيف تدير العيادة تهوية غرف العلاج؟', 'هل يمكنني مناقشة أي احتياجات خاصة قبل الزيارة؟'],
      en: ['How does the practice manage ventilation in its treatment rooms?', 'Can I discuss any specific needs before I arrive?'],
    },
  },
  {
    id: 'surfaces',
    title: { ar: 'تجهيز الغرفة', en: 'Room turnover' },
    questions: {
      ar: ['كيف تُجهز غرفة العلاج بين زيارتين؟', 'كيف يمكنني الاطلاع على إجراءات النظافة التي تتبعها العيادة؟'],
      en: ['How is the treatment room prepared between visits?', 'Where can I read the practice’s hygiene procedures?'],
    },
  },
  {
    id: 'imaging',
    title: { ar: 'التصوير', en: 'Imaging' },
    questions: {
      ar: ['ما سبب طلب التصوير في زيارتي؟', 'هل يمكنني الحصول على نسخة من الصور بعد الموعد؟'],
      en: ['Why is imaging being considered for my visit?', 'Can I get a copy of the images after the appointment?'],
    },
  },
  {
    id: 'comfort',
    title: { ar: 'الراحة', en: 'Comfort' },
    questions: {
      ar: ['كيف يمكنني طلب التوقف مؤقتاً أثناء الزيارة؟', 'هل يمكنني إبلاغ الفريق مسبقاً بما يسبب لي التوتر؟'],
      en: ['How can I ask for a pause during the visit?', 'Can I tell the team in advance what makes me anxious?'],
    },
  },
  {
    id: 'treatment-plan',
    title: { ar: 'خطة العلاج', en: 'Treatment plan' },
    questions: {
      ar: ['كيف تُشرح الخيارات وتكاليفها قبل أن أقرر؟', 'هل يمكنني مراجعة ملخص الخطة بعد الزيارة؟'],
      en: ['How will my options and their costs be explained before I decide?', 'Can I review a written summary of the plan after my visit?'],
    },
  },
];

export default function LumenSterilizationStandard({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [active, setActive] = useState(topics[0]);

  return (
    <section aria-labelledby="lumen-visit-questions" className="space-y-6 rounded-3xl border border-[#CBDCD5] bg-[#EDF5F2] p-5 sm:p-10">
      <div>
        <h2 id="lumen-visit-questions" className="font-serif text-2xl font-bold text-[#193A39] sm:text-4xl">
          {ar ? 'أسئلة قبل زيارتك الأولى' : 'Questions before your first visit'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#3D5C58]">
          {ar ? 'اختر موضوعاً وجهّز أسئلتك لفريق العيادة قبل الموعد.' : 'Choose a topic and prepare your questions for the practice before booking.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={ar ? 'الموضوعات' : 'Topics'}>
        {topics.map(topic => (
          <button key={topic.id} type="button" aria-pressed={topic.id === active.id} aria-controls="lumen-visit-topic"
            onClick={() => setActive(topic)}
            className={'min-h-11 rounded-lg border border-[#56766D] px-3 text-sm font-semibold ' +
              (topic.id === active.id ? 'bg-[#193A39] text-white' : 'bg-white text-[#193A39] hover:bg-[#DCECE5]')}>
            {topic.title[locale]}
          </button>
        ))}
      </div>
      <div id="lumen-visit-topic" aria-live="polite" className="rounded-xl border border-[#CBDCD5] bg-white p-4 sm:p-6">
        <h3 className="font-serif text-lg font-bold text-[#193A39]">{active.title[locale]}</h3>
        <ul className="mt-2 list-disc space-y-2 ps-5 text-sm text-[#3D5C58]">
          {active.questions[locale].map(question => <li key={question}>{question}</li>)}
        </ul>
      </div>
    </section>
  );
}
