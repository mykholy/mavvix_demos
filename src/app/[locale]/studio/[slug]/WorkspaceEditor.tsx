'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import type { Locale } from '@/lib/i18n/config';
import { MAX_ITEMS, type SandboxAction, type SandboxSnapshot, type SandboxWorkspace } from '@/lib/sandbox/model';
import { WorkspacePreview } from './WorkspacePreview';

type Localized = { ar: string; en: string };
type Props = {
  slug: string;
  locale: Locale;
  initial: SandboxSnapshot | null;
  defaults: SandboxWorkspace;
  catalogLabel: Localized;
  requestsLabel: Localized;
  statusLabels: Record<SandboxWorkspace['requestStatuses'][number], Localized>;
  subjects: Localized[];
};

const inputClass = 'mt-1 block min-h-11 w-full rounded border border-slate-400 bg-white px-3 py-2 text-sm';
const actionClass = 'inline-flex min-h-11 items-center justify-center rounded border border-slate-400 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50';
const primaryClass = 'inline-flex min-h-11 items-center justify-center rounded bg-[#173e64] px-4 py-2 text-sm font-semibold text-white hover:bg-[#102e4b] disabled:opacity-50';
const panelClass = 'min-w-0 space-y-4 border border-slate-200 bg-white p-4 sm:p-6';

const errors: Record<string, Localized> = {
  capacity: { ar: 'وصلت المساحات النشطة إلى الحد الأقصى. حاول مرة أخرى لاحقاً.', en: 'All workspace slots are in use. Try again later.' },
  invalid: { ar: 'راجع الحقول المطلوبة وحاول الحفظ مرة أخرى.', en: 'Check the required fields and try saving again.' },
  expired: { ar: 'انتهت الجلسة. أعد تحميل الصفحة لبدء مساحة جديدة.', en: 'This session expired. Reload the page to open a new workspace.' },
  conflict: { ar: 'حُفظت نسخة أحدث في نافذة أخرى. أعد تحميل الصفحة لعرضها.', en: 'A newer version was saved in another tab. Reload to see the latest version.' },
  rateLimit: { ar: 'انتظر دقيقة قبل المحاولة مرة أخرى.', en: 'Wait a minute before trying again.' },
  tooLarge: { ar: 'قلّل حجم المحتوى وحاول مجدداً.', en: 'Shorten the workspace content and try again.' },
  unavailable: { ar: 'تعذر الاتصال بالمساحة. حاول مرة أخرى.', en: 'The workspace could not be reached. Try again.' },
};

function BilingualFields({ label, value, update, multiline = false }: {
  label: string; value: Localized; update: (next: Localized) => void; multiline?: boolean;
}) {
  const Control = multiline ? 'textarea' : 'input';
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(['ar', 'en'] as const).map(language => (
        <label key={language} className="min-w-0 text-sm font-semibold">
          {label} <span lang={language} className="font-normal">({language === 'ar' ? 'العربية' : 'English'})</span>
          <Control dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} required
            className={inputClass} maxLength={multiline ? 240 : 100} value={value[language]}
            onChange={event => update({ ...value, [language]: event.target.value })} />
        </label>
      ))}
    </div>
  );
}

export function WorkspaceEditor({ locale, slug, initial, defaults, catalogLabel, requestsLabel, statusLabels, subjects }: Props) {
  const ar = locale === 'ar';
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const [revision, setRevision] = useState(initial?.revision ?? null);
  const [draft, setDraft] = useState(initial?.workspace ?? defaults);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dirty, setDirty] = useState(false);

  function change(patch: Partial<SandboxWorkspace>) {
    setDraft(current => ({ ...current, ...patch }));
    setDirty(true);
    setSaved('');
  }

  async function send(action: SandboxAction) {
    setBusy(true);
    setSaved('');
    setError('');
    try {
      const response = await fetch('/api/sandbox/' + slug, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action),
      });
      const data = await response.json();
      if (!response.ok) {
        const message = typeof data.error === 'string' && Object.hasOwn(errors, data.error) ? errors[data.error] : errors.unavailable;
        setError(message[locale]);
        return;
      }
      const snapshot: SandboxSnapshot = data;
      setRevision(snapshot.revision);
      setDraft(snapshot.workspace);
      setDirty(false);
      setConfirmReset(false);
      if (action.action === 'save') setSaved(t('تم حفظ التعديلات.', 'Your changes were saved.'));
      if (action.action === 'reset') setSaved(t('أُعيدت البيانات الأصلية.', 'Sample data restored.'));
    } catch {
      setError(errors.unavailable[locale]);
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (revision !== null && !busy && dirty) void send({ action: 'save', revision, workspace: draft });
  }

  function editItem(index: number, patch: Partial<SandboxWorkspace['catalog'][number]>) {
    change({ catalog: draft.catalog.map((item, i) => i === index ? { ...item, ...patch } : item) });
  }

  const busyLabel = t('جارٍ التنفيذ…', 'Working…');
  const feedback = (
    <div className="space-y-1 text-sm">
      {error && <p role="alert" className="font-semibold text-red-800">{error}</p>}
      <p role="status" className="text-slate-700">{busy ? busyLabel : saved}</p>
    </div>
  );

  if (revision === null) {
    return (
      <section className={panelClass}>
        <h2 className="text-xl font-semibold">{t('جرّب إدارة الموقع', 'Try managing this website')}</h2>
        <p className="text-sm leading-relaxed text-slate-700">{t('عدّل الهوية والمحتوى، وغيّر حالة طلب نموذجي، ثم افتح معاينة خاصة.', 'Edit branding and content, move a sample request through its workflow, then open your private preview.')}</p>
        <button type="button" className={primaryClass} disabled={busy} onClick={() => void send({ action: 'open' })}>
          {t('فتح مساحة العمل', 'Open workspace')}
        </button>
        {feedback}
      </section>
    );
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={primaryClass} disabled={busy || !dirty}>{t('حفظ التعديلات', 'Save changes')}</button>
        <button type="button" className={actionClass} aria-expanded={showPreview} aria-controls="workspace-preview"
          onClick={() => setShowPreview(!showPreview)}>{showPreview ? t('إخفاء المعاينة', 'Hide live preview') : t('معاينة التعديلات الحالية', 'Preview current edits')}</button>
        <Link className={actionClass} href={'/' + locale + '/studio/' + slug + '?view=preview'} prefetch={false}>{t('عرض النسخة المحفوظة', 'View saved preview')}</Link>
      </div>
      {feedback}
      <div id="workspace-preview" hidden={!showPreview}>
        {showPreview && <WorkspacePreview locale={locale} workspace={draft} catalogLabel={catalogLabel[locale]} />}
      </div>
      <fieldset disabled={busy} className="grid min-w-0 gap-5 lg:grid-cols-2">
        <section className={panelClass}>
          <h2 className="text-xl font-semibold">{t('هوية الموقع', 'Site identity')}</h2>
          <BilingualFields label={t('اسم العلامة', 'Brand name')} value={draft.brand} update={brand => change({ brand })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">{t('علامة الشعار النصية', 'Text logo mark')}
              <input autoComplete="off" className={inputClass} maxLength={8} required value={draft.mark} onChange={e => change({ mark: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">{t('اللون المميز', 'Accent color')}
              <input type="color" className={inputClass} value={draft.accent} onChange={e => change({ accent: e.target.value })} />
            </label>
          </div>
        </section>
        <section className={panelClass}>
          <h2 className="text-xl font-semibold">{t('محتوى الصفحة', 'Page content')}</h2>
          <BilingualFields label={t('العنوان', 'Headline')} value={draft.headline} update={headline => change({ headline })} />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label className="inline-flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.showIntro} onChange={e => change({ showIntro: e.target.checked })} />
              {t('عرض المقدمة', 'Show introduction')}
            </label>
            <label className="inline-flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.showCatalog} onChange={e => change({ showCatalog: e.target.checked })} />
              {t('عرض الكتالوج', 'Show catalog')}
            </label>
          </div>
          <BilingualFields label={t('المقدمة', 'Introduction')} value={draft.intro} update={intro => change({ intro })} multiline />
          <label className="block text-sm font-semibold">{t('ترتيب الأقسام', 'Section order')}
            <select className={inputClass} value={draft.sections[0]} onChange={e => change({ sections: e.target.value === 'intro' ? ['intro', 'catalog'] : ['catalog', 'intro'] })}>
              <option value="intro">{t('المقدمة أولاً', 'Introduction first')}</option>
              <option value="catalog">{t('الكتالوج أولاً', 'Catalog first')}</option>
            </select>
          </label>
        </section>
        <section className={panelClass}>
          <h2 className="text-xl font-semibold">{catalogLabel[locale]}</h2>
          {draft.catalog.map((item, index) => (
            <fieldset key={item.id} className="min-w-0 space-y-3 border border-slate-200 p-3">
              <legend className="max-w-full break-words px-1 text-sm font-semibold">{item.title[locale] || t('عنصر جديد', 'New item')}</legend>
              <BilingualFields label={t('الاسم', 'Item name')} value={item.title} update={title => editItem(index, { title })} />
              <BilingualFields label={t('الوصف', 'Description')} value={item.description} update={description => editItem(index, { description })} multiline />
              <button className={actionClass} type="button" onClick={() => change({ catalog: draft.catalog.filter(entry => entry.id !== item.id) })}
                aria-label={t('حذف', 'Remove') + ' ' + item.title[locale]}>{t('حذف العنصر', 'Remove item')}</button>
            </fieldset>
          ))}
          {!draft.catalog.length && <p className="text-sm text-slate-700">{t('لا توجد عناصر في الكتالوج.', 'No catalog items yet.')}</p>}
          <button className={actionClass} type="button" disabled={draft.catalog.length >= MAX_ITEMS} onClick={() => {
            const item = { id: crypto.randomUUID(), title: { ar: '', en: '' }, description: { ar: '', en: '' } };
            change({ catalog: [...draft.catalog, item] });
          }}>{t('إضافة عنصر', 'Add item')}</button>
          {draft.catalog.length >= MAX_ITEMS && <p className="text-sm">{t('بلغت الحد الأقصى للعناصر.', 'Catalog item limit reached.')}</p>}
        </section>
        <section className={panelClass}>
          <h2 className="text-xl font-semibold">{requestsLabel[locale]}</h2>
          <p className="text-sm text-slate-600">{t('سجلات نموذجية للتدرب على متابعة الطلبات.', 'Sample records for practicing request management.')}</p>
          <dl className="grid grid-cols-3 gap-2">
            {Object.entries(statusLabels).map(([value, label]) => (
              <div key={value} className="min-w-0 break-words border-t-2 border-slate-500 bg-slate-100 p-2 sm:p-3">
                <dt className="text-xs text-slate-700">{label[locale]}</dt>
                <dd className="text-lg font-semibold">{draft.requestStatuses.filter(status => status === value).length}</dd>
              </div>
            ))}
          </dl>
          <ol className="space-y-3">
            {subjects.map((subject, index) => (
              <li key={subject.en} className="border border-slate-200 p-3">
                <label className="block text-sm font-semibold">
                  {subject[locale]} <span className="text-xs text-slate-600" dir="ltr">S-{index + 1}</span>
                  <select className={inputClass} value={draft.requestStatuses[index]} onChange={e => {
                    const next = [...draft.requestStatuses] as SandboxWorkspace['requestStatuses'];
                    next[index] = e.target.value as keyof typeof statusLabels;
                    change({ requestStatuses: next });
                  }}>
                    {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label[locale]}</option>)}
                  </select>
                </label>
              </li>
            ))}
          </ol>
        </section>
      </fieldset>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-300 pt-4">
        <button type="submit" className={primaryClass} disabled={busy || !dirty}>{t('حفظ التعديلات', 'Save changes')}</button>
        {confirmReset ? (
          <>
            <p className="w-full text-sm">{t('ستُحذف تعديلات هذا القطاع وتُستعاد بياناته النموذجية.', 'This will discard changes in this industry workspace and restore the sample data.')}</p>
            <button type="button" className={actionClass} disabled={busy} onClick={() => void send({ action: 'reset', revision })}>{t('تأكيد الاستعادة', 'Confirm reset')}</button>
            <button type="button" className={actionClass} onClick={() => setConfirmReset(false)}>{t('إلغاء', 'Cancel')}</button>
          </>
        ) : (
          <button type="button" className={actionClass} disabled={busy} onClick={() => setConfirmReset(true)}>{t('استعادة البيانات الأصلية', 'Reset sample data')}</button>
        )}
        {dirty && <p className="text-sm text-slate-700">{t('هناك تعديلات لم تُحفظ.', 'You have unsaved changes.')}</p>}
      </div>
      {(error || saved) && <p className="text-sm font-semibold text-slate-800">{error || saved}</p>}
    </form>
  );
}
