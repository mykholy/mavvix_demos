import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { verifySessionToken } from '@/lib/security/auth';
import demo from '@/lib/security/public-demo.json';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

const examples = [
  { reference: 'SAMPLE-001', sector: 'الإنشاءات', request: 'طلب عرض سعر', status: 'جديد' },
  { reference: 'SAMPLE-002', sector: 'العقارات', request: 'طلب معاينة', status: 'قيد المراجعة' },
  { reference: 'SAMPLE-003', sector: 'الأكاديمية', request: 'استفسار عن دورة', status: 'مكتمل' },
];

export default async function PublicDemoPage() {
  const token = (await cookies()).get('mavvix_admin_session')?.value;
  const user = token ? verifySessionToken(token, true) : null;
  if (!user) redirect('/admin/login');
  if (user.email !== demo.email) redirect('/admin');
  const sites = query<{ slug: string; name_ar: string; name_en: string }>(
    'SELECT slug, name_ar, name_en FROM demo_sites WHERE published = 1 ORDER BY slug'
  );
  return (
    <div dir="rtl" className="font-arabic space-y-8">
      <section className="rounded-3xl border border-cyan-500/30 bg-slate-900 p-6 sm:p-8">
        <p className="text-sm font-bold text-cyan-300">Mavvix Studio · Public Demo</p>
        <h1 className="mt-3 text-3xl font-bold text-white">معاينة لوحة الإدارة</h1>
        <p className="mt-3 text-slate-300">تجربة آمنة للعرض فقط. الطلبات المعروضة نموذجية ولا يمكن تعديل المواقع أو الوصول إلى بيانات العملاء الفعلية.</p>
        <Link className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 font-bold text-white" href="/ar/showcase">استعراض جميع المنصات</Link>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-bold">المواقع المنشورة في استوديو المحتوى</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sites.map(site => <article key={site.slug} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-cyan-300 text-xs">Published</p>
            <h3 className="mt-2 font-bold">{site.name_ar}</h3>
            <p className="mt-1 text-sm text-slate-400" dir="ltr">{site.name_en}</p>
            <Link href={`/ar/preview/${site.slug}`} className="mt-4 inline-block text-sm font-bold text-cyan-300 underline">معاينة الموقع</Link>
          </article>)}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <h2 className="text-xl font-bold">نماذج طلبات العملاء (بيانات توضيحية)</h2>
        <div className="overflow-x-auto"><table className="w-full text-right text-sm">
          <thead className="text-slate-400"><tr>{['المرجع','القطاع','الطلب','الحالة'].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{examples.map(e => <tr key={e.reference} className="border-t border-slate-800"><td className="p-3" dir="ltr">{e.reference}</td><td className="p-3">{e.sector}</td><td className="p-3">{e.request}</td><td className="p-3 text-cyan-300">{e.status}</td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
}
