import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { verifySessionToken } from '@/lib/security/auth';
import { query, queryOne } from '@/lib/db';
import { getSubmissions, getAllSites } from '@/lib/db/repositories';
import {
  Layers,
  Inbox,
  Database,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Settings,
  Sparkles
} from 'lucide-react';
import { AdminSitesGrid } from './AdminSitesGrid';

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('mavvix_admin_session')?.value;
  const admin = token ? verifySessionToken(token) : null;

  if (!admin) {
    redirect('/admin/login');
  }

  // Fetch all 30 sites with SQLite overrides
  const allSites = getAllSites();

  // Fetch real statistics from SQLite
  const sitesCount = allSites.length;
  const projectsCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM example_projects')?.c || 0;
  const itemsCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM catalog_items')?.c || 0;
  const unitsCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM property_units')?.c || 0;
  const dishesCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM restaurant_dishes')?.c || 0;
  const coursesCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM academy_courses')?.c || 0;
  const portfolioServicesCount = queryOne<{ c: number }>('SELECT COUNT(*) as c FROM portfolio_services')?.c || 0;
  const submissions = getSubmissions();

  const totalEntities = projectsCount + itemsCount + unitsCount + dishesCount + coursesCount + portfolioServicesCount;

  return (
    <div className="space-y-8 font-arabic" dir="rtl">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 end-0 w-96 h-96 bg-blue-600/10 blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-3">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Mavvix Demo Factory Studio • Operator View</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            استوديو إدارة المحتوى والمنصات الرقمية (30 موقعاً)
          </h1>
          <p className="mt-1 text-slate-400 text-xs sm:text-sm max-w-2xl">
            التحكم الشامل في هوية المواقع البصرية، الألوان والشعارات، منشئ السكاشن، والكتالوج، وإدارة كافة الطلبات الواردة.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <Link
            href="/ar/showcase"
            target="_blank"
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 transition-all flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>معاينة معرض المواقع</span>
          </Link>
          <Link href="/admin/portfolio-requests" className="bg-[#FB6935] hover:bg-[#FF865E] text-[#161A20] text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2"><Inbox size={15}/><span>طلبات القطاعات الجديدة</span></Link>
          <Link
            href="/admin/submissions"
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
          >
            <Inbox className="w-4 h-4" />
            <span>كافة الاستمارات ({submissions.length})</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>المنصات الرقمية المعتمدة</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-white">{sitesCount} / 8</p>
          <p className="mt-1 text-[11px] text-cyan-400 font-medium">كافة القطاعات مفعلة في SQLite</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>سجلات الكتالوج العلائقية</span>
            <Database className="w-4 h-4 text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-white">{totalEntities}</p>
          <p className="mt-1 text-[11px] text-slate-400">مشاريع، منتجات، وحدات، أطباق، كورسات</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>طلبات واستفسارات العملاء</span>
            <Inbox className="w-4 h-4 text-amber-400" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-white">{submissions.length}</p>
          <p className="mt-1 text-[11px] text-amber-400 font-medium">محفوظة مع مخرجات التسعير</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>محرك قاعدة البيانات</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-3 text-xl font-bold text-white">WAL Mode Active</p>
          <p className="mt-1 text-[11px] text-emerald-400 font-mono">mavvix-demo.sqlite</p>
        </div>
      </div>

      {/* Sector Switcher: Dedicated Portals for all 30 sites */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>لوحات التحكم المخصصة لكافة المنصات ({allSites.length} موقعاً)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              ادخل على لوحة تحكم أي موقع لإدارة الهوية البصرية، الألوان، الشعار، منشئ السكاشن، الكتالوج والخدمات، والـ SEO.
            </p>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-slate-950 text-slate-400 border border-slate-800 shrink-0">
            ENTERPRISE MULTI-TENANT STUDIO
          </span>
        </div>

        <AdminSitesGrid sites={allSites} />
      </div>

      {/* Recent Submissions Queue */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white">
              أحدث استمارات وطلبات العملاء
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              عروض الأسعار، طلبات المعاينة، المواعيد، وطلبات المتجر المسجلة في SQLite.
            </p>
          </div>
          <Link
            href="/admin/submissions"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-bold"
          >
            عرض كافة الاستمارات ←
          </Link>
        </div>

        {submissions.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl">
            <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400">لم يتم تسجيل استمارات بعد.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-mono">رقم المرجع</th>
                  <th className="py-3 px-4">المنصة</th>
                  <th className="py-3 px-4">نوع الطلب</th>
                  <th className="py-3 px-4">الحالة</th>
                  <th className="py-3 px-4">التاريخ</th>
                  <th className="py-3 px-4 text-center">الإجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {submissions.slice(0, 6).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-300" dir="ltr">
                      {s.payload?.refNumber || s.id.slice(0, 12)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold capitalize">{s.site_slug}</td>
                    <td className="py-3.5 px-4 font-medium">{s.flow_type.replace(/_/g, ' ')}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]" dir="ltr">
                      {new Date(s.created_at).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Link
                        href={`/admin/sites/${s.site_slug}`}
                        className="text-xs text-cyan-400 hover:text-white font-medium underline"
                      >
                        إدارة المنصة
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
