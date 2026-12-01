import {existsSync} from 'node:fs';
import path from 'node:path';
import photos from './reference-photos.json';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import {tarotAllowed,TAROT_ACCESS_COOKIE} from './access';
import { SANDBOX_COOKIE } from '@/lib/sandbox/model';
import { readSandbox, readTarotCommerce, readTarotMediaKeys } from '@/lib/sandbox/store';
export async function tarotPreview(locale:string) {
 if(process.env.MAVVIX_TAROT_PREVIEW !== 'enabled' || (locale !== 'ar' && locale !== 'en')) notFound();
 const jar=await cookies();
 if(!tarotAllowed(await headers(),jar.get(TAROT_ACCESS_COOKIE)?.value))notFound();
 const token=jar.get(SANDBOX_COOKIE)?.value;
 return {locale: locale as 'ar' | 'en', initial:readSandbox(token,'tarot-egypt'), commerce:readTarotCommerce(token),media:readTarotMediaKeys(token),references:photos.filter(p=>existsSync(path.join(process.cwd(),'public',p.local)))};
}
