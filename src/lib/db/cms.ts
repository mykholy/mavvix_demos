import crypto from 'node:crypto';
import { query, queryOne, execute, getDb } from './index';
import type { Locale } from '../i18n/config';
import {
  getSiteBySlug,
  getRestaurantDishes,
  getPropertyUnits,
  getProjects,
  getCatalogItems,
  getDentalServices,
  getAcademyCourses
} from './repositories';

export interface CMSSectionSettings {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeAr?: string;
  badgeEn?: string;
  buttonTextAr?: string;
  buttonTextEn?: string;
  buttonUrl?: string;
  secondaryButtonTextAr?: string;
  secondaryButtonTextEn?: string;
  secondaryButtonUrl?: string;
  imageUrl?: string;
  styleVariant?: 'default' | 'glass' | 'dark' | 'accent' | 'light';
  items?: Array<{
    titleAr: string;
    titleEn: string;
    descAr?: string;
    descEn?: string;
    icon?: string;
    value?: string;
    url?: string;
  }>;
}

export interface CMSSection {
  id: string;
  page_id: string;
  section_type: 'hero' | 'features' | 'split' | 'stats' | 'faq' | 'cta' | 'testimonials' | 'contact';
  section_variant: string;
  sort_order: number;
  active: number;
  settings: CMSSectionSettings;
}

export interface CMSPage {
  id: string;
  site_id: string;
  site_slug: string;
  route_key: string;
  is_custom: boolean;
  layout_variant: string;
  status: 'published' | 'draft' | 'archived';
  sort_order: number;
  revision: number;
  updated_at: string;
  title_ar: string;
  title_en: string;
  seo_title_ar: string;
  seo_title_en: string;
  seo_desc_ar: string;
  seo_desc_en: string;
  sections_count?: number;
}

// Ensure default site home page exists and is seeded with sections
export function getOrCreateHomePage(siteSlug: string): string {
  const site = getSiteBySlug(siteSlug);
  if (!site) throw new Error(`Site not found: ${siteSlug}`);

  // Check custom_cms_pages first
  const customHome = queryOne<{ id: string }>(
    `SELECT id FROM custom_cms_pages WHERE site_slug = ? AND route_key = '/'`,
    [siteSlug]
  );
  if (customHome) {
    const count = queryOne<{ c: number }>(
      `SELECT count(*) as c FROM custom_cms_sections WHERE page_id = ?`,
      [customHome.id]
    )?.c || 0;
    if (count === 0) {
      seedDefaultSectionsForPage(customHome.id, siteSlug, site.name_ar, site.name_en);
    }
    return customHome.id;
  }

  // Check legacy site_pages
  const legacyHome = queryOne<{ id: string }>(
    `SELECT p.id FROM site_pages p JOIN demo_sites s ON s.id = p.site_id WHERE s.slug = ? AND p.route_key = '/'`,
    [siteSlug]
  );
  if (legacyHome) {
    const count = queryOne<{ c: number }>(
      `SELECT count(*) as c FROM page_sections WHERE page_id = ?`,
      [legacyHome.id]
    )?.c || 0;
    if (count === 0) {
      seedDefaultSectionsForPage(legacyHome.id, siteSlug, site.name_ar, site.name_en);
    }
    return legacyHome.id;
  }

  // Create in custom_cms_pages
  const pageId = `custom-page-${siteSlug}-home`;
  execute(
    `INSERT INTO custom_cms_pages (id, site_slug, route_key, layout_variant, status, sort_order, revision, title_ar, title_en, seo_title_ar, seo_title_en, seo_desc_ar, seo_desc_en)
     VALUES (?, ?, '/', 'default', 'published', 0, 1, ?, ?, ?, ?, ?, ?)`,
    [
      pageId,
      siteSlug,
      `الرئيسية • ${site.name_ar}`,
      `Home • ${site.name_en}`,
      `${site.name_ar} • المنصة المعتمدة`,
      `${site.name_en} • Official Enterprise Platform`,
      `استكشف الخدمات والمشاريع المعتمدة لمنصة ${site.name_ar}`,
      `Explore verified services, catalog and solutions for ${site.name_en}`
    ]
  );

  seedDefaultSectionsForPage(pageId, siteSlug, site.name_ar, site.name_en);
  return pageId;
}

function seedDefaultSectionsForPage(pageId: string, siteSlug: string, siteNameAr: string, siteNameEn: string) {
  const defaultSections: Array<{
    type: CMSSection['section_type'];
    variant: string;
    settings: CMSSectionSettings;
  }> = [
    {
      type: 'hero',
      variant: 'default',
      settings: {
        badgeAr: 'منصة معتمدة وحصرية',
        badgeEn: 'Verified Enterprise Solution',
        titleAr: `التميز الرقمي وتجربة المستخدم مع ${siteNameAr}`,
        titleEn: `Elevating Standards & Precision with ${siteNameEn}`,
        subtitleAr: 'حلول متكاملة، مقاييس دقيقة، وتجربة سلسة مصممة لأصحاب الأعمال والمشروعات الرائدة.',
        subtitleEn: 'Comprehensive solutions, high precision delivery, and client-centric workflows tailored for industry leaders.',
        buttonTextAr: 'استكشف الخدمات والمنتجات',
        buttonTextEn: 'Explore Solutions',
        buttonUrl: '#services',
        secondaryButtonTextAr: 'طلب عرض سعر سريع',
        secondaryButtonTextEn: 'Request Quote',
        secondaryButtonUrl: '#contact',
        styleVariant: 'accent',
        imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=82'
      }
    },
    {
      type: 'features',
      variant: 'grid-3',
      settings: {
        badgeAr: 'المزايا التنافسية',
        badgeEn: 'Core Advantages',
        titleAr: 'لماذا يختارنا كبرى الشركات والعملاء؟',
        titleEn: 'Why Leading Enterprises Choose Our Platform?',
        subtitleAr: 'ركائز هندسية وتشغيلية تضمن أعلى جودة وسرعة تنفيذ.',
        subtitleEn: 'Engineered pillars guaranteeing quality, transparency, and operational velocity.',
        items: [
          {
            titleAr: 'دقة واحترافية معتمدة',
            titleEn: 'Verified Precision',
            descAr: 'معايير جودة صارمة وفحص شامل لكل مرحلة من مراحل التنفيذ.',
            descEn: 'Stringent standards and rigorous verification at every project stage.',
            icon: 'shield'
          },
          {
            titleAr: 'تنفيذ سريع ومواعيد دقيقة',
            titleEn: 'Guaranteed Velocity',
            descAr: 'التزام كامل بجداول التسليم وإدارة رقمية مباشرة للعمليات.',
            descEn: 'Punctual milestones managed with real-time digital oversight.',
            icon: 'clock'
          },
          {
            titleAr: 'دعم فني واستشارات متخصصة',
            titleEn: 'Specialist Support',
            descAr: 'فريق خبراء استشاري متاح عبر واتساب وقنوات التواصل لمتابعتك فورياً.',
            descEn: 'Dedicated advisory team ready on WhatsApp and direct channels.',
            icon: 'message'
          }
        ]
      }
    },
    {
      type: 'split',
      variant: 'image-right',
      settings: {
        badgeAr: 'نهجنا التشغيلي',
        badgeEn: 'Our Operational DNA',
        titleAr: 'تقنيات متطورة تلتقي مع الإتقان الحقيقي',
        titleEn: 'Advanced Systems Meeting Flawless Execution',
        subtitleAr: 'نحول الرؤى المعقدة إلى نتائج ملموسة عبر بنية رقمية متقدمة وفريق عمل محترف يضمن لك عائداً استثمارياً ملموساً.',
        subtitleEn: 'We bridge strategic ambition with concrete realization through modular tech and disciplined delivery.',
        buttonTextAr: 'تحدث مع المستشار المختص',
        buttonTextEn: 'Speak With A Specialist',
        buttonUrl: '#contact',
        imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80',
        items: [
          { titleAr: 'أنظمة متابعة حية ومحدثة على مدار الساعة', titleEn: '24/7 Digital Oversight and Status Tracking' },
          { titleAr: 'عقود واضحة ومواصفات تفصيلية بلا مفاجآت', titleEn: 'Transparent Scope Specifications and Terms' },
          { titleAr: 'تصدير فوري للمقايسات وأوامر العمل بصيغة PDF', titleEn: 'Instant PDF Dossiers and Commercial Invoices' }
        ]
      }
    },
    {
      type: 'stats',
      variant: 'accent',
      settings: {
        titleAr: 'أرقام تتحدث عن إنجازاتنا',
        titleEn: 'Measurable Achievements',
        subtitleAr: 'مؤشرات أداء تعكس ثقة عملائنا في مختلف القطاعات.',
        subtitleEn: 'Key metrics reflecting trust and sustained excellence.',
        items: [
          { value: '+99%', titleAr: 'نسبة الرضا والاعتماد', titleEn: 'Client Satisfaction Rate' },
          { value: '24/7', titleAr: 'جاهزية الاستجابة والدعم', titleEn: 'Instant Channel Availability' },
          { value: '100%', titleAr: 'حفظ وتأمين البيانات محلياً', titleEn: 'Zero-Leakage Local Persistence' },
          { value: '+150', titleAr: 'مشروع وسجل منجز بنجاح', titleEn: 'Completed Scopes & Deliverables' }
        ]
      }
    },
    {
      type: 'faq',
      variant: 'accordion',
      settings: {
        badgeAr: 'الأسئلة الشائعة',
        badgeEn: 'FAQ',
        titleAr: 'كل ما تحتاج لمعرفته قبل بدء التعاون',
        titleEn: 'Everything You Need To Know Before Getting Started',
        subtitleAr: 'إجابات واضحة ومباشرة لأكثر الاستفسارات تكراراً.',
        subtitleEn: 'Clear, concise answers to our most common client inquiries.',
        items: [
          {
            titleAr: 'كيف يمكنني طلب عرض سعر أو مقايسة رسمية؟',
            titleEn: 'How can I request an official quotation?',
            descAr: 'يمكنك بسهولة تقديم طلب عبر الاستمارة المباشرة أو النقر على زر واتساب وسيقوم فريق المبيعات بتزويدك بملف تفصيلي خلال دقائق.',
            descEn: 'Simply submit your inquiry through the direct form or WhatsApp button to receive an itemized proposal.'
          },
          {
            titleAr: 'هل يمكن تخصيص الباقات والخدمات حسب ميزانيتنا؟',
            titleEn: 'Can services and packages be customized to our budget?',
            descAr: 'نعم بالتأكيد، كافة الخدمات قابلة للتعديل والتخصيص بما يوافق متطلبات مشروعك وجدولك الزمني.',
            descEn: 'Yes, all packages can be dynamically scoped to align with your project scale and deadlines.'
          },
          {
            titleAr: 'ما هي مدة الاستجابة للطلبات الواردة؟',
            titleEn: 'What is the standard response SLA?',
            descAr: 'يتم فحص وتأكيد جميع الطلبات الواردة في لوحة التحكم وتعيين مسؤول متابعة في أقل من ساعة عمل.',
            descEn: 'All incoming submissions are processed in the dashboard within one business hour.'
          }
        ]
      }
    },
    {
      type: 'cta',
      variant: 'banner',
      settings: {
        badgeAr: 'ابدأ الآن',
        badgeEn: 'Take Action',
        titleAr: 'جاهز لبدء مشروعك القادم بأعلى معايير الجودة؟',
        titleEn: 'Ready To Accelerate Your Next Venture?',
        subtitleAr: 'تواصل مع فريقنا اليوم واحصل على استشارة مبدئية مجانية ومقايسة مخصصة لنشاطك.',
        subtitleEn: 'Connect with our specialists today for a preliminary consultation and custom scope.',
        buttonTextAr: 'تواصل عبر واتساب مباشرة',
        buttonTextEn: 'Instant WhatsApp Chat',
        buttonUrl: 'https://wa.me/201017799042',
        secondaryButtonTextAr: 'تقديم طلب عبر الموقع',
        secondaryButtonTextEn: 'Submit Online Brief',
        secondaryButtonUrl: '#contact'
      }
    }
  ];

  defaultSections.forEach((sec, idx) => {
    const secId = `sec-${pageId}-${idx + 1}`;
    // Save to custom_cms_sections
    try {
      execute(
        `INSERT OR REPLACE INTO custom_cms_sections (id, page_id, section_type, section_variant, settings_json, sort_order, active, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP)`,
        [secId, pageId, sec.type, sec.variant, JSON.stringify(sec.settings), (idx + 1) * 10]
      );
    } catch (e) {}

    // Also attempt legacy page_sections if applicable
    try {
      execute(
        `INSERT OR REPLACE INTO page_sections (id, page_id, section_type, section_variant, settings_json, sort_order, active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [secId, pageId, sec.type, sec.variant, JSON.stringify(sec.settings), (idx + 1) * 10]
      );
    } catch (e) {}
  });
}

// Fetch all pages for a site (including home and custom pages)
export function getSitePages(siteSlug: string): CMSPage[] {
  const site = getSiteBySlug(siteSlug);
  if (!site) return [];

  // Ensure home page exists
  getOrCreateHomePage(siteSlug);

  const customPages = query<any>(
    `SELECT p.id, p.site_slug as site_id, p.site_slug, p.route_key, p.layout_variant, p.status, p.sort_order, p.revision, p.updated_at,
            p.title_ar, p.seo_title_ar, p.seo_desc_ar,
            p.title_en, p.seo_title_en, p.seo_desc_en,
            (SELECT count(*) FROM custom_cms_sections WHERE page_id = p.id) as sections_count
     FROM custom_cms_pages p
     WHERE p.site_slug = ?
     ORDER BY p.route_key = '/' DESC, p.sort_order ASC, p.updated_at DESC`,
    [siteSlug]
  );

  let legacyPages: any[] = [];
  try {
    legacyPages = query<any>(
      `SELECT p.id, p.site_id, s.slug as site_slug, p.route_key, p.layout_variant, p.status, p.sort_order, p.revision, p.updated_at,
              car.title as title_ar, car.seo_title as seo_title_ar, car.seo_description as seo_desc_ar,
              cen.title as title_en, cen.seo_title as seo_title_en, cen.seo_description as seo_desc_en,
              (SELECT count(*) FROM page_sections WHERE page_id = p.id) as sections_count
       FROM site_pages p
       JOIN demo_sites s ON s.id = p.site_id
       LEFT JOIN localized_content car ON car.site_id = p.site_id AND car.owner_type = 'page' AND car.owner_id = p.id AND car.locale = 'ar'
       LEFT JOIN localized_content cen ON cen.site_id = p.site_id AND cen.owner_type = 'page' AND cen.owner_id = p.id AND cen.locale = 'en'
       WHERE s.slug = ?
       ORDER BY p.route_key = '/' DESC, p.sort_order ASC, p.updated_at DESC`,
      [siteSlug]
    );
  } catch (e) {}

  const seenRoutes = new Set<string>();
  const all: CMSPage[] = [];

  for (const p of [...customPages, ...legacyPages]) {
    if (seenRoutes.has(p.route_key)) continue;
    seenRoutes.add(p.route_key);
    all.push({
      ...p,
      is_custom: p.route_key !== '/',
      title_ar: p.title_ar || (p.route_key === '/' ? 'الرئيسية' : p.route_key.replace('/p/', '')),
      title_en: p.title_en || (p.route_key === '/' ? 'Home' : p.route_key.replace('/p/', '')),
      seo_title_ar: p.seo_title_ar || '',
      seo_title_en: p.seo_title_en || '',
      seo_desc_ar: p.seo_desc_ar || '',
      seo_desc_en: p.seo_desc_en || '',
      sections_count: p.sections_count || 0
    });
  }

  return all;
}

// Fetch single page by route key
export function getPageByRouteKey(siteSlug: string, routeKey: string): { page: CMSPage; sections: CMSSection[] } | null {
  const site = getSiteBySlug(siteSlug);
  if (!site) return null;

  if (routeKey === '/') {
    getOrCreateHomePage(siteSlug);
  }

  // Check custom_cms_pages first
  const cp = queryOne<any>(
    `SELECT p.id, p.site_slug as site_id, p.site_slug, p.route_key, p.layout_variant, p.status, p.sort_order, p.revision, p.updated_at,
            p.title_ar, p.seo_title_ar, p.seo_desc_ar,
            p.title_en, p.seo_title_en, p.seo_desc_en
     FROM custom_cms_pages p
     WHERE p.site_slug = ? AND p.route_key = ?`,
    [siteSlug, routeKey]
  );

  if (cp) {
    let sections = query<any>(
      `SELECT id, page_id, section_type, section_variant, settings_json, sort_order, active
       FROM custom_cms_sections
       WHERE page_id = ?
       ORDER BY sort_order ASC`,
      [cp.id]
    ).map(s => ({
      id: s.id,
      page_id: s.page_id,
      section_type: s.section_type,
      section_variant: s.section_variant,
      sort_order: s.sort_order,
      active: s.active,
      settings: JSON.parse(s.settings_json || '{}') as CMSSectionSettings
    }));

    if (sections.length === 0 && routeKey === '/') {
      seedDefaultSectionsForPage(cp.id, siteSlug, site.name_ar, site.name_en);
      sections = query<any>(
        `SELECT id, page_id, section_type, section_variant, settings_json, sort_order, active
         FROM custom_cms_sections
         WHERE page_id = ?
         ORDER BY sort_order ASC`,
        [cp.id]
      ).map(s => ({
        id: s.id,
        page_id: s.page_id,
        section_type: s.section_type,
        section_variant: s.section_variant,
        sort_order: s.sort_order,
        active: s.active,
        settings: JSON.parse(s.settings_json || '{}') as CMSSectionSettings
      }));
    }

    const page: CMSPage = {
      ...cp,
      is_custom: cp.route_key !== '/',
      title_ar: cp.title_ar || (cp.route_key === '/' ? 'الرئيسية' : cp.route_key),
      title_en: cp.title_en || (cp.route_key === '/' ? 'Home' : cp.route_key),
      seo_title_ar: cp.seo_title_ar || '',
      seo_title_en: cp.seo_title_en || '',
      seo_desc_ar: cp.seo_desc_ar || '',
      seo_desc_en: cp.seo_desc_en || '',
      sections_count: sections.length
    };

    return { page, sections };
  }

  // Check legacy site_pages
  try {
    const lp = queryOne<any>(
      `SELECT p.id, p.site_id, s.slug as site_slug, p.route_key, p.layout_variant, p.status, p.sort_order, p.revision, p.updated_at,
              car.title as title_ar, car.seo_title as seo_title_ar, car.seo_description as seo_desc_ar,
              cen.title as title_en, cen.seo_title as seo_title_en, cen.seo_description as seo_desc_en
       FROM site_pages p
       JOIN demo_sites s ON s.id = p.site_id
       LEFT JOIN localized_content car ON car.site_id = p.site_id AND car.owner_type = 'page' AND car.owner_id = p.id AND car.locale = 'ar'
       LEFT JOIN localized_content cen ON cen.site_id = p.site_id AND cen.owner_type = 'page' AND cen.owner_id = p.id AND cen.locale = 'en'
       WHERE s.slug = ? AND p.route_key = ?`,
      [siteSlug, routeKey]
    );

    if (lp) {
      const sections = query<any>(
        `SELECT id, page_id, section_type, section_variant, settings_json, sort_order, active
         FROM page_sections
         WHERE page_id = ?
         ORDER BY sort_order ASC`,
        [lp.id]
      ).map(s => ({
        id: s.id,
        page_id: s.page_id,
        section_type: s.section_type,
        section_variant: s.section_variant,
        sort_order: s.sort_order,
        active: s.active,
        settings: JSON.parse(s.settings_json || '{}') as CMSSectionSettings
      }));

      const page: CMSPage = {
        ...lp,
        is_custom: lp.route_key !== '/',
        title_ar: lp.title_ar || (lp.route_key === '/' ? 'الرئيسية' : lp.route_key),
        title_en: lp.title_en || (lp.route_key === '/' ? 'Home' : lp.route_key),
        seo_title_ar: lp.seo_title_ar || '',
        seo_title_en: lp.seo_title_en || '',
        seo_desc_ar: lp.seo_desc_ar || '',
        seo_desc_en: lp.seo_desc_en || '',
        sections_count: sections.length
      };

      return { page, sections };
    }
  } catch (e) {}

  return null;
}

export function getPublishedCmsPage(siteSlug: string, routeKey: string): { page: CMSPage; sections: CMSSection[] } | null {
  const row = queryOne<{ payload: string | null }>(
    `SELECT h.payload FROM custom_cms_pages p
     LEFT JOIN cms_publications h ON h.page_id = p.id AND p.status = 'published'
     WHERE p.site_slug = ? AND p.route_key = ?
     ORDER BY h.revision DESC LIMIT 1`, [siteSlug, routeKey],
  );
  if (row) return row.payload ? JSON.parse(row.payload) : null;
  const fallback = getPageByRouteKey(siteSlug, routeKey);
  return fallback?.page.status === 'published' ? fallback : null;
}

export function inCmsTransaction<T>(write: () => T): T {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = write();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function getPublishedNativeHome(siteSlug: string): { page: CMSPage; sections: CMSSection[] } | null {
  const row = queryOne<{ payload: string }>(
    'SELECT payload FROM cms_native_home_publications WHERE site_slug=? AND visible=1', [siteSlug],
  );
  return row ? JSON.parse(row.payload) : null;
}

export function writeNativeHomePublication(siteSlug: string, pageId: string, publish: boolean) {
  return inCmsTransaction(() => {
    const content = getPageByRouteKey(siteSlug, '/');
    if (!content || content.page.id !== pageId) return false;
    if (!publish) {
      execute('UPDATE cms_native_home_publications SET visible=0 WHERE site_slug=?', [siteSlug]);
      return true;
    }
    const sections = content.sections.filter(section =>
      section.active !== 0 && ['hero', 'features', 'split', 'faq', 'cta'].includes(section.section_type),
    );
    execute(
      'INSERT INTO cms_native_home_publications(site_slug,payload,visible) VALUES (?,?,1) ' +
      'ON CONFLICT(site_slug) DO UPDATE SET payload=excluded.payload, visible=1, published_at=CURRENT_TIMESTAMP',
      [siteSlug, JSON.stringify({ page: content.page, sections })],
    );
    return true;
  });
}

function recordPublication(pageId: string) {
  execute(
    `INSERT INTO cms_publications(page_id, revision, payload)
     SELECT id, revision, payload FROM cms_page_documents WHERE id = ?`, [pageId],
  );
}

export function getCmsPublicationHistory(siteSlug: string, pageId: string) {
  return query<{ revision: number; published_at: string }>(
    `SELECT h.revision, h.published_at FROM cms_publications h
     JOIN custom_cms_pages p ON p.id = h.page_id
     WHERE p.site_slug = ? AND p.id = ? ORDER BY h.revision DESC`, [siteSlug, pageId],
  );
}

export function restoreCmsPublication(siteSlug: string, pageId: string, revision: number) {
  return inCmsTransaction(() => {
    const source = queryOne<{ payload: string }>(
      `SELECT h.payload FROM cms_publications h JOIN custom_cms_pages p ON p.id = h.page_id
       WHERE p.site_slug = ? AND p.id = ? AND h.revision = ?`, [siteSlug, pageId, revision],
    );
    if (!source) return false;
    execute(
      `UPDATE custom_cms_pages SET status='published', revision=revision+1, updated_at=CURRENT_TIMESTAMP
       WHERE site_slug=? AND id=?`, [siteSlug, pageId],
    );
    execute(
      `INSERT INTO cms_publications(page_id, revision, payload)
       SELECT id, revision, json_set(?, '$.page.revision', revision, '$.page.updated_at', updated_at)
       FROM custom_cms_pages WHERE site_slug=? AND id=?`, [source.payload, siteSlug, pageId],
    );
    return true;
  });
}

// Create a custom page
export function createCustomPage(siteSlug: string, data: {
  slug: string;
  titleAr: string;
  titleEn: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescAr?: string;
  seoDescEn?: string;
  layoutVariant?: string;
  status?: 'published' | 'draft';
}) {
  const site = getSiteBySlug(siteSlug);
  if (!site) throw new Error(`Site not found: ${siteSlug}`);

  const cleanSlug = data.slug.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/^-+|-+$/g, '');
  const routeKey = `/p/${cleanSlug}`;

  const existing = queryOne<{ id: string }>(
    `SELECT id FROM custom_cms_pages WHERE site_slug = ? AND route_key = ?`,
    [siteSlug, routeKey]
  );
  if (existing) {
    throw new Error(`الصفحة ذات المسار (${routeKey}) موجودة بالفعل.`);
  }

  const pageId = `custom-page-${siteSlug}-${cleanSlug}-${Date.now().toString(36)}`;
  return inCmsTransaction(() => {
    execute(
      `INSERT INTO custom_cms_pages (id, site_slug, route_key, layout_variant, status, sort_order, revision, title_ar, title_en, seo_title_ar, seo_title_en, seo_desc_ar, seo_desc_en)
       VALUES (?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), 0) + 10 FROM custom_cms_pages WHERE site_slug = ?), 1, ?, ?, ?, ?, ?, ?)`,
      [
        pageId,
        siteSlug,
        routeKey,
        data.layoutVariant || 'default',
        data.status || 'published',
        siteSlug,
        data.titleAr,
        data.titleEn,
        data.seoTitleAr || `${data.titleAr} • ${site.name_ar}`,
        data.seoTitleEn || `${data.titleEn} • ${site.name_en}`,
        data.seoDescAr || `صفحة ${data.titleAr} على منصة ${site.name_ar}`,
        data.seoDescEn || `${data.titleEn} page on ${site.name_en}`
      ]
    );

    seedDefaultSectionsForPage(pageId, siteSlug, data.titleAr, data.titleEn);
    if (data.status !== 'draft') recordPublication(pageId);
    return { id: pageId, route_key: routeKey };
  });
}

export function siteOwnsCmsPage(siteSlug: string, pageId: string): boolean {
  const custom = queryOne<{ site_slug: string }>('SELECT site_slug FROM custom_cms_pages WHERE id = ?', [pageId]);
  if (custom) return custom.site_slug === siteSlug;
  return Boolean(queryOne(`
    SELECT p.id FROM site_pages p JOIN demo_sites s ON s.id = p.site_id
    WHERE p.id = ? AND s.slug = ?
  `, [pageId, siteSlug]));
}

// Update custom page metadata
export function updateCustomPage(pageId: string, data: {
  titleAr?: string;
  titleEn?: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescAr?: string;
  seoDescEn?: string;
  status?: 'published' | 'draft';
  layoutVariant?: string;
}) {
  const customPage = queryOne<{ id: string }>(`SELECT id FROM custom_cms_pages WHERE id = ?`, [pageId]);
  if (customPage) {
    return inCmsTransaction(() => {
      execute(
        `UPDATE custom_cms_pages
         SET status = COALESCE(?, status),
             layout_variant = COALESCE(?, layout_variant),
             title_ar = COALESCE(?, title_ar),
             title_en = COALESCE(?, title_en),
             seo_title_ar = COALESCE(?, seo_title_ar),
             seo_title_en = COALESCE(?, seo_title_en),
             seo_desc_ar = COALESCE(?, seo_desc_ar),
             seo_desc_en = COALESCE(?, seo_desc_en),
             revision = revision + 1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          data.status ?? null,
          data.layoutVariant ?? null,
          data.titleAr ?? null,
          data.titleEn ?? null,
          data.seoTitleAr ?? null,
          data.seoTitleEn ?? null,
          data.seoDescAr ?? null,
          data.seoDescEn ?? null,
          pageId
        ]
      );
      if (data.status === 'published') recordPublication(pageId);
      return true;
    });
  }

  // Legacy page fallback
  try {
    const legacyPage = queryOne<{ id: string; site_id: string }>(`SELECT id, site_id FROM site_pages WHERE id = ?`, [pageId]);
    if (legacyPage) {
      if (data.status || data.layoutVariant) {
        execute(
          `UPDATE site_pages
           SET status = COALESCE(?, status),
               layout_variant = COALESCE(?, layout_variant),
               revision = revision + 1,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [data.status ?? null, data.layoutVariant ?? null, pageId]
        );
      }
      if (data.titleAr || data.seoTitleAr || data.seoDescAr) {
        execute(
          `UPDATE localized_content
           SET title = COALESCE(?, title),
               seo_title = COALESCE(?, seo_title),
               seo_description = COALESCE(?, seo_description)
           WHERE site_id = ? AND owner_type = 'page' AND owner_id = ? AND locale = 'ar'`,
          [data.titleAr ?? null, data.seoTitleAr ?? null, data.seoDescAr ?? null, legacyPage.site_id, pageId]
        );
      }
      if (data.titleEn || data.seoTitleEn || data.seoDescEn) {
        execute(
          `UPDATE localized_content
           SET title = COALESCE(?, title),
               seo_title = COALESCE(?, seo_title),
               seo_description = COALESCE(?, seo_description)
           WHERE site_id = ? AND owner_type = 'page' AND owner_id = ? AND locale = 'en'`,
          [data.titleEn ?? null, data.seoTitleEn ?? null, data.seoDescEn ?? null, legacyPage.site_id, pageId]
        );
      }
      return true;
    }
  } catch (e) {}

  throw new Error(`Page not found: ${pageId}`);
}

// Delete custom page
export function deleteCustomPage(pageId: string) {
  const customPage = queryOne<{ id: string; route_key: string }>(`SELECT id, route_key FROM custom_cms_pages WHERE id = ?`, [pageId]);
  if (customPage) {
    if (customPage.route_key === '/') {
      throw new Error('لا يمكن حذف الصفحة الرئيسية.');
    }
    execute(`DELETE FROM custom_cms_sections WHERE page_id = ?`, [pageId]);
    execute(`DELETE FROM custom_cms_pages WHERE id = ?`, [pageId]);
    return true;
  }

  try {
    const legacyPage = queryOne<{ id: string; site_id: string; route_key: string }>(`SELECT id, site_id, route_key FROM site_pages WHERE id = ?`, [pageId]);
    if (legacyPage) {
      if (legacyPage.route_key === '/') {
        throw new Error('لا يمكن حذف الصفحة الرئيسية.');
      }
      execute(`DELETE FROM page_sections WHERE page_id = ?`, [pageId]);
      execute(`DELETE FROM localized_content WHERE site_id = ? AND owner_type = 'page' AND owner_id = ?`, [legacyPage.site_id, pageId]);
      execute(`DELETE FROM site_pages WHERE id = ?`, [pageId]);
      return true;
    }
  } catch (e) {}

  throw new Error(`Page not found: ${pageId}`);
}

// Save all sections for a page (reorder, edit, add, delete)
export function savePageSections(pageId: string, sections: Array<{
  id?: string;
  section_type: CMSSection['section_type'];
  section_variant?: string;
  sort_order: number;
  active: number;
  settings: CMSSectionSettings;
}>) {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    const isCustom = Boolean(queryOne('SELECT id FROM custom_cms_pages WHERE id = ?', [pageId]));
    const pageTable = isCustom ? 'custom_cms_pages' : 'site_pages';
    const sectionTable = isCustom ? 'custom_cms_sections' : 'page_sections';
    const existing = new Set(query<{ id: string }>(
      'SELECT id FROM ' + sectionTable + ' WHERE page_id = ?', [pageId],
    ).map(section => section.id));
    const persistentIds = sections.flatMap(section => section.id && !section.id.startsWith('temp-') ? [section.id] : []);
    if (new Set(persistentIds).size !== persistentIds.length || persistentIds.some(id => !existing.has(id))) {
      db.exec('ROLLBACK');
      return false;
    }

    execute('DELETE FROM ' + sectionTable + ' WHERE page_id = ?', [pageId]);
    const insert = db.prepare(
      'INSERT INTO ' + sectionTable + ' (id, page_id, section_type, section_variant, settings_json, sort_order, active) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    sections.forEach((section, index) => {
      const id = section.id && existing.has(section.id) ? section.id : 'sec-' + crypto.randomUUID();
      insert.run(id, pageId, section.section_type, section.section_variant || 'default',
        JSON.stringify(section.settings), (index + 1) * 10, section.active ?? 1);
    });
    execute('UPDATE ' + pageTable + ' SET revision = revision + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [pageId]);
    db.exec('COMMIT');
    return true;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

// -------------------------------------------------------------
// DOMAIN ITEM CRUD (Sector Inventory: Dishes, Units, Services, etc.)
// -------------------------------------------------------------

export function getSectorItems(siteSlug: string, locale: 'ar' | 'en' = 'ar'): any[] {
  try {
    if (siteSlug === 'restaurant') return getRestaurantDishes(locale);
    if (siteSlug === 'real-estate') return getPropertyUnits(locale);
    if (siteSlug === 'construction') return getProjects('construction', locale);
    if (siteSlug === 'industrial') return getCatalogItems('industrial', locale);
    if (siteSlug === 'dental') return getDentalServices(locale);
    if (siteSlug === 'ecommerce') return getCatalogItems('ecommerce', locale);
    if (siteSlug === 'portfolio') return getProjects('portfolio', locale);
    if (siteSlug === 'academy') return getAcademyCourses(locale);

    // Query portfolio_services for the other 22 verticals
    const services = query<{ id: string; slug: string; category: string; content_json: string; active: number }>(
      `SELECT id, slug, category, content_json, active FROM portfolio_services WHERE vertical_slug = ? ORDER BY id ASC`,
      [siteSlug]
    );
    if (services.length > 0) {
      return services.map(s => {
        let content: any = {};
        try { content = JSON.parse(s.content_json); } catch {}
        return {
          id: s.id,
          slug: s.slug,
          category: s.category || content.category || 'General',
          title: content.title?.[locale] || content.title?.ar || content.title?.en || s.slug,
          name_en: content.title?.en || s.slug,
          summary: content.summary?.[locale] || content.summary?.ar || content.summary?.en || '',
          summary_ar: content.summary?.ar ?? '',
          summary_en: content.summary?.en ?? '',
          price_cents: content.price_cents || 0,
          available: s.active,
          active: s.active
        };
      });
    }
  } catch (err) {
    console.error('Error fetching sector items:', err);
  }
  return [];
}

export function siteOwnsDomainItem(siteSlug: string, itemId: string): boolean {
  const legacyTables: Record<string, string> = {
    restaurant: 'restaurant_dishes',
    'real-estate': 'property_units',
    dental: 'catalog_items',
    industrial: 'catalog_items',
    ecommerce: 'catalog_items',
    construction: 'example_projects',
    portfolio: 'example_projects',
    academy: 'academy_courses',
  };
  const table = Object.hasOwn(legacyTables, siteSlug) ? legacyTables[siteSlug] : undefined;
  if (!table) return Boolean(queryOne(
    'SELECT id FROM portfolio_services WHERE vertical_slug=? AND id=?', [siteSlug, itemId],
  ));
  return Boolean(queryOne(
    'SELECT i.id FROM ' + table + ' i JOIN demo_sites s ON s.id=i.site_id WHERE s.slug=? AND i.id=?',
    [siteSlug, itemId],
  ));
}

export function updateDomainItem(siteSlug: string, itemId: string, data: {
  titleAr?: string;
  titleEn?: string;
  summaryAr?: string;
  summaryEn?: string;
  category?: string;
  priceCents?: number;
  available?: number;
  imageUrl?: string;
  status?: string;
}) {
  const site = getSiteBySlug(siteSlug);
  if (!site) throw new Error(`Site not found: ${siteSlug}`);

  // Check if item is in portfolio_services
  const existingService = queryOne<{ id: string; content_json: string; category: string; active: number }>(
    `SELECT id, content_json, category, active FROM portfolio_services WHERE id = ? AND vertical_slug = ?`,
    [itemId, siteSlug]
  );
  if (existingService) {
    let content: any = {};
    try { content = JSON.parse(existingService.content_json); } catch {}
    if (data.titleAr) content.title = { ...content.title, ar: data.titleAr };
    if (data.titleEn) content.title = { ...content.title, en: data.titleEn };
    if (data.summaryAr !== undefined) content.summary = { ...content.summary, ar: data.summaryAr };
    if (data.summaryEn !== undefined) content.summary = { ...content.summary, en: data.summaryEn };
    if (data.priceCents !== undefined) content.price_cents = data.priceCents;

    execute(
      `UPDATE portfolio_services
       SET category = COALESCE(?, category),
           active = COALESCE(?, active),
           content_json = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND vertical_slug = ?`,
      [data.category ?? null, data.available ?? null, JSON.stringify(content), itemId, siteSlug]
    );
    return true;
  }

  if (siteSlug === 'restaurant') {
    execute(
      `UPDATE restaurant_dishes
       SET category = COALESCE(?, category),
           price_cents = COALESCE(?, price_cents),
           available = COALESCE(?, available)
       WHERE id = ? AND site_id = ?`,
      [data.category ?? null, data.priceCents ?? null, data.available ?? null, itemId, site.id]
    );
  } else if (siteSlug === 'real-estate') {
    execute(
      `UPDATE property_units
       SET unit_type = COALESCE(?, unit_type),
           price_cents = COALESCE(?, price_cents),
           status = COALESCE(?, status)
       WHERE id = ? AND site_id = ?`,
      [data.category ?? null, data.priceCents ?? null, data.status ?? null, itemId, site.id]
    );
  } else if (siteSlug === 'dental' || siteSlug === 'industrial' || siteSlug === 'ecommerce') {
    execute(
      `UPDATE catalog_items
       SET item_type = COALESCE(?, item_type),
           base_price_cents = COALESCE(?, base_price_cents),
           status = COALESCE(?, status)
       WHERE id = ? AND site_id = ?`,
      [data.category ?? null, data.priceCents ?? null, data.status ?? null, itemId, site.id]
    );
  } else if (siteSlug === 'construction' || siteSlug === 'portfolio') {
    execute(
      `UPDATE example_projects
       SET project_type = COALESCE(?, project_type),
           status = COALESCE(?, status)
       WHERE id = ? AND site_id = ?`,
      [data.category ?? null, data.status ?? null, itemId, site.id]
    );
  } else if (siteSlug === 'academy') {
    execute(
      `UPDATE academy_courses
       SET track = COALESCE(?, track),
           level = COALESCE(?, level),
           status = COALESCE(?, status)
       WHERE id = ? AND site_id = ?`,
      [data.category ?? null, data.category ?? null, data.status ?? null, itemId, site.id]
    );
  }

  // Update localized title & summary for Arabic
  if (data.titleAr || data.summaryAr) {
    execute(
      `UPDATE localized_content
       SET title = COALESCE(?, title),
           summary = COALESCE(?, summary)
       WHERE site_id = ? AND owner_id = ? AND locale = 'ar'`,
      [data.titleAr ?? null, data.summaryAr ?? null, site.id, itemId]
    );
  }

  // Update localized title & summary for English
  if (data.titleEn || data.summaryEn) {
    execute(
      `UPDATE localized_content
       SET title = COALESCE(?, title),
           summary = COALESCE(?, summary)
       WHERE site_id = ? AND owner_id = ? AND locale = 'en'`,
      [data.titleEn ?? null, data.summaryEn ?? null, site.id, itemId]
    );
  }

  return true;
}

export function createDomainItem(siteSlug: string, data: {
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  category: string;
  priceCents?: number;
  imageUrl?: string;
  sku?: string;
  available?: number;
}) {
  const site = getSiteBySlug(siteSlug);
  if (!site) throw new Error(`Site not found: ${siteSlug}`);

  const normalizedTitle = (data.titleEn || data.titleAr)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/^-+|-+$/g, '');
  const cleanSlug = (siteSlug === 'wholesale' || siteSlug === 'auto-service')
    ? (normalizedTitle.length >= 3 ? normalizedTitle.slice(0, 80).replace(/-+$/g, '') : `item-${Date.now().toString(36)}`)
    : normalizedTitle || `item-${Date.now().toString(36)}`;
  const itemId = `${siteSlug}-${cleanSlug}-${Date.now().toString(36).slice(-4)}`;
  const price = data.priceCents || 0;

  // If not one of the legacy 8 sites, insert into portfolio_services
  if (!['restaurant', 'real-estate', 'dental', 'industrial', 'ecommerce', 'construction', 'portfolio', 'academy'].includes(siteSlug)) {
    const serviceId = `portfolio:${siteSlug}:${cleanSlug}`;
    const content = {
      slug: cleanSlug,
      category: data.category || 'general',
      title: { ar: data.titleAr, en: data.titleEn },
      summary: { ar: data.summaryAr, en: data.summaryEn },
      price_cents: price
    };
    execute(
      `INSERT INTO portfolio_services (id, vertical_slug, slug, category, content_json, active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serviceId, siteSlug, cleanSlug, data.category || 'general', JSON.stringify(content), data.available === 0 ? 0 : 1]
    );
    return { id: serviceId, slug: cleanSlug };
  }

  if (siteSlug === 'restaurant') {
    execute(
      `INSERT INTO restaurant_dishes (id, site_id, slug, category, price_cents, allergens_json, attributes_json, available)
       VALUES (?, ?, ?, ?, ?, '[]', '{}', 1)`,
      [itemId, site.id, cleanSlug, data.category || 'mains', price]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'restaurant_dish', ?, 'ar', ?, ?, '{}')`,
      [`lc-${itemId}-ar`, site.id, itemId, data.titleAr, data.summaryAr]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'restaurant_dish', ?, 'en', ?, ?, '{}')`,
      [`lc-${itemId}-en`, site.id, itemId, data.titleEn, data.summaryEn]
    );
  } else if (siteSlug === 'real-estate') {
    execute(
      `INSERT INTO property_units (id, site_id, development_id, slug, unit_type, price_cents, area_m2, bedrooms, bathrooms, status, attributes_json)
       VALUES (?, ?, 'dev-meridian-cove', ?, ?, ?, 180, 3, 2, 'available', '{}')`,
      [itemId, site.id, cleanSlug, data.category || 'Apartment', price]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'property_unit', ?, 'ar', ?, ?, '{}')`,
      [`lc-${itemId}-ar`, site.id, itemId, data.titleAr, data.summaryAr]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'property_unit', ?, 'en', ?, ?, '{}')`,
      [`lc-${itemId}-en`, site.id, itemId, data.titleEn, data.summaryEn]
    );
  } else if (siteSlug === 'dental' || siteSlug === 'industrial' || siteSlug === 'ecommerce') {
    execute(
      `INSERT INTO catalog_items (id, site_id, sku, slug, item_type, base_price_cents, currency, status, attributes_json)
       VALUES (?, ?, ?, ?, ?, ?, 'EGP', 'published', '{}')`,
      [itemId, site.id, data.sku || itemId.toUpperCase(), cleanSlug, data.category || 'general', price]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'catalog_item', ?, 'ar', ?, ?, '{}')`,
      [`lc-${itemId}-ar`, site.id, itemId, data.titleAr, data.summaryAr]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'catalog_item', ?, 'en', ?, ?, '{}')`,
      [`lc-${itemId}-en`, site.id, itemId, data.titleEn, data.summaryEn]
    );
  } else if (siteSlug === 'construction' || siteSlug === 'portfolio') {
    execute(
      `INSERT INTO example_projects (id, site_id, slug, project_type, city, area_m2, status, attributes_json)
       VALUES (?, ?, ?, ?, 'القاهرة', 1200, 'published', '{}')`,
      [itemId, site.id, cleanSlug, data.category || 'commercial']
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'example_project', ?, 'ar', ?, ?, '{}')`,
      [`lc-${itemId}-ar`, site.id, itemId, data.titleAr, data.summaryAr]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'example_project', ?, 'en', ?, ?, '{}')`,
      [`lc-${itemId}-en`, site.id, itemId, data.titleEn, data.summaryEn]
    );
  } else if (siteSlug === 'academy') {
    execute(
      `INSERT INTO academy_courses (id, site_id, slug, track, level, duration_weeks, price_cents, status)
       VALUES (?, ?, ?, ?, 'متقدم', 8, ?, 'published')`,
      [itemId, site.id, cleanSlug, data.category || 'Full-Stack', price]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'academy_course', ?, 'ar', ?, ?, '{}')`,
      [`lc-${itemId}-ar`, site.id, itemId, data.titleAr, data.summaryAr]
    );
    execute(
      `INSERT INTO localized_content (id, site_id, owner_type, owner_id, locale, title, summary, body_json)
       VALUES (?, ?, 'academy_course', ?, 'en', ?, ?, '{}')`,
      [`lc-${itemId}-en`, site.id, itemId, data.titleEn, data.summaryEn]
    );
  }

  return { id: itemId, slug: cleanSlug };
}

export function deleteDomainItem(siteSlug: string, itemId: string) {
  const site = getSiteBySlug(siteSlug);
  if (!site) throw new Error(`Site not found: ${siteSlug}`);

  execute(`DELETE FROM portfolio_services WHERE id = ? AND vertical_slug = ?`, [itemId, siteSlug]);

  if (siteSlug === 'restaurant') {
    execute(`DELETE FROM restaurant_dishes WHERE id = ? AND site_id = ?`, [itemId, site.id]);
  } else if (siteSlug === 'real-estate') {
    execute(`DELETE FROM property_units WHERE id = ? AND site_id = ?`, [itemId, site.id]);
  } else if (siteSlug === 'dental' || siteSlug === 'industrial' || siteSlug === 'ecommerce') {
    execute(`DELETE FROM catalog_items WHERE id = ? AND site_id = ?`, [itemId, site.id]);
  } else if (siteSlug === 'construction' || siteSlug === 'portfolio') {
    execute(`DELETE FROM example_projects WHERE id = ? AND site_id = ?`, [itemId, site.id]);
  } else if (siteSlug === 'academy') {
    execute(`DELETE FROM academy_courses WHERE id = ? AND site_id = ?`, [itemId, site.id]);
  }

  execute(`DELETE FROM localized_content WHERE site_id = ? AND owner_id = ?`, [site.id, itemId]);
  return true;
}

