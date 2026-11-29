import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n/config';
import { ownerText, readOwnerPresentation, safeOwnerUrl } from '@/lib/db/owner-presentation';

type Props = { sector: string; locale: Locale };
const hex = (value: string, fallback: string) => /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(value) ? value.slice(0, 7) : fallback;
const font = (value: string) => /^[\p{L}\p{N} -]{1,60}$/u.test(value) ? value + ', sans-serif' : undefined;

export function OwnerBrand({ sector, locale, children }: Props & { children?: ReactNode }) {
  const settings = readOwnerPresentation(sector);
  if (!settings) return children ?? null;
  const ar = locale === 'ar';
  const text = (key: string) => ownerText(settings.theme, key);
  const name = (ar ? settings.name_ar : settings.name_en) || text(ar ? 'logoTextAr' : 'logoTextEn');
  const logoText = text(ar ? 'logoTextAr' : 'logoTextEn');
  if (!name) return children ?? null;
  const subtitle = text(ar ? 'logoSubtitleAr' : 'logoSubtitleEn');
  const logo = text('logoMode') === 'image' ? safeOwnerUrl(text('logoUrl')) : '';
  return <span data-owner-brand={sector} className="inline-flex min-w-0 max-w-[36vw] items-center gap-2 border-s-4 ps-2 sm:max-w-48"
    style={{ borderColor: hex(text('primaryColor'), '#1667F5'), fontFamily: font(text(ar ? 'fontFamilyAr' : 'fontFamilyEn')) }}>
    {/* Owner-configured image URLs may use any HTTPS host. */}
    {logo && <img src={logo} alt="" className="h-8 w-8 shrink-0 object-contain sm:h-10 sm:w-10" />}
    <span className="min-w-0 break-words text-sm font-bold sm:text-base">
      {name}
      {(subtitle || (logoText !== name && logoText)) && <small className="block text-[10px] font-medium leading-tight">{subtitle || logoText}</small>}
    </span>
  </span>;
}

export function OwnerAnnouncement({ sector, locale }: Props) {
  const settings = readOwnerPresentation(sector);
  if (!settings || settings.theme.announcementActive !== true) return null;
  const theme = settings.theme;
  const message = ownerText(theme, locale === 'ar' ? 'announcementTextAr' : 'announcementTextEn');
  if (!message) return null;
  const href = safeOwnerUrl(ownerText(theme, 'announcementUrl'));
  return <div data-owner-announcement className="px-4 py-2 text-center text-sm">
    <span className="inline-block rounded bg-white px-3 py-1 text-slate-900"
      style={{ borderBottom: '3px solid ' + hex(ownerText(theme, 'primaryColor'), '#1667F5') }}>
      {href ? <a className="underline underline-offset-2" href={href}>{message}</a> : message}
    </span>
  </div>;
}

export function OwnerContact({ sector, locale }: Props) {
  const settings = readOwnerPresentation(sector);
  if (!settings) return null;
  const ar = locale === 'ar';
  const value = (key: string) => ownerText(settings.theme, key);
  const address = value(ar ? 'contactAddressAr' : 'contactAddressEn');
  const phone = value('contactPhone').replace(/[\s()-]/g, '');
  const whatsapp = value('contactWhatsapp').replace(/[\s()+-]/g, '');
  const email = value('contactEmail');
  const links = [
    { label: ar ? 'اتصال' : 'Call', href: /^\+?[0-9]{7,15}$/.test(phone) ? 'tel:' + phone : '' },
    { label: ar ? 'واتساب' : 'WhatsApp', href: /^[1-9][0-9]{7,14}$/.test(whatsapp) ? 'https://wa.me/' + whatsapp : '' },
    { label: ar ? 'البريد الإلكتروني' : 'Email', href: /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email) ? 'mailto:' + email : '' },
    ...[['Instagram', 'socialInstagram'], ['LinkedIn', 'socialLinkedin'], ['X', 'socialTwitter'], ['Facebook', 'socialFacebook']]
      .map(([label, key]) => ({ label, href: safeOwnerUrl(value(key), false) })),
  ].filter(link => link.href);
  if (!address && !links.length) return null;
  return <section data-owner-contact className="mx-auto mt-8 max-w-7xl px-5 sm:px-8">
    <div className="rounded border border-slate-300 bg-white p-4 text-slate-900">
      <h2 className="text-sm font-bold">{ar ? 'بيانات التواصل' : 'Contact details'}</h2>
      {address && <p className="mt-1 break-words text-sm">{address}</p>}
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {links.map(link => <li key={link.label}><a className="underline underline-offset-2" href={link.href}>{link.label}</a></li>)}
      </ul>
    </div>
  </section>;
}
