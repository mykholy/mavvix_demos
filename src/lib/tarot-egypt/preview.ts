import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { SANDBOX_COOKIE } from '@/lib/sandbox/model';
import { readSandbox } from '@/lib/sandbox/store';
export async function tarotPreview(locale:string) {
 if(process.env.MAVVIX_TAROT_PREVIEW !== 'enabled' || (locale !== 'ar' && locale !== 'en')) notFound();
 return {locale: locale as 'ar' | 'en', initial:readSandbox((await cookies()).get(SANDBOX_COOKIE)?.value,'tarot-egypt')};
}
