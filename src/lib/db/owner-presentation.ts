import type { Metadata } from 'next';
import { cache } from 'react';
import { queryOne } from '@/lib/db';
import type { Locale } from '@/lib/i18n/config';

export const readOwnerPresentation = cache((slug: string) => {
  const row = queryOne<{ name_ar: string | null; name_en: string | null; theme_json: string }>(
    'SELECT name_ar, name_en, theme_json FROM site_theme_overrides WHERE slug = ?', [slug],
  );
  if (!row) return null;
  try {
    const theme: unknown = JSON.parse(row.theme_json);
    if (!theme || typeof theme !== 'object' || Array.isArray(theme)) return null;
    return { ...row, theme: theme as Record<string, unknown> };
  } catch {
    return null;
  }
});

export function ownerText(theme: Record<string, unknown>, key: string) {
  const value = theme[key];
  return typeof value === 'string' ? value.trim() : '';
}

export function safeOwnerUrl(value: string, local = true) {
  if (!value || [...value].some(char => char.charCodeAt(0) <= 32 || char === '\\')) return '';
  if (local && value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

export function withOwnerMetadata(slug: string, locale: Locale, defaults: Metadata): Metadata {
  const settings = readOwnerPresentation(slug);
  if (!settings) return defaults;
  const suffix = locale === 'ar' ? 'Ar' : 'En';
  const title = ownerText(settings.theme, 'metaTitle' + suffix);
  const description = ownerText(settings.theme, 'metaDesc' + suffix);
  const favicon = safeOwnerUrl(ownerText(settings.theme, 'faviconUrl'));
  return {
    ...defaults,
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(favicon ? { icons: { icon: favicon } } : {}),
    ...(defaults.openGraph ? {
      openGraph: { ...defaults.openGraph, ...(title ? { title } : {}), ...(description ? { description } : {}) },
    } : {}),
  };
}
