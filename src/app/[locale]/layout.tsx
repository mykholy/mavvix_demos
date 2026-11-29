import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import { notFound } from 'next/navigation';
import { locales, getDirection, type Locale } from '@/lib/i18n/config';
export const viewport: Viewport = {
  themeColor: '#08132D',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: { default: 'Mavvix | Digital Experiences & Commercial Platform Factory', template: '%s | Mavvix' },
  description: 'Enterprise digital experiences and commercial web platforms built by Mavvix Software.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  icons: { icon: '/assets/mavvix/favicon.ico', apple: '/assets/mavvix/apple-touch-icon.png' },
};

export function generateStaticParams() { return locales.map(locale => ({ locale })); }
export default async function LocaleLayout(props: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const params = await props.params;

  const {
    children
  } = props;

  if (!locales.includes(params.locale as Locale)) notFound();
  const loc = params.locale as Locale;
  return (
    <html lang={loc} dir={getDirection(loc)} className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased min-h-screen flex flex-col">
        <div lang={loc} dir={getDirection(loc)} className={loc === 'ar' ? 'font-arabic' : 'font-sans'}>
          <main className="min-h-screen flex flex-col">{children}</main>
        </div>
      </body>
    </html>
  );
}
