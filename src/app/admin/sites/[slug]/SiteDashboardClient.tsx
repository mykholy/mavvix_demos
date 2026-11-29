'use client';

import { CmsPublishingControls } from './CmsPublishingControls';
import { useState } from 'react';
import Link from 'next/link';
import {
  Layers,
  Inbox,
  Database,
  ShieldCheck,
  Building2,
  Factory,
  Home,
  HeartPulse,
  ShoppingBag,
  Palette,
  UtensilsCrossed,
  GraduationCap,
  Wrench,
  Sparkles,
  Dumbbell,
  Scissors,
  Sparkle,
  Activity,
  Stethoscope,
  Dog,
  Baby,
  Scale,
  Calculator,
  Plane,
  Bed,
  PartyPopper,
  Trophy,
  Armchair,
  Paintbrush,
  Hammer,
  Sun,
  Truck,
  Users,
  Package,
  Phone,
  MapPin,
  Type,
  Image as ImageIcon,
  Maximize2,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Clock,
  Printer,
  MessageCircle,
  Mail,
  ExternalLink,
  Settings,
  Search,
  Globe,
  Sliders,
  FileText,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Copy,
  Check,
  X,
  Share2,
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Zap,
  HelpCircle,
  Layout,
  FilePlus,
  Send
} from 'lucide-react';
import type { SiteRecord } from '@/lib/db/repositories';
import type { CMSPage, CMSSection, CMSSectionSettings } from '@/lib/db/cms';

interface Props {
  site: SiteRecord;
  submissions: any[];
  sectorItems: any[];
  routes: string[];
  adminUser: { id: string; email: string; role: string };
  initialPages?: CMSPage[];
  initialHomeSections?: CMSSection[];
}

const SECTOR_ICONS: Record<string, any> = {
  construction: Building2,
  industrial: Factory,
  'real-estate': Home,
  dental: HeartPulse,
  ecommerce: ShoppingBag,
  portfolio: Palette,
  restaurant: UtensilsCrossed,
  academy: GraduationCap,
  'auto-service': Wrench,
  'car-detailing': Sparkles,
  fitness: Dumbbell,
  'salon-spa': Scissors,
  'skin-clinic': Sparkle,
  physiotherapy: Activity,
  'diagnostics-lab': Stethoscope,
  veterinary: Dog,
  nursery: Baby,
  'law-firm': Scale,
  accounting: Calculator,
  'travel-agency': Plane,
  'boutique-hotel': Bed,
  events: PartyPopper,
  'sports-venues': Trophy,
  furniture: Armchair,
  'interiors-kitchens': Paintbrush,
  'home-maintenance': Hammer,
  'solar-energy': Sun,
  logistics: Truck,
  recruitment: Users,
  wholesale: Package,
};

const SECTOR_COLORS: Record<string, string> = {
  construction: '#D26A3B',
  industrial: '#C38D32',
  'real-estate': '#A8764F',
  dental: '#519C84',
  ecommerce: '#B7806A',
  portfolio: '#CCFF00',
  restaurant: '#BA5C34',
  academy: '#EF6A55',
  'auto-service': '#FB6935',
  'car-detailing': '#4CCBF4',
  fitness: '#8F63FF',
  'salon-spa': '#E0A8A5',
  'skin-clinic': '#B7A3DA',
  physiotherapy: '#79C9C1',
  'diagnostics-lab': '#60B6EF',
  veterinary: '#F3B98E',
  nursery: '#F5C04E',
  'law-firm': '#B79B6A',
  accounting: '#50C2C3',
  'travel-agency': '#E0AB6A',
  'boutique-hotel': '#CBA676',
  events: '#DCB8A6',
  'sports-venues': '#E6A04A',
  furniture: '#C89B65',
  'interiors-kitchens': '#B9866B',
  'home-maintenance': '#F7B347',
  'solar-energy': '#C7DA59',
  logistics: '#F08A4B',
  recruitment: '#73A6D9',
  wholesale: '#EE8766',
};

const THEME_PRESETS = [
  { nameAr: 'برونزي وترابي (مقاولات وعقارات)', nameEn: 'Terracotta Bronze', primary: '#D26A3B', secondary: '#162327', surface: '#080E1A', glow: '#D26A3B40' },
  { nameAr: 'عنبر وملكي ذهبي (فنادق وضيافة)', nameEn: 'Royal Amber Gold', primary: '#DE9E37', secondary: '#1C1917', surface: '#0C0A09', glow: '#DE9E3740' },
  { nameAr: 'زمردي سريري (صحة وعيادات)', nameEn: 'Clinical Emerald', primary: '#2A8E7D', secondary: '#111C1A', surface: '#060F0D', glow: '#2A8E7D40' },
  { nameAr: 'ياقوت أزرق سيبراني (تكنولوجيا)', nameEn: 'Cyber Sapphire', primary: '#1667F5', secondary: '#0F172A', surface: '#020617', glow: '#1667F540' },
  { nameAr: 'لايم نيون فائق (رياضة وجيم)', nameEn: 'Volt Lime Neon', primary: '#CCFF00', secondary: '#1A1D20', surface: '#0A0D10', glow: '#CCFF0040' },
  { nameAr: 'وردي مخملي ناعم (تجميل وسبا)', nameEn: 'Velvet Rose Quartz', primary: '#E0A8A5', secondary: '#261B22', surface: '#140D12', glow: '#E0A8A540' },
  { nameAr: 'خشب إسبريسو دافئ (مطاعم وأثاث)', nameEn: 'Espresso Walnut', primary: '#C89B65', secondary: '#241E19', surface: '#120E0A', glow: '#C89B6540' },
  { nameAr: 'فولاذي تنفيذي (محاماة ومحاسبة)', nameEn: 'Executive Slate', primary: '#B79B6A', secondary: '#1E293B', surface: '#0F172A', glow: '#B79B6A40' },
];

const ARABIC_FONTS = [
  { id: 'Cairo', name: 'Cairo (القاهرة) — متوازن وهندسي قياسي' },
  { id: 'Tajawal', name: 'Tajawal (تجوال) — عصري وناعم للقراءة' },
  { id: 'IBM Plex Sans Arabic', name: 'IBM Plex Sans Arabic — تقني ومؤسسي صارم' },
  { id: 'Readex Pro', name: 'Readex Pro — تصميم ريادي حديث' },
  { id: 'Almarai', name: 'Almarai (المراعي) — واضح وسهل القراءة' },
  { id: 'Alexandria', name: 'Alexandria (الإسكندرية) — فخم للشاشات الحديثة' },
];

const ENGLISH_FONTS = [
  { id: 'Plus Jakarta Sans', name: 'Plus Jakarta Sans — عصري ورفيع المستوى' },
  { id: 'Inter', name: 'Inter — عالمي ونظيف للواجهات' },
  { id: 'Outfit', name: 'Outfit — هندسي وفاخر للعلامات' },
  { id: 'Playfair Display', name: 'Playfair Display — كلاسيكي وفخم للعقارات والضيافة' },
  { id: 'Space Grotesk', name: 'Space Grotesk — تقني ومستقبلي للصناعة' },
];

export function SiteDashboardClient({
  site,
  submissions: initialSubmissions,
  sectorItems: initialSectorItems,
  routes,
  adminUser,
  initialPages = [],
  initialHomeSections = [],
}: Props) {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [activeTab, setActiveTab] = useState<'overview' | 'builder' | 'pages' | 'catalog' | 'submissions' | 'settings' | 'routes'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('tab') as any;
      if (['overview', 'builder', 'pages', 'catalog', 'submissions', 'settings', 'routes'].includes(t)) {
        return t;
      }
    }
    return 'overview';
  });
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [selectedSub, setSelectedSub] = useState<any | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [settingsError, setSettingsError] = useState("");

  // Settings state
  const rawTheme = typeof site.theme_json === 'string' ? JSON.parse(site.theme_json || '{}') : (site.theme_json || {});
  const [siteNameAr, setSiteNameAr] = useState(site.name_ar || '');
  const [siteNameEn, setSiteNameEn] = useState(site.name_en || '');
  const [metaTitleAr, setMetaTitleAr] = useState(rawTheme.metaTitleAr || `${site.name_ar} • المنصة الرقمية المعتمدة`);
  const [metaTitleEn, setMetaTitleEn] = useState(rawTheme.metaTitleEn || `${site.name_en} • Enterprise Platform`);
  const [metaDescAr, setMetaDescAr] = useState(rawTheme.metaDescAr || rawTheme.hero || 'تصفح أحدث المشروعات والعروض مع تفاصيل المواصفات الفنية والتنفيذية.');
  const [metaDescEn, setMetaDescEn] = useState(rawTheme.metaDescEn || 'Discover verified specifications, pricing models, and commercial deliverables.');
  const [contactPhone, setContactPhone] = useState(rawTheme.contactPhone || '');
  const [contactWhatsapp, setContactWhatsapp] = useState(rawTheme.contactWhatsapp || '');
  const [contactEmail, setContactEmail] = useState(rawTheme.contactEmail || '');
  const [contactAddressAr, setContactAddressAr] = useState(rawTheme.contactAddressAr || '');
  const [contactAddressEn, setContactAddressEn] = useState(rawTheme.contactAddressEn || '');

  // Branding: Logo & Favicon
  const [logoMode, setLogoMode] = useState<'text' | 'image'>(rawTheme.logoMode || 'text');
  const [logoUrl, setLogoUrl] = useState(rawTheme.logoUrl || '');
  const [logoTextAr, setLogoTextAr] = useState(rawTheme.logoTextAr || site.name_ar || '');
  const [logoTextEn, setLogoTextEn] = useState(rawTheme.logoTextEn || site.name_en || '');
  const [logoSubtitleAr, setLogoSubtitleAr] = useState(rawTheme.logoSubtitleAr || 'المنصة الرقمية المعتمدة');
  const [logoSubtitleEn, setLogoSubtitleEn] = useState(rawTheme.logoSubtitleEn || 'Official Digital Platform');
  const [faviconUrl, setFaviconUrl] = useState(rawTheme.faviconUrl || '');

  // Colors & Visual Palette Engine
  const defaultAccent = SECTOR_COLORS[site.slug] || '#1667F5';
  const [primaryColor, setPrimaryColor] = useState(rawTheme.primaryColor || defaultAccent);
  const [secondaryColor, setSecondaryColor] = useState(rawTheme.secondaryColor || '#0B111E');
  const [surfaceColor, setSurfaceColor] = useState(rawTheme.surfaceColor || '#050811');
  const [glowColor, setGlowColor] = useState(rawTheme.glowColor || `${defaultAccent}33`);

  // Typography Engine
  const [fontFamilyAr, setFontFamilyAr] = useState(rawTheme.fontFamilyAr || 'Cairo');
  const [fontFamilyEn, setFontFamilyEn] = useState(rawTheme.fontFamilyEn || 'Plus Jakarta Sans');

  // Social Channels
  const [socialInstagram, setSocialInstagram] = useState(rawTheme.socialInstagram || '');
  const [socialLinkedin, setSocialLinkedin] = useState(rawTheme.socialLinkedin || '');
  const [socialTwitter, setSocialTwitter] = useState(rawTheme.socialTwitter || '');
  const [socialFacebook, setSocialFacebook] = useState(rawTheme.socialFacebook || '');

  // Top Announcement Banner
  const [announcementActive, setAnnouncementActive] = useState(Boolean(rawTheme.announcementActive));
  const [announcementTextAr, setAnnouncementTextAr] = useState(rawTheme.announcementTextAr || '🎉 احصل على استشارة مجانية ودراسة جدوى فنية لمشروعك الآن');
  const [announcementTextEn, setAnnouncementTextEn] = useState(rawTheme.announcementTextEn || '🎉 Get a complimentary technical consultation and project feasibility study today');
  const [announcementUrl, setAnnouncementUrl] = useState(rawTheme.announcementUrl || `/${lang}/preview/${site.slug}#contact`);

  // Sub-tabs inside Settings Studio
  const [settingsSubTab, setSettingsSubTab] = useState<'theme' | 'logo' | 'typography' | 'announcement' | 'contact' | 'seo'>('theme');

  // -------------------------------------------------------------
  // SECTOR INVENTORY CRUD STATE
  // -------------------------------------------------------------
  const isWholesale = site.slug === 'wholesale';
  const [items, setItems] = useState<any[]>(initialSectorItems);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [itemSaveError, setItemSaveError] = useState(false);

  // -------------------------------------------------------------
  // PAGES & BUILDER STATE
  // -------------------------------------------------------------
  const [pages, setPages] = useState<CMSPage[]>(initialPages);
  const [selectedPageId, setSelectedPageId] = useState<string>(
    initialPages.find(p => p.route_key === '/')?.id || initialPages[0]?.id || ''
  );
  const [sections, setSections] = useState<CMSSection[]>(initialHomeSections);
  const [editingSection, setEditingSection] = useState<CMSSection | null>(null);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [savingSections, setSavingSections] = useState(false);
  const [sectionSaveFeedback, setSectionSaveFeedback] = useState(false);

  // Custom Page Creator modal
  const [showPageModal, setShowPageModal] = useState(false);
  const [editingPage, setEditingPage] = useState<CMSPage | null>(null);
  const [pageForm, setPageForm] = useState({
    slug: '',
    titleAr: '',
    titleEn: '',
    seoTitleAr: '',
    seoTitleEn: '',
    seoDescAr: '',
    seoDescEn: '',
    status: 'draft' as 'published' | 'draft'
  });
  const [savingPage, setSavingPage] = useState(false);

  const isAr = lang === 'ar';
  const Icon = SECTOR_ICONS[site.slug] || Layers;
  const brandColor = SECTOR_COLORS[site.slug] || '#1667F5';

  // Submissions calculation
  const totalSubmissions = submissions.length;
  const pendingSubmissions = submissions.filter(s => s.status === 'pending').length;
  const reviewedSubmissions = submissions.filter(s => s.status === 'reviewed' || s.status === 'approved').length;
  const reviewedRate = totalSubmissions > 0 ? Math.round((reviewedSubmissions / totalSubmissions) * 100) : 100;

  // Approximate pipeline value (EGP)
  let estimatedValue = 0;
  submissions.forEach(s => {
    const p = s.payload || {};
    if (p.total_egp) estimatedValue += Number(p.total_egp);
    else if (p.estimated_budget_egp) estimatedValue += Number(p.estimated_budget_egp);
    else if (p.grand_total_cents) estimatedValue += Number(p.grand_total_cents) / 100;
    else estimatedValue += 3500;
  });

  const filteredSubmissions = statusFilter === 'all'
    ? submissions
    : submissions.filter(s => s.status === statusFilter);

  // Status updater
  async function updateStatus(id: string, newStatus: string) {
    try {
      const res = await fetch('/api/admin/submissions/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setSubmissions(prev =>
          prev.map(s => (s.id === id ? { ...s, status: newStatus } : s))
        );
        if (selectedSub && selectedSub.id === id) {
          setSelectedSub({ ...selectedSub, status: newStatus });
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Settings saver
  async function handleSaveSettings() {
    setSavingSettings(true);
    setSaveSuccess(false);
    setSettingsError("");
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameAr: siteNameAr,
          nameEn: siteNameEn,
          themeUpdates: {
            metaTitleAr,
            metaTitleEn,
            metaDescAr,
            metaDescEn,
            contactPhone,
            contactWhatsapp,
            contactEmail,
            contactAddressAr,
            contactAddressEn,
            logoMode,
            logoUrl,
            logoTextAr,
            logoTextEn,
            logoSubtitleAr,
            logoSubtitleEn,
            faviconUrl,
            primaryColor,
            secondaryColor,
            surfaceColor,
            glowColor,
            fontFamilyAr,
            fontFamilyEn,
            socialInstagram,
            socialLinkedin,
            socialTwitter,
            socialFacebook,
            announcementActive,
            announcementTextAr,
            announcementTextEn,
            announcementUrl,
          },
        }),
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);
      } else {
        setSettingsError(res.status === 422
          ? (isAr ? 'راجع الحقول والروابط والألوان قبل الحفظ.' : 'Check the settings fields, links and colors before saving.')
          : (isAr ? 'تعذر حفظ الإعدادات. حاول مرة أخرى.' : 'Could not save settings. Try again.'));
      }
    } catch {
      setSettingsError(isAr ? 'تعذر الاتصال بالخادم. حاول مرة أخرى.' : 'Could not reach the server. Try again.');
    } finally {
      setSavingSettings(false);
    }
  }

  // -------------------------------------------------------------
  // SECTOR ITEMS CRUD HANDLERS
  // -------------------------------------------------------------
  function handleOpenCreateItem() {
    setIsNewItem(true);
    setEditingItem({
      id: '',
      title: '',
      name_en: '',
      summary: '',
      summary_en: '',
      available: 1,
      category: 'general',
      price_cents: 10000,
      image_url: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80',
      status: 'active'
    });
  }

  function handleOpenEditItem(item: any) {
    setIsNewItem(false);
    setEditingItem({
      ...item,
      title: item.title || item.name || item.name_ar || '',
      name_en: item.name_en || item.slug || '',
      summary: item.summary_ar ?? (item.summary || item.description || ''),
      summary_en: item.summary_en || '',
      category: item.category || item.unit_type || item.project_type || 'general',
      price_cents: item.price_cents || item.example_price_cents || item.base_price_cents || 0,
    });
  }

  async function handleSaveItem() {
    if (!editingItem) return;
    setItemSaveError(false);
    setSavingItem(true);
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isNewItem ? 'create' : 'update',
          itemId: editingItem.id,
          itemData: {
            titleAr: editingItem.title,
            titleEn: editingItem.name_en || editingItem.title,
            summaryAr: editingItem.summary,
            summaryEn: isWholesale ? editingItem.summary_en : (editingItem.summary_en || editingItem.summary),
            category: editingItem.category,
            priceCents: isWholesale ? undefined : Number(editingItem.price_cents),
            available: isWholesale ? editingItem.available : undefined,
            status: editingItem.status || 'published'
          }
        })
      });

      if (res.ok) {
        if (isNewItem) {
          const { item } = await res.json();
          setItems(prev => [
            {
              ...editingItem,
              id: item.id,
              slug: item.slug,
              price_cents: Number(editingItem.price_cents)
            },
            ...prev
          ]);
        } else {
          setItems(prev =>
            prev.map(it => (it.id === editingItem.id ? { ...it, ...editingItem, price_cents: Number(editingItem.price_cents) } : it))
          );
        }
        setEditingItem(null);
      } else {
        setItemSaveError(true);
      }
    } catch {
      setItemSaveError(true);
    } finally {
      setSavingItem(false);
    }
  }

  async function handleDeleteItem(itemId: string) {
    if (!confirm(isAr ? 'هل أنت متأكد من حذف هذا العنصر نهائياً؟' : 'Are you sure you want to permanently delete this item?')) return;
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', itemId })
      });
      if (res.ok) {
        setItems(prev => prev.filter(it => it.id !== itemId));
      }
    } catch (err) {
      console.error('Error deleting item:', err);
    }
  }

  // -------------------------------------------------------------
  // SECTIONS & BUILDER HANDLERS
  // -------------------------------------------------------------
  async function loadSectionsForPage(page: CMSPage) {
    setSelectedPageId(page.id);
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/sections?routeKey=${encodeURIComponent(page.route_key)}`);
      if (res.ok) {
        const data = await res.json();
        setSections(data.sections || []);
      }
    } catch (err) {
      console.error('Error loading sections:', err);
    }
  }

  function handleMoveSection(index: number, direction: 'up' | 'down') {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    newSections.forEach((s, idx) => {
      s.sort_order = (idx + 1) * 10;
    });

    setSections(newSections);
  }

  function handleToggleSectionActive(secId: string) {
    setSections(prev =>
      prev.map(s => (s.id === secId ? { ...s, active: s.active === 1 ? 0 : 1 } : s))
    );
  }

  function handleDeleteSection(secId: string) {
    if (!confirm(isAr ? 'هل تريد حذف هذا السكشن؟' : 'Remove this section?')) return;
    setSections(prev => prev.filter(s => s.id !== secId));
  }

  function handleAddSectionPreset(type: CMSSection['section_type']) {
    const newSec: CMSSection = {
      id: `temp-${Date.now().toString(36)}`,
      page_id: selectedPageId,
      section_type: type,
      section_variant: 'default',
      sort_order: (sections.length + 1) * 10,
      active: 1,
      settings: {
        badgeAr: 'سكشن جديد',
        badgeEn: 'New Section',
        titleAr: type === 'hero' ? 'عنوان البانر الرئيسي' : type === 'features' ? 'مزايا وخدمات استثنائية' : 'عنوان السكشن الجديد',
        titleEn: type === 'hero' ? 'Main Impact Headline' : type === 'features' ? 'Core Capabilities' : 'New Section Headline',
        subtitleAr: 'أدخل تفاصيل ومحتوى هذا السكشن هنا ليظهر مباشرة للزوار والعملاء.',
        subtitleEn: 'Enter relevant description and copy for this section to engage visitors.',
        buttonTextAr: 'تواصل معنا',
        buttonTextEn: 'Inquire Now',
        buttonUrl: '#contact',
        styleVariant: 'accent',
        items: type === 'features' ? [
          { titleAr: 'ميزة متقدمة 1', titleEn: 'Feature One', descAr: 'تفاصيل الميزة الأولى.', descEn: 'Description of feature one.' },
          { titleAr: 'ميزة متقدمة 2', titleEn: 'Feature Two', descAr: 'تفاصيل الميزة الثانية.', descEn: 'Description of feature two.' },
          { titleAr: 'ميزة متقدمة 3', titleEn: 'Feature Three', descAr: 'تفاصيل الميزة الثالثة.', descEn: 'Description of feature three.' }
        ] : type === 'faq' ? [
          { titleAr: 'سؤال شائع 1؟', titleEn: 'Common question one?', descAr: 'إجابة واضحة وتفصيلية للسؤال.', descEn: 'Clear explanation for question one.' },
          { titleAr: 'سؤال شائع 2؟', titleEn: 'Common question two?', descAr: 'إجابة واضحة وتفصيلية للسؤال.', descEn: 'Clear explanation for question two.' }
        ] : []
      }
    };

    setSections(prev => [...prev, newSec]);
    setShowAddSectionModal(false);
    setEditingSection(newSec);
  }

  async function handleSaveSectionsToDb() {
    setSavingSections(true);
    setSectionSaveFeedback(false);
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: selectedPageId,
          sections: sections
        })
      });
      if (res.ok) {
        const savedPage = pages.find(page => page.id === selectedPageId);
        if (savedPage) await loadSectionsForPage(savedPage);
        setSectionSaveFeedback(true);
        setTimeout(() => setSectionSaveFeedback(false), 3000);
      }
    } catch (err) {
      console.error('Error saving sections:', err);
    } finally {
      setSavingSections(false);
    }
  }

  // -------------------------------------------------------------
  // CUSTOM PAGES HANDLERS
  // -------------------------------------------------------------
  async function handleCreatePage() {
    if (!pageForm.titleAr || !pageForm.slug) return;
    setSavingPage(true);
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: pageForm.slug,
          titleAr: pageForm.titleAr,
          titleEn: pageForm.titleEn || pageForm.titleAr,
          seoTitleAr: pageForm.seoTitleAr || pageForm.titleAr,
          seoTitleEn: pageForm.seoTitleEn || pageForm.titleEn,
          seoDescAr: pageForm.seoDescAr,
          seoDescEn: pageForm.seoDescEn,
          status: pageForm.status
        })
      });

      if (res.ok) {
        const pagesRes = await fetch(`/api/admin/sites/${site.slug}/pages`);
        if (pagesRes.ok) {
          const data = await pagesRes.json();
          setPages(data.pages || []);
        }
        setShowPageModal(false);
        setPageForm({ slug: '', titleAr: '', titleEn: '', seoTitleAr: '', seoTitleEn: '', seoDescAr: '', seoDescEn: '', status: 'draft' });
      }
    } catch (err) {
      console.error('Error creating page:', err);
    } finally {
      setSavingPage(false);
    }
  }

  async function handleDeletePage(pageId: string) {
    if (!confirm(isAr ? 'هل أنت متأكد من حذف هذه الصفحة وسكاشنها؟' : 'Delete this page and all its sections?')) return;
    try {
      const res = await fetch(`/api/admin/sites/${site.slug}/pages?pageId=${encodeURIComponent(pageId)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setPages(prev => prev.filter(p => p.id !== pageId));
      }
    } catch (err) {
      console.error('Error deleting page:', err);
    }
  }

  const selectedPage = pages.find(p => p.id === selectedPageId) || pages[0];

  return (
    <div className={`space-y-8 ${isAr ? 'font-arabic' : 'font-sans'}`} dir={isAr ? 'rtl' : 'ltr'}>
      {/* Top Banner / Breadcrumb */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div
          className="absolute -top-24 -end-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: brandColor }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg border border-white/10"
              style={{ backgroundColor: `${brandColor}20`, color: brandColor }}
            >
              <Icon className="w-7 h-7" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {site.slug.toUpperCase()}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مركز تحكم نشط' : 'Active Control Center'}</span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
                {isAr ? siteNameAr : siteNameEn}
              </h1>

              <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
                {isAr
                  ? `لوحة التحكم الإدارية لتعديل محتوى وسكاشن (${siteNameAr})، فحص الاستمارات، وتصدير الأوامر.`
                  : `Dedicated CMS for ${siteNameEn}: manage visual sections, custom pages, and live orders.`}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setLang(isAr ? 'en' : 'ar')}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isAr ? 'English' : 'عربي'}</span>
            </button>

            <Link
              href={`/${lang}/preview/${site.slug}`}
              target="_blank"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all border border-slate-700 flex items-center gap-2"
            >
              <span>{isAr ? 'المعاينة الحية للموقع' : 'Live Preview'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
            </Link>

            <Link
              href="/admin"
              className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-medium transition-all border border-slate-800"
            >
              {isAr ? '← كل المواقع' : '← All Sites'}
            </Link>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-800/80 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{isAr ? 'نظرة عامة والتحليلات' : 'Overview & Analytics'}</span>
          </button>

          <button
            onClick={() => setActiveTab('builder')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'builder'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                : 'text-cyan-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layout className="w-4 h-4" />
            <span>{isAr ? `منشئ السكاشن (Section Builder)` : `Visual Builder (${sections.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('pages')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'pages'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FilePlus className="w-4 h-4" />
            <span>{isAr ? `صفحات مخصصة (${pages.length})` : `Custom Pages (${pages.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'catalog'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>{isAr ? `الكتالوج والمنتجات (${items.length})` : `Inventory (${items.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('submissions')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'submissions'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>{isAr ? `سجل الطلبات (${submissions.length})` : `Submissions (${submissions.length})`}</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-black shadow-md'
                : 'text-cyan-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>{isAr ? 'الهوية والألوان و SEO' : 'Identity, Colors & SEO'}</span>
          </button>

          <button
            onClick={() => setActiveTab('routes')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'routes'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{isAr ? `المسارات (${routes.length})` : `Routes (${routes.length})`}</span>
          </button>
        </div>
      </div>

      {/* -------------------------------------------------------------
          TAB 1: OVERVIEW & ANALYTICS
      ------------------------------------------------------------- */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>{isAr ? 'إجمالي الطلبات والاستمارات' : 'Total Submissions'}</span>
                <Inbox className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{totalSubmissions}</p>
              <p className="mt-1 text-[11px] text-cyan-400 font-medium">
                {isAr ? `${pendingSubmissions} بانتظار المراجعة` : `${pendingSubmissions} awaiting review`}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>{isAr ? 'القيمة التقديرية للطلبات' : 'Pipeline Estimated Value'}</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {estimatedValue.toLocaleString()} <span className="text-xs text-slate-400 font-normal">EGP</span>
              </p>
              <p className="mt-1 text-[11px] text-emerald-400 font-medium">
                {isAr ? 'محسوبة بناءً على عروض الأسعار المسجلة' : 'Calculated from simulated quotes'}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>{isAr ? 'عناصر الكتالوج والمنتجات' : 'Inventory Items'}</span>
                <Database className="w-4 h-4 text-amber-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{items.length}</p>
              <p className="mt-1 text-[11px] text-amber-400 font-medium">
                {isAr ? 'بيانات علائقية قابلة للتعديل والإضافة' : 'Editable relational records'}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                <span>{isAr ? 'الصفحات والسكاشن النشطة' : 'Active Pages & Sections'}</span>
                <Layout className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {pages.length} <span className="text-xs text-slate-400 font-normal">{isAr ? 'صفحات' : 'pages'}</span>
              </p>
              <p className="mt-1 text-[11px] text-indigo-400 font-medium">
                {isAr ? `${sections.length} سكشن في الـ Builder` : `${sections.length} sections in Builder`}
              </p>
            </div>
          </div>

          {/* Quick Overview Summary Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-300 text-xs font-semibold border border-blue-500/20">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>{isAr ? 'منشئ السكاشن والمحتوى مفعل' : 'Visual Page Builder Ready'}</span>
              </div>
              <h2 className="text-xl font-bold text-white">
                {isAr ? 'تحكم كامل بالمحتوى، السكاشن، والصفحات المخصصة' : 'Complete Content & Layout Customization'}
              </h2>
              <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
                {isAr
                  ? 'يمكنك الآن إعادة ترتيب السكاشن، إضافة سكشن جديد من مكتبة النماذج الجاهزة، إنشاء صفحات إضافية باللغتين العربية والإنجليزية، وتعديل أسعار وبيانات المنتجات فورياً مع حفظها محلياً في SQLite.'
                  : 'Reorder sections, add presets from the component library, build custom bilingual landing pages, and edit inventory with instant SQLite persistence.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab('builder')}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-1.5"
              >
                <Layout className="w-4 h-4" />
                <span>{isAr ? 'فتح منشئ السكاشن ←' : 'Open Section Builder →'}</span>
              </button>
              <button
                onClick={() => setActiveTab('catalog')}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all border border-slate-700"
              >
                {isAr ? 'إدارة المنتجات والأسعار' : 'Manage Products'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 2: VISUAL SECTION BUILDER (BUILDER احترافي)
      ------------------------------------------------------------- */}
      {activeTab === 'builder' && (
        <div className="space-y-6">
          {/* Builder Controls Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  Visual Section Builder
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-xs text-slate-400">
                  {isAr ? `تعديل سكاشن: ${selectedPage?.title_ar}` : `Editing: ${selectedPage?.title_en}`}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">
                {isAr ? 'منشئ ومحرر السكاشن التفاعلي' : 'Visual Page & Section Manager'}
              </h2>
              <p className="text-xs text-slate-400 max-w-xl">
                {isAr
                  ? 'قم بإعادة ترتيب السكاشن بالسهمين، إخفاء/إظهار أي سكشن، تعديل النصوص والصور، أو إضافة سكشن جديد من المكتبة.'
                  : 'Reorder sections, toggle active status, edit copy and images, or insert new components from the library.'}
              </p>
            </div>

            {/* Page Picker & Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 px-2">{isAr ? 'الصفحة:' : 'Page:'}</span>
                <select
                  disabled={savingSections}
                  value={selectedPageId}
                  onChange={(e) => {
                    const p = pages.find(page => page.id === e.target.value);
                    if (p) loadSectionsForPage(p);
                  }}
                  className="bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-cyan-500"
                >
                  {pages.map(p => (
                    <option key={p.id} value={p.id}>
                      {isAr ? p.title_ar : p.title_en} ({p.route_key})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => setShowAddSectionModal(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs transition-all border border-slate-700 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة سكشن جديد' : 'Add Section'}</span>
              </button>

              <button
                onClick={handleSaveSectionsToDb}
                disabled={savingSections}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 disabled:opacity-50"
              >
                {savingSections ? <Clock className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>{isAr ? 'حفظ السكاشن في SQLite' : 'Save To SQLite'}</span>
              </button>
            </div>
          </div>

          {/* Feedback alert */}
          {sectionSaveFeedback && (
            <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'تم حفظ ترتيب ومحتوى السكاشن بنجاح في قاعدة البيانات!' : 'Sections saved successfully in SQLite!'}</span>
            </div>
          )}

          {/* Sections List */}
          {sections.length === 0 ? (
            <div className="bg-slate-900 border border-dashed border-slate-800 rounded-3xl p-12 text-center space-y-3">
              <Layout className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-white">
                {isAr ? 'لا توجد سكاشن مضافة لهذه الصفحة بعد' : 'No sections added yet'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {isAr ? 'انقر على "إضافة سكشن جديد" لاختيار قالب جاهز وإدراجه في الصفحة.' : 'Click "Add Section" to pick a template and insert it into this page.'}
              </p>
              <button
                onClick={() => setShowAddSectionModal(true)}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold"
              >
                {isAr ? '+ إضافة أول سكشن' : '+ Add First Section'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sections.map((sec, idx) => {
                const settings = sec.settings || {};
                const title = isAr ? settings.titleAr : settings.titleEn;
                const subtitle = isAr ? settings.subtitleAr : settings.subtitleEn;
                const isFirst = idx === 0;
                const isLast = idx === sections.length - 1;
                const isHidden = sec.active === 0;

                const TYPE_COLORS: Record<string, string> = {
                  hero: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
                  features: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
                  split: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
                  stats: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                  faq: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
                  cta: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
                  contact: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
                };

                return (
                  <div
                    key={sec.id || idx}
                    className={`bg-slate-900 border rounded-2xl p-5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isHidden ? 'opacity-50 border-slate-800 bg-slate-950/60' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Reorder Arrows */}
                      <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                        <button
                          onClick={() => handleMoveSection(idx, 'up')}
                          disabled={isFirst}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-20 transition-all"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          {idx + 1}
                        </span>
                        <button
                          onClick={() => handleMoveSection(idx, 'down')}
                          disabled={isLast}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-20 transition-all"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-bold ${TYPE_COLORS[sec.section_type] || 'bg-slate-800 text-slate-300'}`}>
                            {sec.section_type}
                          </span>
                          {settings.badgeAr && (
                            <span className="text-[10px] font-semibold text-slate-400">
                              • {isAr ? settings.badgeAr : settings.badgeEn}
                            </span>
                          )}
                          {isHidden && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              {isAr ? 'مخفي' : 'Hidden'}
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-white">
                          {title || `Section ${idx + 1}`}
                        </h4>

                        {subtitle && (
                          <p className="text-xs text-slate-400 line-clamp-1 max-w-xl">
                            {subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      <button
                        onClick={() => handleToggleSectionActive(sec.id)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700"
                        title={isHidden ? 'Show Section' : 'Hide Section'}
                      >
                        {isHidden ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
                      </button>

                      <button
                        onClick={() => setEditingSection(sec)}
                        className="px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-xs font-bold transition-all border border-cyan-500/30 flex items-center gap-1.5"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تعديل المحتوى' : 'Edit Copy'}</span>
                      </button>

                      <button
                        onClick={() => handleDeleteSection(sec.id)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all border border-rose-500/20"
                        title="Delete Section"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedPage && (selectedPage.route_key === '/' || (selectedPage.id.startsWith('custom-page-') && selectedPage.route_key.startsWith('/p/'))) && (
            <CmsPublishingControls
              key={selectedPage.id}
              endpoint={'/api/admin/sites/' + site.slug + '/pages'}
              pageId={selectedPage.id}
              nativeHome={selectedPage.route_key === '/'}
              previewUrl={selectedPage.route_key === '/'
                ? '/admin/sites/' + site.slug + '/home-preview?locale=' + lang
                : '/' + lang + '/preview/' + site.slug + selectedPage.route_key}
              ar={isAr}
              busy={savingSections}
              onStatus={status => setPages(current => current.map(page => page.id === selectedPage.id ? { ...page, status } : page))}
            />
          )}

          {/* Quick Preview link for selected page */}
          <div className="pt-4 flex justify-between items-center text-xs text-slate-400">
            <span>
              {isAr ? 'يمكنك معاينة هذه الصفحة وسكاشنها مباشرة:' : 'Preview this page with active sections:'}
            </span>
            <Link
              href={
                selectedPage?.route_key === '/'
                  ? `/${lang}/preview/${site.slug}`
                  : `/${lang}/preview/${site.slug}${selectedPage?.route_key}`
              }
              target="_blank"
              className="font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              <span>{isAr ? 'فتح المعاينة الحية ↗' : 'Open Live Page ↗'}</span>
            </Link>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 3: CUSTOM PAGES MANAGER (صفحات مخصصة)
      ------------------------------------------------------------- */}
      {activeTab === 'pages' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">
                {isAr ? 'إدارة وتصميم الصفحات المخصصة' : 'Custom Pages & Scopes'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAr
                  ? 'أنشئ صفحات هبوط إضافية باللغتين العربية والإنجليزية مع إمكانية تصميم سكاشنها الخاصة في الـ Builder.'
                  : 'Create custom bilingual landing pages with their own unique section stack.'}
              </p>
            </div>

            <button
              onClick={() => {
                setPageForm({
                  slug: '',
                  titleAr: '',
                  titleEn: '',
                  seoTitleAr: '',
                  seoTitleEn: '',
                  seoDescAr: '',
                  seoDescEn: '',
                  status: 'draft'
                });
                setShowPageModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إنشاء صفحة جديدة' : 'Create New Page'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((p) => {
              const isHome = p.route_key === '/';
              return (
                <div
                  key={p.id}
                  className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {p.route_key}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                          p.status === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white">
                      {isAr ? p.title_ar : p.title_en}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2">
                      {isAr ? (p.seo_desc_ar || 'صفحة معتمدة في المنصة') : (p.seo_desc_en || 'Platform scope page')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-900 flex items-center justify-between text-xs">
                    <button
                      onClick={() => {
                        loadSectionsForPage(p);
                        setActiveTab('builder');
                      }}
                      className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                    >
                      <Layout className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تصميم السكاشن' : 'Design Sections'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <Link
                        href={
                          isHome
                            ? `/${lang}/preview/${site.slug}`
                            : `/${lang}/preview/${site.slug}${p.route_key}`
                        }
                        target="_blank"
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 transition-all"
                        title="View Live"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      {!isHome && (
                        <button
                          onClick={() => handleDeletePage(p.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all"
                          title="Delete Page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 4: SECTOR INVENTORY & CATALOG (الكتالوج والمنتجات)
      ------------------------------------------------------------- */}
      {activeTab === 'catalog' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">
                {isAr ? 'كتالوج ومحتوى المنصة الفعلي' : 'Sector Inventory & Catalog Items'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isWholesale
                  ? (isAr ? 'تظهر الأصناف المرئية في الكتالوج العام ونموذج طلب العرض.' : 'Visible items appear in the public catalogue and RFQ form.')
                  : (isAr
                    ? `أضف عناصر أو عدّل بيانات الكتالوج لموقع ${siteNameAr}.`
                    : `Add and update catalogue records for ${siteNameEn}.`)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-xs font-mono px-3 py-1.5 rounded-xl bg-slate-950 text-slate-300 border border-slate-800">
                {items.length} {isAr ? 'عنصر مسجل' : 'Items'}
              </div>
              <button
                onClick={handleOpenCreateItem}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة عنصر جديد' : 'Add Item'}</span>
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              {isAr ? 'لا توجد عناصر مسجلة في هذا القسم.' : 'No items found in this catalog.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item, idx) => (
                <div
                  data-owner-catalogue-item={item.slug}
                  key={item.id || item.slug || idx}
                  className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {item.sku || item.code || item.slug || `ITEM-${idx + 1}`}
                      </span>
                      {item.category && (
                        <span className="text-[11px] font-semibold text-cyan-400 uppercase">
                          {item.category}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white line-clamp-1">
                      {item.title || item.name || item.name_ar}
                    </h3>

                    {item.summary && (
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                    )}
                  </div>

                  {/* Attributes & Edit Actions */}
                  <div className="pt-3 border-t border-slate-900 flex items-center justify-between text-xs">
                    {isWholesale ? (
                      <span className={item.available === 0 ? 'text-slate-400' : 'text-emerald-400'}>
                        {item.available === 0 ? (isAr ? 'مخفي' : 'Hidden') : (isAr ? 'ظاهر' : 'Visible')}
                      </span>
                    ) : (item.price_cents || item.example_price_cents) ? (
                      <span className="font-bold text-emerald-400">
                        {((item.price_cents || item.example_price_cents) / 100).toLocaleString()} EGP
                      </span>
                    ) : item.area_m2 ? (
                      <span className="font-mono text-slate-300">
                        {item.area_m2} m² • {item.city || item.unit_type || 'Unit'}
                      </span>
                    ) : item.duration_minutes ? (
                      <span className="font-mono text-indigo-400">
                        ~{Math.round(item.duration_minutes / 60)} hrs • {item.level || 'Course'}
                      </span>
                    ) : (
                      <span className="text-slate-500 font-mono text-[11px]">Verified Spec</span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditItem(item)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center gap-1"
                      >
                        <Edit className="w-3 h-3" />
                        <span>{isAr ? 'تعديل' : 'Edit'}</span>
                      </button>

                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 5: SUBMISSIONS & ORDERS DOSSIER (WITH PDF PRINT & WHATSAPP)
      ------------------------------------------------------------- */}
      {activeTab === 'submissions' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">
                {isAr ? 'سجل الطلبات والاستشارات الواردة' : 'Submissions & Orders Queue'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAr
                  ? 'انقر على أي طلب لعرض تفاصيله، طباعة إيصال PDF، أو التواصل الفوري مع العميل عبر واتساب.'
                  : 'Click any submission to view full breakdown, export PDF receipt, or trigger instant WhatsApp response.'}
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  statusFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isAr ? 'الكل' : 'All'}
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  statusFilter === 'pending' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isAr ? 'قيد الانتظار' : 'Pending'}
              </button>
              <button
                onClick={() => setStatusFilter('reviewed')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  statusFilter === 'reviewed' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isAr ? 'تمت المراجعة' : 'Reviewed'}
              </button>
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl">
              <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white">
                {isAr ? 'لا توجد طلبات تطابق الفلتر المحدد' : 'No Submissions Match Active Filter'}
              </h3>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-mono">{isAr ? 'رقم المرجع' : 'Ref #'}</th>
                    <th className="py-3 px-4">{isAr ? 'نوع المعاملة' : 'Flow Type'}</th>
                    <th className="py-3 px-4">{isAr ? 'اسم العميل' : 'Customer'}</th>
                    <th className="py-3 px-4">{isAr ? 'التاريخ' : 'Date'}</th>
                    <th className="py-3 px-4">{isAr ? 'الحالة' : 'Status'}</th>
                    <th className="py-3 px-4 text-center">{isAr ? 'الإجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {filteredSubmissions.map((s) => {
                    const p = s.payload || {};
                    const customerName = p.name || p.contactName || p.fullName || p.guestName || (isAr ? 'عميل تجريبي' : 'Demo Client');
                    const ref = p.refNumber || s.id.slice(0, 12);
                    const isPending = s.status === 'pending';

                    return (
                      <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                          {ref}
                        </td>
                        <td className="py-3.5 px-4 font-medium capitalize">
                          {s.flow_type.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-white">
                          {customerName}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                          {new Date(s.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              isPending
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => setSelectedSub(s)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white font-semibold transition-all border border-slate-700"
                          >
                            <span>{isAr ? 'تفاصيل وإجراء' : 'View & Act'}</span>
                            <ArrowRight className="w-3 h-3 rotate-180 rtl:rotate-0" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 6: SETTINGS, BRANDING & SEO STUDIO
      ------------------------------------------------------------- */}
      {activeTab === 'settings' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8">
          {/* Header & Save Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
                <Palette className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? 'استوديو الهوية البصرية والتحكم الشامل' : 'Comprehensive Visual Studio'}</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {isAr ? 'التحكم الكامل في هوية الموقع، الألوان، الشعار، و SEO' : 'Complete Site Identity, Colors, Logo & SEO'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isAr
                  ? 'حدّث الهوية والإعلان وبيانات التواصل على الموقع. إعدادات البحث هنا تخص الصفحة الرئيسية، وللصفحات المخصصة إعداداتها الخاصة.'
                  : 'Update the public brand, announcement and contact details. Homepage SEO is set here, while custom pages retain their own SEO.'}
              </p>
            </div>

            <button
              onClick={handleSaveSettings}
              disabled={savingSettings}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-black transition-all shadow-xl shadow-cyan-500/25 flex items-center gap-2 disabled:opacity-50 shrink-0"
            >
              {savingSettings ? <Clock className="w-4 h-4 animate-spin text-slate-950" /> : <Check className="w-4 h-4 text-slate-950 stroke-[3]" />}
              <span>{savingSettings ? (isAr ? 'جاري الحفظ في SQLite...' : 'Saving...') : (isAr ? 'حفظ كافة التغييرات' : 'Save All Changes')}</span>
            </button>
          </div>

          {settingsError && <p role="alert" className="rounded-xl border border-red-500/50 bg-red-950 p-4 text-sm text-red-200">{settingsError}</p>}
          {saveSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-3 shadow-lg shadow-emerald-500/10 animate-fade-in">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-extrabold">{isAr ? 'تم حفظ التعديلات بنجاح في قاعدة البيانات!' : 'Settings successfully saved to SQLite!'}</p>
                <p className="text-[11px] font-normal text-emerald-400/80 mt-0.5">
                  {isAr ? 'تستطيع مراجعة الإعدادات عند فتح الاستوديو مرة أخرى.' : 'Your settings will be available when you reopen the studio.'}
                </p>
              </div>
            </div>
          )}

          {/* Settings Sub-Navigation Tabs */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800/80 overflow-x-auto">
            {[
              { id: 'theme', icon: Palette, labelAr: '🎨 الألوان والهوية', labelEn: 'Colors & Theme' },
              { id: 'logo', icon: ImageIcon, labelAr: '🖼️ الشعار والأيقونة', labelEn: 'Logo & Favicon' },
              { id: 'typography', icon: Type, labelAr: '🔤 الخطوط والطباعة', labelEn: 'Typography' },
              { id: 'announcement', icon: Zap, labelAr: '📢 الشريط الترويجي', labelEn: 'Announcement Bar' },
              { id: 'contact', icon: Phone, labelAr: '📞 الاتصال والمقر', labelEn: 'Contact & Location' },
              { id: 'seo', icon: Search, labelAr: '🔍 محركات البحث SEO', labelEn: 'Search & SEO' },
            ].map(tab => {
              const TabIcon = tab.icon;
              const isSelected = settingsSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSettingsSubTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* ---------------- SUB-TAB 1: PALETTE & THEME ---------------- */}
          {settingsSubTab === 'theme' && (
            <div className="space-y-6">
              {/* Presets Grid */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>{isAr ? 'قوالب ألوان فورية جاهزة بنقرة واحدة (8 أنماط فاخرة)' : 'Instant Luxury Palettes (1-Click)'}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">WCAG AA COMPLIANT</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {THEME_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPrimaryColor(p.primary);
                        setSecondaryColor(p.secondary);
                        setSurfaceColor(p.surface);
                        setGlowColor(p.glow);
                      }}
                      className="p-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-right transition-all flex flex-col justify-between group"
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="w-3.5 h-3.5 rounded-full shadow" style={{ backgroundColor: p.primary }} />
                        <span className="w-3.5 h-3.5 rounded-full shadow" style={{ backgroundColor: p.secondary }} />
                        <span className="w-3.5 h-3.5 rounded-full shadow" style={{ backgroundColor: p.surface }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-200 group-hover:text-cyan-300 truncate">
                        {isAr ? p.nameAr.split('(')[0] : p.nameEn}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">
                    {isAr ? 'اللون الرئيسي (Primary)' : 'Primary Accent'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={e => setPrimaryColor(e.target.value)}
                      className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={e => setPrimaryColor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs uppercase"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">{isAr ? 'أزرار الإجراء، الشارات، والروابط النشطة' : 'Buttons, badges, and primary accents'}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">
                    {isAr ? 'اللون الثانوي (Secondary)' : 'Secondary Accent'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={e => setSecondaryColor(e.target.value)}
                      className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                    />
                    <input
                      type="text"
                      value={secondaryColor}
                      onChange={e => setSecondaryColor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs uppercase"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">{isAr ? 'خلفيات الأقسام الداكنة والحدود' : 'Section backdrops and deep contrasts'}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">
                    {isAr ? 'لون السطح الداكن (Surface)' : 'Dark Surface'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={surfaceColor}
                      onChange={e => setSurfaceColor(e.target.value)}
                      className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                    />
                    <input
                      type="text"
                      value={surfaceColor}
                      onChange={e => setSurfaceColor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs uppercase"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">{isAr ? 'خلفيات البطاقات والكروت التفاعلية' : 'Cards and container backgrounds'}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">
                    {isAr ? 'لون الهالة والإضاءة (Glow)' : 'Ambient Glow'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={glowColor.length > 7 ? glowColor.slice(0, 7) : glowColor}
                      onChange={e => setGlowColor(`${e.target.value}40`)}
                      className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                    />
                    <input
                      type="text"
                      value={glowColor}
                      onChange={e => setGlowColor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs uppercase"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">{isAr ? 'الإضاءة المحيطة وتأثيرات النيون' : 'Ambient halo and glowing highlights'}</p>
                </div>
              </div>

              {/* LIVE THEME SIMULATOR CARD */}
              <div className="p-6 rounded-3xl border transition-all space-y-4" style={{ backgroundColor: surfaceColor, borderColor: primaryColor + '55', boxShadow: `0 20px 40px -15px ${primaryColor}25` }}>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Eye className="w-4 h-4" style={{ color: primaryColor }} />
                    <span>{isAr ? 'معاينة حية للمكونات والألوان المعتمدة' : 'Live Interactive Theme Simulator'}</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white">REALTIME PREVIEW</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: primaryColor }}>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isAr ? 'نموذج الشارة الترويجية' : 'Featured Badge'}</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-white leading-tight">
                      {isAr ? siteNameAr : siteNameEn}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {isAr ? metaDescAr : metaDescEn}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 justify-end">
                    <button
                      type="button"
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs text-white shadow-lg transition-transform hover:scale-105"
                      style={{ backgroundColor: primaryColor, boxShadow: `0 8px 20px ${primaryColor}40` }}
                    >
                      {isAr ? 'زر رئيسي تجريبي' : 'Primary Action'}
                    </button>
                    <button
                      type="button"
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs text-white border transition-colors hover:bg-white/5"
                      style={{ borderColor: primaryColor + '88' }}
                    >
                      {isAr ? 'زر ثانوي شفاف' : 'Secondary Outline'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SUB-TAB 2: LOGO & FAVICON ---------------- */}
          {settingsSubTab === 'logo' && (
            <div className="space-y-6">
              {/* Logo Mode Toggle */}
              <div className="flex items-center gap-3 p-1 rounded-xl bg-slate-950 border border-slate-800 max-w-md">
                <button
                  type="button"
                  onClick={() => setLogoMode('text')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                    logoMode === 'text' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isAr ? 'شعار نصي فخم (Text Emblem)' : 'Text Emblem'}
                </button>
                <button
                  type="button"
                  onClick={() => setLogoMode('image')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                    logoMode === 'image' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isAr ? 'رابط صورة الشعار (Image URL)' : 'Image Logo URL'}
                </button>
              </div>

              {logoMode === 'image' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        {isAr ? 'رابط صورة الشعار عالي الدقة (PNG / SVG / WebP)' : 'Logo Image URL'}
                      </label>
                      <input
                        type="url"
                        value={logoUrl}
                        onChange={e => setLogoUrl(e.target.value)}
                        placeholder="https://example.com/logo.png"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        {isAr ? 'يفضل استخدام صورة ذات خلفية شفافة بنسبة عرض 3:1 أو 1:1.' : 'Recommended: Transparent background PNG or SVG with 3:1 or 1:1 aspect.'}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center min-h-[160px] text-center">
                    <span className="text-[11px] text-slate-400 mb-3">{isAr ? 'معاينة الشعار المباشرة' : 'Live Logo Preview'}</span>
                    {logoUrl ? (
                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 inline-block max-w-full">
                        <img src={logoUrl} alt="Logo Preview" className="h-12 w-auto object-contain mx-auto" />
                      </div>
                    ) : (
                      <div className="text-slate-600 text-xs flex flex-col items-center gap-1">
                        <ImageIcon className="w-8 h-8 opacity-40" />
                        <span>{isAr ? 'أدخل رابط الصورة بالأعلى للمعاينة' : 'Enter image URL to preview'}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        {isAr ? 'نص الشعار الرئيسي (عربي)' : 'Emblem Title (Arabic)'}
                      </label>
                      <input
                        type="text"
                        value={logoTextAr}
                        onChange={e => setLogoTextAr(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        {isAr ? 'نص الشعار الرئيسي (English)' : 'Emblem Title (English)'}
                      </label>
                      <input
                        type="text"
                        value={logoTextEn}
                        onChange={e => setLogoTextEn(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        {isAr ? 'السطر الفرعي / الصفة الرسمية' : 'Subtitle / Tagline'}
                      </label>
                      <input
                        type="text"
                        value={logoSubtitleAr}
                        onChange={e => setLogoSubtitleAr(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center min-h-[160px] text-center">
                    <span className="text-[11px] text-slate-400 mb-4">{isAr ? 'معاينة الشعار النصي الفاخر' : 'Text Emblem Preview'}</span>
                    <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl inline-block max-w-sm text-center">
                      <div className="w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center font-black text-slate-950 text-base" style={{ backgroundColor: primaryColor }}>
                        {logoTextAr.slice(0, 1) || 'M'}
                      </div>
                      <h4 className="text-base font-extrabold text-white tracking-wide">
                        {isAr ? logoTextAr : logoTextEn}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 tracking-wider uppercase font-semibold">
                        {isAr ? logoSubtitleAr : logoSubtitleEn}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Favicon Setting & Browser Tab Preview */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>{isAr ? 'أيقونة التبويب في المتصفح (Favicon URL)' : 'Browser Favicon'}</span>
                  </h4>
                  <span className="text-[10px] text-slate-500">.ico / .png / .svg</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div>
                    <input
                      type="url"
                      value={faviconUrl}
                      onChange={e => setFaviconUrl(e.target.value)}
                      placeholder="https://example.com/favicon.png"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center">
                      {faviconUrl ? (
                        <img src={faviconUrl} alt="Favicon" className="w-3.5 h-3.5 object-contain" />
                      ) : (
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
                      )}
                    </div>
                    <span className="text-xs text-slate-200 truncate font-medium">
                      {isAr ? metaTitleAr : metaTitleEn}
                    </span>
                    <span className="text-[10px] text-slate-500 ms-auto">×</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SUB-TAB 3: TYPOGRAPHY ---------------- */}
          {settingsSubTab === 'typography' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    {isAr ? 'الخط المعتمد للغة العربية (Arabic Font)' : 'Arabic Font Family'}
                  </label>
                  <select
                    value={fontFamilyAr}
                    onChange={e => setFontFamilyAr(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-bold"
                  >
                    {ARABIC_FONTS.map(f => (
                      <option key={f.id} value={f.id} className="bg-slate-900 text-white py-1">
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    {isAr ? 'الخط المعتمد للغة الإنجليزية (English Font)' : 'English Font Family'}
                  </label>
                  <select
                    value={fontFamilyEn}
                    onChange={e => setFontFamilyEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-bold"
                  >
                    {ENGLISH_FONTS.map(f => (
                      <option key={f.id} value={f.id} className="bg-slate-900 text-white py-1">
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Typography Preview Sandbox */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <span className="text-xs font-bold text-slate-400 block border-b border-slate-800 pb-2">
                  {isAr ? 'معاينة القراءة وتناغم الخطوط' : 'Live Typography Reading Preview'}
                </span>
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-white" style={{ fontFamily: isAr ? fontFamilyAr : fontFamilyEn }}>
                    {isAr ? 'التميز الهندسي والريادة في الحلول المتكاملة' : 'Precision Engineering & Strategic Architecture'}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-3xl" style={{ fontFamily: isAr ? fontFamilyAr : fontFamilyEn }}>
                    {isAr
                      ? 'نحن نقدم منصات رقمية متكاملة مصممة خصيصاً لتلبية متطلبات كبرى الشركات في مصر والمملكة العربية السعودية، مع بنية تحتية مستقرة وسريعة تتوافق مع أعلى معايير الجودة والأداء التجاري.'
                      : 'We architect enterprise-grade digital platforms engineered specifically for leading companies across Egypt and the Gulf, featuring robust data schemas and uncompromising commercial aesthetics.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SUB-TAB 4: ANNOUNCEMENT BAR ---------------- */}
          {settingsSubTab === 'announcement' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-950 border border-slate-800">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {isAr ? 'تفعيل الشريط الترويجي أعلى الموقع' : 'Activate Top Announcement Banner'}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isAr ? 'يظهر في أعلى صفحات الموقع مع رابط مباشر لعروض الخصم أو حجز الاستشارات.' : 'Sticky top announcement across all public routes with direct CTA link.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAnnouncementActive(!announcementActive)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    announcementActive ? 'bg-cyan-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      announcementActive ? (isAr ? '-translate-x-6' : 'translate-x-6') : (isAr ? '-translate-x-1' : 'translate-x-1')
                    }`}
                  />
                </button>
              </div>

              {announcementActive && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {isAr ? 'نص الشريط الترويجي (عربي)' : 'Announcement Text (Arabic)'}
                    </label>
                    <input
                      type="text"
                      value={announcementTextAr}
                      onChange={e => setAnnouncementTextAr(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {isAr ? 'نص الشريط الترويجي (English)' : 'Announcement Text (English)'}
                    </label>
                    <input
                      type="text"
                      value={announcementTextEn}
                      onChange={e => setAnnouncementTextEn(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {isAr ? 'رابط الزر أو الوجهة (URL)' : 'CTA Target Link'}
                    </label>
                    <input
                      type="text"
                      value={announcementUrl}
                      onChange={e => setAnnouncementUrl(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>

                  {/* Preview Banner */}
                  <div className="md:col-span-2 p-3 rounded-xl text-center text-xs font-bold text-white shadow-md flex items-center justify-center gap-2" style={{ backgroundColor: primaryColor }}>
                    <span>{isAr ? announcementTextAr : announcementTextEn}</span>
                    <ArrowRight className="w-3.5 h-3.5 rotate-180 rtl:rotate-0" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------------- SUB-TAB 5: CONTACT & SOCIAL ---------------- */}
          {settingsSubTab === 'contact' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>{isAr ? 'رقم واتساب المباشر' : 'WhatsApp Number'}</span>
                    {contactWhatsapp && (
                      <a
                        href={`https://wa.me/${contactWhatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>{isAr ? 'تجربة محادثة' : 'Test Chat'}</span>
                      </a>
                    )}
                  </label>
                  <input
                    type="text"
                    value={contactWhatsapp}
                    onChange={e => setContactWhatsapp(e.target.value)}
                    placeholder="201017799042"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {isAr ? 'رقم الهاتف الرسمي' : 'Official Phone Number'}
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={e => setContactPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {isAr ? 'البريد الإلكتروني المعتمد' : 'Official Email'}
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {isAr ? 'عنوان المقر الرئيسي (عربي)' : 'Physical Address (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={contactAddressAr}
                    onChange={e => setContactAddressAr(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {isAr ? 'عنوان المقر الرئيسي (English)' : 'Physical Address (English)'}
                  </label>
                  <input
                    type="text"
                    value={contactAddressEn}
                    onChange={e => setContactAddressEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-4 border-t border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-white flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-cyan-400" />
                  <span>{isAr ? 'روابط شبكات التواصل الاجتماعي' : 'Official Social Profiles'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Instagram URL</label>
                    <input
                      type="url"
                      value={socialInstagram}
                      onChange={e => setSocialInstagram(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">LinkedIn URL</label>
                    <input
                      type="url"
                      value={socialLinkedin}
                      onChange={e => setSocialLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/company/..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Twitter / X URL</label>
                    <input
                      type="url"
                      value={socialTwitter}
                      onChange={e => setSocialTwitter(e.target.value)}
                      placeholder="https://x.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Facebook URL</label>
                    <input
                      type="url"
                      value={socialFacebook}
                      onChange={e => setSocialFacebook(e.target.value)}
                      placeholder="https://facebook.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SUB-TAB 6: SEO & GOOGLE SERP ---------------- */}
          {settingsSubTab === 'seo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>{isAr ? 'عنوان صفحة البحث Meta Title (عربي)' : 'Meta Title (Arabic)'}</span>
                    <span className={`text-[10px] font-mono ${metaTitleAr.length > 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {metaTitleAr.length} / 60
                    </span>
                  </label>
                  <input
                    type="text"
                    value={metaTitleAr}
                    onChange={e => setMetaTitleAr(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>{isAr ? 'عنوان صفحة البحث Meta Title (English)' : 'Meta Title (English)'}</span>
                    <span className={`text-[10px] font-mono ${metaTitleEn.length > 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {metaTitleEn.length} / 60
                    </span>
                  </label>
                  <input
                    type="text"
                    value={metaTitleEn}
                    onChange={e => setMetaTitleEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>{isAr ? 'وصف الموقع لمحركات البحث Meta Description' : 'Meta Description'}</span>
                    <span className={`text-[10px] font-mono ${metaDescAr.length > 160 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {metaDescAr.length} / 160
                    </span>
                  </label>
                  <textarea
                    rows={3}
                    value={metaDescAr}
                    onChange={e => setMetaDescAr(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* LIVE GOOGLE SERP CARD SIMULATOR */}
              <div className="p-6 rounded-2xl bg-white text-slate-900 shadow-xl space-y-2 border border-slate-200" dir="ltr">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-[10px] text-blue-600">
                    G
                  </span>
                  <span className="text-slate-800 font-medium">https://showcase.mavvix.com/{lang}/preview/{site.slug}</span>
                  <span className="text-slate-400">⋮</span>
                </div>
                <h4 className="text-lg font-medium text-[#1a0dab] hover:underline cursor-pointer leading-snug">
                  {isAr ? metaTitleAr : metaTitleEn}
                </h4>
                <p className="text-xs text-[#4d5156] leading-relaxed max-w-2xl line-clamp-2">
                  {isAr ? metaDescAr : metaDescEn}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB 7: ROUTES INDEX
      ------------------------------------------------------------- */}
      {activeTab === 'routes' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-white">
            {isAr ? 'فهرس ومسارات الموقع المعتمدة' : 'Blueprint Routes Index'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {routes.map((r, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono text-cyan-400">/{site.slug}{r}</span>
                <Link
                  href={`/${lang}/preview/${site.slug}${r}`}
                  target="_blank"
                  className="text-slate-400 hover:text-white"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: EDIT SECTION COPY & SETTINGS
      ------------------------------------------------------------- */}
      {editingSection && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layout className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  {isAr ? 'تعديل محتوى السكشن' : 'Edit Section Details'}
                </h3>
              </div>
              <button
                onClick={() => setEditingSection(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'العنوان الرئيسي (عربي)' : 'Headline (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={editingSection.settings?.titleAr || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, titleAr: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'العنوان الرئيسي (English)' : 'Headline (English)'}
                  </label>
                  <input
                    type="text"
                    value={editingSection.settings?.titleEn || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, titleEn: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'الوصف الفرعي (عربي)' : 'Subtitle (Arabic)'}
                  </label>
                  <textarea
                    rows={2}
                    value={editingSection.settings?.subtitleAr || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, subtitleAr: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'الوصف الفرعي (English)' : 'Subtitle (English)'}
                  </label>
                  <textarea
                    rows={2}
                    value={editingSection.settings?.subtitleEn || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, subtitleEn: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'نص الشارة / البادج (عربي)' : 'Badge Label (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={editingSection.settings?.badgeAr || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, badgeAr: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'نص الشارة / البادج (English)' : 'Badge Label (English)'}
                  </label>
                  <input
                    type="text"
                    value={editingSection.settings?.badgeEn || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, badgeEn: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'نص زر الإجراء CTA (عربي)' : 'Button Label (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={editingSection.settings?.buttonTextAr || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, buttonTextAr: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'رابط الزر (URL)' : 'Button URL'}
                  </label>
                  <input
                    type="text"
                    value={editingSection.settings?.buttonUrl || ''}
                    onChange={e => setEditingSection({
                      ...editingSection,
                      settings: { ...editingSection.settings, buttonUrl: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  {isAr ? 'رابط الصورة (Image URL)' : 'Image URL'}
                </label>
                <input
                  type="text"
                  value={editingSection.settings?.imageUrl || ''}
                  onChange={e => setEditingSection({
                    ...editingSection,
                    settings: { ...editingSection.settings, imageUrl: e.target.value }
                  })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setEditingSection(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  setSections(prev =>
                    prev.map(s => (s.id === editingSection.id ? editingSection : s))
                  );
                  setEditingSection(null);
                }}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black"
              >
                {isAr ? 'تحديث السكشن' : 'Apply Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: ADD SECTION PRESET LIBRARY
      ------------------------------------------------------------- */}
      {showAddSectionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  {isAr ? 'اختر قالباً لإضافته إلى الصفحة' : 'Choose Section Template'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddSectionModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { type: 'hero', titleAr: '🌟 بانر رئيسي (Hero)', titleEn: 'Hero Showcase', desc: 'عنوان كبير مع خلفية بصرية وأزرار إجراء.' },
                { type: 'features', titleAr: '⚡ شبكة المزايا (Features)', titleEn: 'Features Grid', desc: '3 كروت مع أيقونات ومواصفات تفصيلية.' },
                { type: 'split', titleAr: '📖 قصة مقسومة بصورة (Split)', titleEn: 'Split Editorial', desc: 'نص وقائمة نقاط إلى جانب صورة كبيرة.' },
                { type: 'stats', titleAr: '📊 شريط الأرقام (Stats)', titleEn: 'Metrics Banner', desc: '4 أرقام ومؤشرات إنجاز كبيرة وملفتة.' },
                { type: 'faq', titleAr: '❓ أسئلة شائعة (FAQ)', titleEn: 'FAQ Accordion', desc: 'أكورديون تفاعلي للأسئلة والإجابات.' },
                { type: 'cta', titleAr: '🚀 دعوة لاتخاذ إجراء (CTA)', titleEn: 'Call To Action', desc: 'بانر ملفت لتحفيز العميل على التواصل أو الشراء.' },
                { type: 'contact', titleAr: '✉️ استمارة استفسار (Contact)', titleEn: 'Inquiry Form', desc: 'استمارة تواصل مباشرة تسجل فورياً بالـ DB.' },
              ].map(tpl => (
                <button
                  key={tpl.type}
                  onClick={() => handleAddSectionPreset(tpl.type as any)}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-start space-y-1.5 transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {isAr ? tpl.titleAr : tpl.titleEn}
                  </p>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {tpl.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: CREATE CUSTOM PAGE
      ------------------------------------------------------------- */}
      {showPageModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  {isAr ? 'إنشاء صفحة مخصصة جديدة' : 'Create New Custom Page'}
                </h3>
              </div>
              <button
                onClick={() => setShowPageModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  {isAr ? 'مسار الصفحة بالرابط (Slug)' : 'URL Slug'}
                </label>
                <div className="flex items-center rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-slate-400 font-mono">
                  <span>/preview/{site.slug}/p/</span>
                  <input
                    type="text"
                    required
                    value={pageForm.slug}
                    onChange={e => setPageForm({ ...pageForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-') })}
                    placeholder="special-offer"
                    className="bg-transparent text-white font-mono focus:outline-none flex-1 ms-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'عنوان الصفحة (عربي)' : 'Page Title (Arabic)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={pageForm.titleAr}
                    onChange={e => setPageForm({ ...pageForm, titleAr: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="عرض حصري لمشروعات 2026"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'عنوان الصفحة (English)' : 'Page Title (English)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={pageForm.titleEn}
                    onChange={e => setPageForm({ ...pageForm, titleEn: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="Exclusive 2026 Scope Offer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  {isAr ? 'وصف الصفحة التوضيحي (SEO Description)' : 'Meta Description'}
                </label>
                <textarea
                  rows={2}
                  value={pageForm.seoDescAr}
                  onChange={e => setPageForm({ ...pageForm, seoDescAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 resize-none"
                  placeholder="وصف مختصر يظهر في محركات البحث وبطاقات المشاركة..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowPageModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                onClick={handleCreatePage}
                disabled={savingPage || !pageForm.slug || !pageForm.titleAr}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black disabled:opacity-50"
              >
                {savingPage ? (isAr ? 'جاري الإنشاء...' : 'Creating...') : (isAr ? 'إنشاء الصفحة وتجهيز السكاشن' : 'Create & Seed Page')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: EDIT OR ADD SECTOR ITEM (PRODUCTS/SERVICES/DISHES)
      ------------------------------------------------------------- */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="owner-item-dialog-title">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-cyan-400" />
                <h3 id="owner-item-dialog-title" className="text-base font-bold text-white">
                  {isNewItem ? (isAr ? 'إضافة عنصر جديد' : 'Add New Item') : (isAr ? 'تعديل بيانات العنصر' : 'Edit Item')}
                </h3>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="owner-item-title-ar" className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'الاسم / العنوان (عربي)' : 'Title (Arabic)'}
                  </label>
                  <input id="owner-item-title-ar"
                    type="text"
                    required
                    value={editingItem.title || ''}
                    onChange={e => setEditingItem({ ...editingItem, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label htmlFor="owner-item-title-en" className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'الاسم / العنوان (English)' : 'Title (English)'}
                  </label>
                  <input id="owner-item-title-en"
                    type="text"
                    required
                    value={editingItem.name_en || ''}
                    onChange={e => setEditingItem({ ...editingItem, name_en: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="owner-item-category" className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'التصنيف / القسم' : 'Category'}
                  </label>
                  <input id="owner-item-category"
                    type="text"
                    value={editingItem.category || ''}
                    onChange={e => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                {isWholesale ? (
                  <label className="flex items-center gap-2 text-slate-300 font-bold">
                    <input
                      type="checkbox"
                      checked={editingItem.available !== 0}
                      onChange={e => setEditingItem({ ...editingItem, available: e.target.checked ? 1 : 0 })}
                      className="size-4 accent-cyan-500"
                    />
                    {isAr ? 'إظهار في الكتالوج وطلبات العروض' : 'Show in catalogue and RFQs'}
                  </label>
                ) : <div>
                  <label htmlFor="owner-item-price" className="block text-slate-300 font-bold mb-1">
                    {isAr ? 'السعر (بالجنيه EGP)' : 'Price (EGP)'}
                  </label>
                  <input id="owner-item-price"
                    type="number"
                    value={(editingItem.price_cents || 0) / 100}
                    onChange={e => setEditingItem({ ...editingItem, price_cents: Math.round(Number(e.target.value) * 100) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>}
              </div>

              <div>
                <label htmlFor="owner-item-summary-ar" className="block text-slate-300 font-bold mb-1">
                  {isAr ? 'الوصف والتفاصيل (عربي)' : 'Summary (Arabic)'}
                </label>
                <textarea id="owner-item-summary-ar"
                  rows={2}
                  value={editingItem.summary || ''}
                  onChange={e => setEditingItem({ ...editingItem, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>
              {isWholesale && (
                <label className="block text-slate-300 font-bold">
                  {isAr ? 'الوصف بالإنجليزية' : 'Summary (English)'}
                  <textarea
                    rows={2}
                    value={editingItem.summary_en}
                    onChange={e => setEditingItem({ ...editingItem, summary_en: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </label>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <div>
                {itemSaveError && <p role="alert" className="text-xs text-red-300">{isAr ? 'تعذّر حفظ العنصر. راجع البيانات وحاول مرة أخرى.' : 'Could not save the item. Check its details and try again.'}</p>}
              </div>
              <button
                onClick={handleSaveItem}
                disabled={savingItem || !editingItem.title}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black disabled:opacity-50"
              >
                {savingItem ? (isAr ? 'جاري الحفظ...' : 'Saving...') : (isAr ? 'حفظ العنصر' : 'Save item')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          MODAL: SUBMISSION DETAILS WITH PRINT & WHATSAPP
      ------------------------------------------------------------- */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Inbox className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  {isAr ? 'تفاصيل الطلب الرسمي وإجراءات المتابعة' : 'Submission Dossier & Actions'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div>
                  <span className="text-slate-500 block mb-0.5">{isAr ? 'رقم المرجع' : 'Reference'}</span>
                  <span className="font-mono font-bold text-cyan-300">{selectedSub.payload?.refNumber || selectedSub.id.slice(0, 12)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">{isAr ? 'النوع' : 'Flow'}</span>
                  <span className="font-bold text-white capitalize">{selectedSub.flow_type.replace(/_/g, ' ')}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">{isAr ? 'الحالة الحالية' : 'Status'}</span>
                  <span className="font-bold text-amber-300 uppercase">{selectedSub.status}</span>
                </div>
              </div>

              {selectedSub.flow_type === 'construction_quote' && selectedSub.payload?.estimate?.basis === 'illustrative-v1' && (
                <p className="rounded-lg border border-slate-700 p-3 text-slate-100">
                  {isAr ? 'نطاق تخطيطي توضيحي' : 'Illustrative planning range'}{' · '}
                  <bdi>{new Intl.NumberFormat(isAr ? 'ar-EG' : 'en-EG').format(selectedSub.payload.estimate.low)} – {new Intl.NumberFormat(isAr ? 'ar-EG' : 'en-EG').format(selectedSub.payload.estimate.high)} EGP</bdi>
                </p>
              )}

              <div>
                <span className="text-slate-400 font-bold block mb-1">{isAr ? 'بيانات العميل والطلب' : 'Client Details'}</span>
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto leading-relaxed">
                  {JSON.stringify(selectedSub.payload, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2">
                {selectedSub.status === 'pending' ? (
                  <button
                    onClick={() => updateStatus(selectedSub.id, 'reviewed')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    {isAr ? 'اعتماد ومراجعة ✓' : 'Mark Reviewed ✓'}
                  </button>
                ) : (
                  <button
                    onClick={() => updateStatus(selectedSub.id, 'pending')}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                  >
                    {isAr ? 'إعادة لقيد الانتظار' : 'Mark Pending'}
                  </button>
                )}

                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                >
                  <Printer className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? 'طباعة / تصدير PDF' : 'Print PDF'}</span>
                </button>
              </div>

              {selectedSub.payload?.phone && (
                <a
                  href={`https://wa.me/${selectedSub.payload.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مراسلة عبر واتساب' : 'Chat WhatsApp'}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
