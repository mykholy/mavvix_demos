'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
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
  Settings,
  ExternalLink,
  Layers,
  Inbox,
  Search,
  Filter,
  CheckCircle2,
  Layout,
  Database
} from 'lucide-react';
import type { SiteRecord } from '@/lib/db/repositories';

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

const SECTOR_CATEGORIES: Record<string, string> = {
  construction: 'industry',
  industrial: 'industry',
  'solar-energy': 'industry',
  logistics: 'industry',
  wholesale: 'industry',
  'real-estate': 'real-estate',
  furniture: 'real-estate',
  'interiors-kitchens': 'real-estate',
  'home-maintenance': 'real-estate',
  dental: 'healthcare',
  'skin-clinic': 'healthcare',
  physiotherapy: 'healthcare',
  'diagnostics-lab': 'healthcare',
  veterinary: 'healthcare',
  restaurant: 'hospitality',
  'boutique-hotel': 'hospitality',
  events: 'hospitality',
  'travel-agency': 'hospitality',
  portfolio: 'corporate',
  academy: 'corporate',
  nursery: 'corporate',
  'law-firm': 'corporate',
  accounting: 'corporate',
  recruitment: 'corporate',
  'auto-service': 'services',
  'car-detailing': 'services',
  fitness: 'services',
  'salon-spa': 'services',
  'sports-venues': 'services',
  ecommerce: 'services',
};

const CATEGORIES = [
  { id: 'all', label: 'كافة المواقع (30)' },
  { id: 'industry', label: 'المقاولات والصناعة (5)' },
  { id: 'real-estate', label: 'العقارات والديكور (4)' },
  { id: 'healthcare', label: 'الصحة والعيادات (5)' },
  { id: 'hospitality', label: 'الضيافة والمطاعم (4)' },
  { id: 'corporate', label: 'الشركات والقانون (6)' },
  { id: 'services', label: 'السيارات والخدمات (6)' },
];

export function AdminSitesGrid({ sites }: { sites: SiteRecord[] }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSites = sites.filter(s => {
    const matchesCategory = selectedCategory === 'all' || SECTOR_CATEGORIES[s.slug] === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.name_ar.toLowerCase().includes(q) ||
      s.name_en.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Category Tabs & Search Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 p-1 rounded-2xl bg-slate-950 border border-slate-800">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-500 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="بحث بالاسم أو التخصص..."
            className="w-full ps-9 pe-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Grid of 30 Sites */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredSites.map(s => {
          const Icon = SECTOR_ICONS[s.slug] || Layers;
          const rawTheme = typeof s.theme_json === 'string' ? JSON.parse(s.theme_json || '{}') : (s.theme_json || {});
          const primaryAccent = rawTheme.primaryColor || SECTOR_COLORS[s.slug] || '#1667F5';

          return (
            <div
              key={s.slug}
              className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 transition-all flex flex-col justify-between group hover:shadow-2xl hover:shadow-cyan-500/5 relative overflow-hidden"
            >
              <div
                className="absolute top-0 start-0 w-full h-1 opacity-60 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: primaryAccent }}
              />

              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md"
                    style={{ backgroundColor: `${primaryAccent}22`, border: `1px solid ${primaryAccent}44` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: primaryAccent }} />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800 uppercase">
                    {s.slug}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {s.name_ar}
                </h3>
                <p className="text-xs text-slate-400 font-sans mt-0.5 truncate" dir="ltr">
                  {s.name_en}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-slate-900 space-y-2">
                <Link
                  href={`/admin/sites/${s.slug}`}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs transition-colors border border-slate-700"
                >
                  <Settings className="w-3.5 h-3.5 text-cyan-400" />
                  <span>لوحة التحكم الشاملة</span>
                </Link>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <Link
                    href={`/admin/sites/${s.slug}?tab=settings`}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-[11px] font-medium border border-slate-850"
                  >
                    <Palette className="w-3 h-3 text-cyan-400" />
                    <span>الهوية والألوان</span>
                  </Link>

                  <Link
                    href={`/admin/sites/${s.slug}?tab=builder`}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-[11px] font-medium border border-slate-850"
                  >
                    <Layout className="w-3 h-3 text-cyan-400" />
                    <span>منشئ السكاشن</span>
                  </Link>
                </div>

                <div className="flex items-center justify-between text-xs px-1 pt-1 text-slate-400">
                  <Link
                    href={`/ar/preview/${s.slug}`}
                    target="_blank"
                    className="hover:text-cyan-300 text-[11px] flex items-center gap-1"
                  >
                    <span>الموقع لايف</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                  <Link
                    href={`/admin/sites/${s.slug}?tab=submissions`}
                    className="hover:text-amber-300 text-[11px] flex items-center gap-1"
                  >
                    <Inbox className="w-3 h-3" />
                    <span>الطلبات الواردة</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSites.length === 0 && (
        <div className="text-center py-16 bg-slate-950 rounded-3xl border border-dashed border-slate-800">
          <p className="text-xs text-slate-400">لم يتم العثور على منصات تطابق معايير البحث.</p>
        </div>
      )}
    </div>
  );
}
