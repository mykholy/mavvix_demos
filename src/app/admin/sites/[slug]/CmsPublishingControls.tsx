'use client';

import { useState } from 'react';
import Link from 'next/link';

export function CmsPublishingControls({ endpoint, pageId, previewUrl, ar, busy, onStatus, nativeHome }: {
  endpoint: string;
  pageId: string;
  previewUrl: string;
  ar: boolean;
  busy: boolean;
  nativeHome?: boolean;
  onStatus: (status: 'published' | 'draft') => void;
}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [history, setHistory] = useState<{ revision: number }[] | null>(null);
  const button = 'min-h-10 rounded border border-slate-600 px-3 py-2 font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-50';

  async function run(update?: { status: 'published' | 'draft' } | { restoreRevision: number }) {
    setPending(true);
    setFailed(false);
    setMessage('');
    try {
      if (update) {
        const result = await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pageId, ...(nativeHome && 'status' in update
            ? { homePublication: update.status === 'published' ? 'publish' : 'unpublish' } : update) }),
        });
        if (!result.ok) throw new Error('Publication update failed');
        if (!nativeHome) onStatus('status' in update ? update.status : 'published');
        setMessage(ar ? 'تم تحديث النشر.' : 'Publication updated.');
        if (!history) return;
      }
      const response = await fetch(endpoint + '?pageId=' + encodeURIComponent(pageId), { cache: 'no-store' });
      if (!response.ok) throw new Error('Publication history failed');
      setHistory((await response.json()).revisions);
    } catch {
      setFailed(true);
      setMessage(ar ? 'تعذّر إكمال العملية. حاول مجدداً.' : 'The request could not be completed. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-3 border-t border-slate-700 pt-4 text-sm">
      <p className="text-slate-300">{ar ? 'احفظ تعديلات الأقسام قبل معاينة المسودة أو نشرها.' : 'Save section changes before previewing or publishing the draft.'}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={nativeHome ? previewUrl : previewUrl + '?preview=draft'} target="_blank" prefetch={false} className={button}>{ar ? 'معاينة المسودة' : 'Preview draft'}</Link>
        <button type="button" className={button} disabled={busy || pending} onClick={() => void run({ status: 'published' })}>{ar ? 'نشر المسودة المحفوظة' : 'Publish saved draft'}</button>
        <button type="button" className={button} disabled={busy || pending} onClick={() => void run({ status: 'draft' })}>{ar ? 'إلغاء النشر' : 'Unpublish'}</button>
        {!nativeHome && <button type="button" className={button} disabled={busy || pending} onClick={() => void run()}>{ar ? 'سجل النشر' : 'Publication history'}</button>}
      </div>
      {history && (history.length ? (
        <ul className="space-y-1">
          {history.map(({ revision }) => <li key={revision}><button type="button" disabled={busy || pending} className={button} onClick={() => void run({ restoreRevision: revision })}>{ar ? 'استعادة النسخة ' : 'Restore publication '}{revision}</button></li>)}
        </ul>
      ) : <p>{ar ? 'لا توجد نسخ منشورة.' : 'There are no published revisions.'}</p>)}
      {message && <p role={failed ? 'alert' : 'status'}>{message}</p>}
    </section>
  );
}
