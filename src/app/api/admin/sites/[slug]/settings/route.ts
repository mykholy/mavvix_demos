import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifySessionToken } from '@/lib/security/auth';
import { getSiteBySlug } from '@/lib/db/repositories';
import { getDb } from '@/lib/db';

const text = z.string().trim().max(500);
const color = z.string().regex(/^#[\da-f]{6}(?:[\da-f]{2})?$/i);
const externalUrl = z.string().trim().max(2048).refine(value => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
});
const link = z.union([externalUrl, z.string().trim().max(2048).regex(/^\/(?![\/\\])[^\\\u0000-\u0020]*$/)]);
const settingsSchema = z.strictObject({
  nameAr: z.string().trim().min(1).max(100).optional(),
  nameEn: z.string().trim().min(1).max(100).optional(),
  themeUpdates: z.strictObject({
    metaTitleAr: text, metaTitleEn: text, metaDescAr: text, metaDescEn: text,
    contactPhone: text, contactWhatsapp: text, contactEmail: text,
    contactAddressAr: text, contactAddressEn: text,
    logoMode: z.enum(['text', 'image']), logoUrl: link, faviconUrl: link,
    logoTextAr: text, logoTextEn: text, logoSubtitleAr: text, logoSubtitleEn: text,
    primaryColor: color, secondaryColor: color, surfaceColor: color, glowColor: color,
    fontFamilyAr: text, fontFamilyEn: text,
    socialInstagram: externalUrl, socialLinkedin: externalUrl, socialTwitter: externalUrl, socialFacebook: externalUrl,
    announcementActive: z.boolean(), announcementTextAr: text, announcementTextEn: text, announcementUrl: link,
  }).partial().optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const token = req.cookies.get('mavvix_admin_session')?.value;
  const admin = token ? verifySessionToken(token) : null;
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (admin.role === 'viewer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  let body: unknown;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid site settings', fields: parsed.error.issues.map(issue => issue.path.join('.')) }, { status: 422 });
  }

  const { slug } = await params;
  const db = getDb();
  try {
    db.exec('BEGIN IMMEDIATE');
    try {
      const site = getSiteBySlug(slug);
      if (!site) {
        db.exec('ROLLBACK');
        return NextResponse.json({ error: 'Site not found' }, { status: 404 });
      }

      const { nameAr = site.name_ar, nameEn = site.name_en, themeUpdates = {} } = parsed.data;
      const current = JSON.parse(site.theme_json);
      const theme = JSON.stringify({ ...current, ...themeUpdates });
      const legacy = db.prepare('SELECT id FROM demo_sites WHERE slug = ?').get(slug);

      db.prepare(
        'INSERT INTO site_theme_overrides (slug, name_ar, name_en, theme_json, updated_at) ' +
        'VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) ' +
        'ON CONFLICT(slug) DO UPDATE SET name_ar = excluded.name_ar, name_en = excluded.name_en, ' +
        'theme_json = excluded.theme_json, updated_at = CURRENT_TIMESTAMP',
      ).run(slug, nameAr, nameEn, theme);

      if (legacy) {
        db.prepare('UPDATE demo_sites SET name_ar = ?, name_en = ?, theme_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(nameAr, nameEn, theme, legacy.id);
      }

      db.prepare(
        "INSERT INTO admin_audit_log (id, admin_id, site_id, action, entity_type, entity_id, metadata_json) " +
        "VALUES (?, ?, ?, 'update_site_settings', 'demo_site', ?, ?)",
      ).run(randomUUID(), admin.id, legacy?.id ?? null, slug, JSON.stringify({
        changedThemeFields: Object.keys(themeUpdates),
        nameChanged: nameAr !== site.name_ar || nameEn !== site.name_en,
      }));

      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    for (const locale of ['ar', 'en']) revalidatePath('/' + locale + '/preview/' + slug, 'layout');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Site settings transaction failed', error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: 'Could not save site settings' }, { status: 500 });
  }
}
