import { getVertical, type VerticalSlug } from '../verticals/registry';
import type { SandboxWorkspace } from './model';

const seeds = {
  'construction': [
    "المشاريع", "Projects", "طلبات تسعير المشاريع", "Project tenders", "توسعة مستودع خدمات", "Service warehouse extension", "إعادة تأهيل مبنى إداري", "Office building refurbishment", "مساحة تنفيذ مرحلية مع ممرات تشغيل واضحة.", "Phased work with access for daily operations.",
  ],
  'industrial': [
    "المنتجات الفنية", "Technical products", "طلبات توريد بالجملة", "Bulk supply requests", "فلنجة فولاذية PN16", "PN16 steel flange", "محمل صناعي محكم", "Sealed industrial bearing", "يُراجع المقاس وبيئة التشغيل قبل التسعير.", "Specify dimensions and operating conditions before pricing.",
  ],
  'real-estate': [
    "الوحدات", "Properties", "طلبات المعاينة", "Viewing requests", "شقة بإطلالة على الفناء", "Courtyard apartment", "دوبلكس بحديقة خاصة", "Garden duplex", "استعرض توزيع الغرف ومساحات المعيشة قبل المعاينة.", "Review the floor plan and living areas before a viewing.",
  ],
  'dental': [
    "الخدمات", "Services", "طلبات المواعيد", "Appointment requests", "زيارة تعارف وفحص أولي", "First consultation", "جلسة تثقيف حول العناية بالأسنان", "Dental care education visit", "يشرح الفريق خيارات الزيارة وخطوات الحجز.", "The team explains appointment options and booking steps.",
  ],
  'ecommerce': [
    "كتالوج المتجر", "Store catalog", "الطلبات النموذجية", "Sample orders", "حقيبة جلدية صغيرة", "Small leather satchel", "وشاح قطني منسوج", "Woven cotton scarf", "قارن المقاسات والألوان قبل اختيار المنتج.", "Compare sizes and colors before choosing a product.",
  ],
  'portfolio': [
    "الأعمال", "Portfolio", "موجزات المشاريع", "Project briefs", "هوية لمقهى مستقل", "Independent café identity", "تصميم مجلة ثقافية", "Culture magazine design", "يشمل الملف مراحل البحث والتجارب البصرية والتسليم.", "The project covers research, visual exploration and handoff.",
  ],
  'restaurant': [
    "قائمة الطعام", "Menu", "حجوزات الطاولات", "Table reservations", "أرز بالزعفران والخضار", "Saffron rice with vegetables", "سلطة حمضيات موسمية", "Seasonal citrus salad", "تتغير المكونات المتاحة حسب الموسم.", "Available ingredients vary by season.",
  ],
  'academy': [
    "الدورات", "Courses", "طلبات الالتحاق", "Enrollment inquiries", "مدخل إلى تحليل البيانات", "Introduction to data analysis", "أساسيات الكتابة للويب", "Writing for the web", "أنشطة قصيرة وتطبيق عملي في نهاية المسار.", "Short exercises and a practical assignment close the course.",
  ],
  'auto-service': [
    "خدمات الورشة", "Workshop services", "طلبات الصيانة", "Service bookings", "فحص ما قبل السفر", "Pre-trip inspection", "مراجعة نظام الفرامل", "Brake system check", "حدّد طراز المركبة ووصف المشكلة لحجز وقت الفحص.", "Select a vehicle model and describe the issue to request an inspection.",
  ],
  'car-detailing': [
    "باقات العناية", "Detailing packages", "حجوزات العناية", "Detailing bookings", "ترميم اللمعان الخارجي", "Exterior gloss restoration", "تنظيف المقصورة العميق", "Interior deep clean", "اختيار الخدمة يعتمد على حجم المركبة وحالة الأسطح.", "Choose the package based on vehicle size and surface condition.",
  ],
  'fitness': [
    "الحصص", "Classes", "طلبات الجلسات التجريبية", "Trial sessions", "أساسيات القوة", "Strength foundations", "حركة ومرونة", "Mobility practice", "تتضمن الحصة إحماءً موجهاً وشرحاً للتمارين.", "The class includes a guided warm-up and movement instruction.",
  ],
  'salon-spa': [
    "العلاجات", "Treatments", "حجوزات الصالون", "Salon appointments", "العناية الكلاسيكية بالأظافر", "Classic manicure", "جلسة استرخاء لليدين", "Hand relaxation session", "يخصص وقت مستقل لتجهيز الأدوات بين المواعيد.", "Appointment blocks allow time to prepare tools.",
  ],
  'skin-clinic': [
    "الخدمات الاستشارية", "Consultations", "طلبات الاستشارة", "Consultation requests", "استشارة للعناية بالبشرة", "Skin care consultation", "جلسة مراجعة توعوية", "Educational follow-up", "توضح الزيارة أسئلة التحضير وخيارات المواعيد.", "The visit explains preparation questions and scheduling options.",
  ],
  'physiotherapy': [
    "خدمات المركز", "Clinic services", "طلبات التقييم", "Assessment bookings", "تقييم الحركة الأولي", "Initial movement assessment", "متابعة الحركة", "Movement follow-up", "ابدأ بالسؤال عن مدة الزيارة وما يلزم للتحضير.", "Ask about visit duration and preparation when booking.",
  ],
  'diagnostics-lab': [
    "كتالوج الأقسام", "Laboratory catalog", "طلبات معاودة الاتصال", "Administrative callbacks", "دليل الكيمياء السريرية", "Clinical chemistry guide", "دليل جمع العينات", "Specimen collection guide", "راجع متطلبات الموعد وطريقة الاستفسار الإداري.", "Review appointment requirements and administrative contact options.",
  ],
  'veterinary': [
    "خدمات الحيوانات الأليفة", "Pet care services", "طلبات الزيارة", "Visit requests", "زيارة التعارف", "First wellness visit", "زيارة متابعة الرعاية", "Care follow-up", "اختر نوع الحيوان عند الطلب لتسهيل جدولة الزيارة.", "Include the pet species when requesting a visit.",
  ],
  'nursery': [
    "البرامج", "Programs", "طلبات الجولات", "Nursery tour requests", "برنامج المستكشفين الصغار", "Little Explorers program", "برنامج الاستعداد للمدرسة", "School readiness program", "يمكن للوالدين الاطلاع على روتين اليوم خلال الجولة.", "Parents can see the daily routine during a tour.",
  ],
  'law-firm': [
    "مجالات الممارسة", "Practice areas", "طلبات الاستشارة الأولية", "Initial consultation requests", "العقود التجارية", "Commercial contracts", "حوكمة الشركات", "Corporate governance", "تحدد المحادثة الأولية نطاق العمل وطريقة التواصل.", "An initial conversation defines scope and contact arrangements.",
  ],
  'accounting': [
    "باقات الخدمات", "Service plans", "طلبات عروض الخدمات", "Service proposals", "باقة الإقفال الشهري", "Monthly close plan", "مراجعة إجراءات الفوترة", "Billing process review", "يعتمد نطاق الباقة على حجم العمليات ودورية التقارير.", "Scope depends on transaction volume and reporting frequency.",
  ],
  'travel-agency': [
    "الرحلات", "Itineraries", "طلبات تصميم الرحلات", "Custom trip inquiries", "ثلاثة أيام في الأقصر", "Three days in Luxor", "جولة أسوان النيلية", "Aswan river itinerary", "يمكن تعديل مواعيد الزيارات وفق مدة الإقامة.", "Visit timings can be adapted to the length of the stay.",
  ],
  'boutique-hotel': [
    "فئات الغرف", "Room categories", "طلبات الإقامة", "Stay requests", "غرفة مزدوجة على الفناء", "Courtyard double", "جناح بإطلالة على الحديقة", "Garden view suite", "راجع نوع السرير وسعة الغرفة عند الاختيار.", "Check bed configuration and occupancy when choosing.",
  ],
  'events': [
    "تجارب الفعاليات", "Event experiences", "موجزات الفعاليات", "Event briefs", "مؤتمر لفريق إقليمي", "Regional team conference", "حفل إطلاق علامة تجارية", "Brand launch reception", "حدّد العدد المتوقع ومتطلبات المكان لدراسة العرض.", "Specify guest count and venue requirements to scope the proposal.",
  ],
  'sports-venues': [
    "الملاعب", "Courts", "حجوزات الملاعب", "Court reservations", "ملعب بادل زوجي", "Doubles padel court", "ملعب خماسي مسائي", "Evening five-a-side pitch", "يختلف وقت اللعب حسب نوع الملعب والموعد المختار.", "Match duration varies by facility and slot.",
  ],
  'furniture': [
    "المجموعات", "Collections", "طلبات التفصيل", "Custom furniture quotes", "أريكة معيارية", "Modular sofa", "طاولة طعام من البلوط", "Oak dining table", "راجع أبعاد القطعة وخيارات التشطيب قبل طلب عرض.", "Check dimensions and finish options before asking for a quote.",
  ],
  'interiors-kitchens': [
    "حلول التصميم", "Design layouts", "طلبات القياس والاستشارة", "Measurement consultations", "مطبخ على شكل حرف L", "L-shaped kitchen", "مطبخ بجزيرة وسطية", "Island kitchen", "راجع حركة الاستخدام وتوزيع التخزين عند اختيار التصميم.", "Review circulation and storage when choosing a layout.",
  ],
  'home-maintenance': [
    "خدمات الصيانة", "Maintenance services", "طلبات الزيارة الفنية", "Service visits", "صيانة التكييف", "Air conditioning service", "فحص تسربات المياه", "Leak assessment", "اذكر نوع المشكلة والمنطقة لترتيب الزيارة.", "Specify the service issue and area to arrange a visit.",
  ],
  'solar-energy': [
    "الحلول الشمسية", "Solar solutions", "طلبات معاينة الموقع", "Site survey requests", "نظام فوق سطح تجاري", "Commercial rooftop installation", "مصفوفة أرضية لمنشأة صناعية", "Ground array for industrial site", "تبدأ الدراسة بمساحة التركيب ونمط استهلاك الموقع.", "Feasibility starts with available space and site consumption.",
  ],
  'logistics': [
    "خدمات الشحن", "Freight services", "طلبات تسعير الشحن", "Freight quotes", "شحن بحري بحاوية كاملة", "Full container ocean freight", "توزيع بري إقليمي", "Regional road distribution", "أضف مسار الشحنة وأبعادها لتجهيز عرض مناسب.", "Include shipment route and dimensions to prepare a quote.",
  ],
  'recruitment': [
    "استشارات التوظيف", "Recruitment services", "طلبات التوظيف", "Hiring briefs", "البحث عن قيادات", "Executive search", "توظيف فرق تشغيل", "Operations recruitment", "حدّد نطاق الدور والجدول الزمني في موجز التوظيف.", "Set out role scope and timing in the hiring brief.",
  ],
  'wholesale': [
    "كتالوج الجملة", "Wholesale catalog", "طلبات شراء بالجملة", "Bulk purchase quotes", "أكياس كرافت بالكرتون", "Kraft bags by the carton", "صناديق تغليف مقوّاة", "Reinforced shipping cartons", "تُحسب الكميات بوحدة الكرتون مع بيان عدد القطع داخله.", "Order quantities use cartons with pieces per carton specified.",
  ],
} satisfies Record<VerticalSlug, [string, string, string, string, string, string, string, string, string, string]>;

const stages = {
  'construction': ["طلب جديد", "New tender", "مراجعة نطاق العمل", "Scope review", "عرض سعر جاهز", "Quote prepared"],
  'industrial': ["طلب توريد جديد", "New RFQ", "مطابقة المواصفات", "Specification check", "عرض سعر جاهز", "Quote prepared"],
  'real-estate': ["استفسار جديد", "New property lead", "موعد معاينة محدد", "Viewing scheduled", "متابعة مكتملة", "Follow-up complete"],
  'dental': ["موعد مطلوب", "Requested", "موعد مؤكد", "Confirmed", "زيارة مكتملة", "Visit complete"],
  'ecommerce': ["طلب وارد", "Order received", "قيد التجهيز", "Processing", "تم التسليم", "Delivered"],
  'portfolio': ["موجز وارد", "Brief received", "مراجعة المشروع", "Project review", "العرض جاهز", "Proposal ready"],
  'restaurant': ["حجز مطلوب", "Reservation requested", "طاولة مؤكدة", "Table confirmed", "زيارة مكتملة", "Visit complete"],
  'academy': ["استفسار جديد", "Inquiry received", "مراجعة الالتحاق", "Enrollment review", "تم التسجيل", "Enrolled"],
  'auto-service': ["طلب صيانة جديد", "Service requested", "قيد الفحص", "In inspection", "صيانة مكتملة", "Service complete"],
  'car-detailing': ["طلب عناية جديد", "Detailing requested", "موعد مؤكد", "Appointment confirmed", "عناية مكتملة", "Detailing complete"],
  'fitness': ["طلب تجربة جديد", "Trial requested", "جلسة مجدولة", "Trial scheduled", "تم حضور الجلسة", "Trial attended"],
  'salon-spa': ["موعد مطلوب", "Requested", "موعد مؤكد", "Confirmed", "موعد مكتمل", "Appointment complete"],
  'skin-clinic': ["طلب استشارة جديد", "Consultation requested", "موعد مؤكد", "Consultation confirmed", "استشارة مكتملة", "Consultation complete"],
  'physiotherapy': ["طلب تقييم جديد", "Assessment requested", "موعد مجدول", "Assessment scheduled", "زيارة مكتملة", "Visit complete"],
  'diagnostics-lab': ["طلب اتصال جديد", "Callback requested", "اتصال مجدول", "Callback scheduled", "اتصال مكتمل", "Callback complete"],
  'veterinary': ["زيارة مطلوبة", "Visit requested", "موعد مؤكد", "Visit confirmed", "زيارة مكتملة", "Visit complete"],
  'nursery': ["طلب جولة جديد", "Tour requested", "جولة مجدولة", "Tour scheduled", "جولة مكتملة", "Tour complete"],
  'law-firm': ["استفسار جديد", "Inquiry received", "مراجعة نطاق الاستشارة", "Scope review", "استشارة مكتملة", "Consultation complete"],
  'accounting': ["طلب عرض جديد", "Proposal requested", "مراجعة نطاق الخدمة", "Scope review", "العرض جاهز", "Proposal ready"],
  'travel-agency': ["موجز رحلة جديد", "Trip brief received", "إعداد المسار", "Planning itinerary", "المسار جاهز", "Itinerary ready"],
  'boutique-hotel': ["طلب إقامة جديد", "Stay requested", "مراجعة التوافر", "Checking availability", "العرض جاهز", "Stay offer ready"],
  'events': ["موجز فعالية جديد", "Brief received", "تحديد متطلبات الفعالية", "Event scoping", "العرض جاهز", "Proposal ready"],
  'sports-venues': ["حجز مطلوب", "Slot requested", "ملعب مؤكد", "Court confirmed", "انتهت فترة الحجز", "Slot complete"],
  'furniture': ["طلب تفصيل جديد", "Custom quote requested", "مراجعة المقاس والخامة", "Sizing and materials review", "العرض جاهز", "Quote ready"],
  'interiors-kitchens': ["استشارة مطلوبة", "Consultation requested", "موعد قياس مجدول", "Measurement scheduled", "الموجز جاهز", "Design brief ready"],
  'home-maintenance': ["طلب صيانة جديد", "Service requested", "زيارة مجدولة", "Visit scheduled", "عمل مكتمل", "Work complete"],
  'solar-energy': ["طلب معاينة جديد", "Survey requested", "مراجعة متطلبات الموقع", "Site review", "التقييم جاهز", "Assessment ready"],
  'logistics': ["طلب شحن جديد", "Freight request received", "مراجعة خط السير", "Routing review", "العرض جاهز", "Freight quote ready"],
  'recruitment': ["موجز توظيف جديد", "Hiring brief received", "مراجعة الدور", "Role review", "موجز معتمد", "Brief approved"],
  'wholesale': ["طلب جملة جديد", "Bulk RFQ received", "مراجعة الكميات", "Checking volumes", "العرض جاهز", "Bulk quote ready"],
} satisfies Record<VerticalSlug, [string, string, string, string, string, string]>;

export function getSandboxSector(slug: string) {
  const sector = getVertical(slug);
  if (!sector) return null;
  const [catalogAr, catalogEn, requestsAr, requestsEn, firstAr, firstEn, secondAr, secondEn, ar, en] = seeds[sector.slug];
  const [newAr, newEn, reviewAr, reviewEn, closedAr, closedEn] = stages[sector.slug];
  const mark = sector.brand.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  const defaults: SandboxWorkspace = {
    brand: { ar: sector.brand, en: sector.brand },
    mark,
    accent: sector.accent,
    headline: { ar: catalogAr, en: catalogEn },
    intro: { ar, en },
    showIntro: true,
    showCatalog: true,
    sections: ['intro', 'catalog'],
    catalog: [
      { id: '00000000-0000-4000-8000-000000000001', title: { ar: firstAr, en: firstEn }, description: { ar, en } },
      { id: '00000000-0000-4000-8000-000000000002', title: { ar: secondAr, en: secondEn }, description: { ar, en } },
    ],
    requestStatuses: ['new', 'review', 'closed'],
  };
  return {
    slug: sector.slug,
    industry: { ar: sector.ar, en: sector.en },
    catalogLabel: { ar: catalogAr, en: catalogEn },
    requestsLabel: { ar: requestsAr, en: requestsEn },
    statusLabels: { new: { ar: newAr, en: newEn }, review: { ar: reviewAr, en: reviewEn }, closed: { ar: closedAr, en: closedEn } },
    subjects: [{ ar: firstAr, en: firstEn }, { ar: secondAr, en: secondEn }, { ar: catalogAr, en: catalogEn }],
    defaults,
  };
}
