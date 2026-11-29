import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SANDBOX_COOKIE } from '@/lib/sandbox/model';
import { getSandboxSector } from '@/lib/sandbox/seeds';
import { readSandbox } from '@/lib/sandbox/store';
import { WorkspaceEditor } from './WorkspaceEditor';
import { WorkspacePreview } from './WorkspacePreview';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Mavvix Studio | Interactive Industry Sandbox',
  robots: { index: false, follow: false },
};

export default async function StudioPage({ params, searchParams }: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { locale, slug } = await params;
  const sector = getSandboxSector(slug);
  if (!sector || (locale !== 'ar' && locale !== 'en')) notFound();
  const ar = locale === 'ar';
  const preview = (await searchParams).view === 'preview';
  const initial = readSandbox((await cookies()).get(SANDBOX_COOKIE)?.value, slug);
  const { defaults, catalogLabel, requestsLabel, statusLabels, subjects, industry } = sector;
  const alternate = `/${ar ? 'en' : 'ar'}/studio/${slug}${preview ? '?view=preview' : ''}`;
  const label = preview ? (ar ? 'معاينة التعديلات المحفوظة' : 'Saved website preview') : (ar ? 'مساحة إدارة تجريبية' : 'Interactive management workspace');
  return (
    <div className="flex-1 bg-[#f4f6f9] text-slate-950">
      <header className="bg-[#101e30] text-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
          <nav aria-label={ar ? 'التنقّل في الاستوديو' : 'Studio navigation'} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Link className="inline-flex min-h-10 items-center underline underline-offset-4" href={`/${locale}/showcase`}>{ar ? 'معرض مافكس' : 'Mavvix Showcase'}</Link>
            {preview && <Link className="inline-flex min-h-10 items-center underline underline-offset-4" href={`/${locale}/studio/${slug}`}>{ar ? 'العودة إلى المحرر' : 'Back to editor'}</Link>}
            <Link className="ms-auto inline-flex min-h-10 items-center underline underline-offset-4" href={alternate} lang={ar ? 'en' : 'ar'}>{ar ? 'English' : 'العربية'}</Link>
          </nav>
          <div className="mt-5 border-s-4 ps-4" style={{ borderColor: defaults.accent }}>
            <p className="text-sm text-slate-300">{industry[locale]} · {label}</p>
            <h1 className="mt-1 break-words text-3xl font-semibold sm:text-5xl">{(initial?.workspace ?? defaults).brand[locale]}</h1>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8">
        <p className="border-s-4 border-[#295f88] bg-[#e7eef7] p-4 text-sm leading-relaxed text-slate-800">
          {ar
            ? 'هذه مساحة خاصة بهذا المتصفح وتستخدم سجلات نموذجية. تنعكس تعديلاتك في المعاينة الخاصة طوال مدة الجلسة، وهي ثماني ساعات.'
            : 'This workspace uses sample records and is private to this browser. Changes appear in your private preview for the eight-hour session.'}
        </p>
        {preview ? (
          initial
            ? <WorkspacePreview locale={locale} workspace={initial.workspace} catalogLabel={catalogLabel[locale]} />
            : <p className="text-slate-700">{ar ? 'ابدأ جلسة من المحرر لتفتح المعاينة المحفوظة.' : 'Open a workspace in the editor to see its saved preview.'}</p>
        ) : (
          <WorkspaceEditor locale={locale} slug={slug} initial={initial} defaults={defaults} catalogLabel={catalogLabel} requestsLabel={requestsLabel} statusLabels={statusLabels} subjects={subjects} />
        )}
      </div>
    </div>
  );
}
