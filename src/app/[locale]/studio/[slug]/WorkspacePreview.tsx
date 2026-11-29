import type { Locale } from '@/lib/i18n/config';
import type { SandboxWorkspace } from '@/lib/sandbox/model';

export function WorkspacePreview({ locale, workspace, catalogLabel }: {
  locale: Locale; workspace: SandboxWorkspace; catalogLabel: string;
}) {
  const ar = locale === 'ar';
  return (
    <div className="overflow-hidden border border-slate-200 bg-white text-slate-950">
      <header className="flex min-w-0 items-center gap-3 border-b px-4 py-4 sm:px-8">
        <span aria-hidden="true" className="grid min-h-11 min-w-11 place-items-center border-b-4 bg-slate-950 px-2 font-bold text-white"
          style={{ borderColor: workspace.accent }}>{workspace.mark}</span>
        <span className="break-words font-semibold">{workspace.brand[locale]}</span>
      </header>
      <div className="space-y-8 p-5 sm:p-8">
        <h2 className="max-w-2xl break-words text-3xl font-semibold tracking-tight sm:text-5xl">{workspace.headline[locale]}</h2>
        {workspace.sections.map(section => section === 'intro' ? (
          workspace.showIntro && <p key={section} className="max-w-2xl break-words leading-relaxed text-slate-700">{workspace.intro[locale]}</p>
        ) : workspace.showCatalog && (
          <section key={section} aria-label={catalogLabel}>
            <h3 className="mb-3 text-lg font-semibold">{catalogLabel}</h3>
            {workspace.catalog.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {workspace.catalog.map(item => (
                  <li key={item.id} className="min-w-0 break-words border-s-4 bg-slate-100 p-4" style={{ borderColor: workspace.accent }}>
                    <h4 className="font-semibold">{item.title[locale]}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{item.description[locale]}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-slate-700">{ar ? 'لا توجد عناصر.' : 'The catalog is empty.'}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
