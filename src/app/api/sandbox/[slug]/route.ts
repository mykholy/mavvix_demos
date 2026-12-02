import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getRequestIdentity } from '@/lib/security/rate-limit';
import { SANDBOX_COOKIE, SESSION_SECONDS, sandboxActionSchema } from '@/lib/sandbox/model';
import { getSandboxSector } from '@/lib/sandbox/seeds';
import { tarotDefaults } from '@/lib/tarot-egypt/content';
import {tarotAllowed,TAROT_ACCESS_COOKIE} from '@/lib/tarot-egypt/access';
import { openSandbox, writeSandbox } from '@/lib/sandbox/store';

export const runtime = 'nodejs';

const MAX_BODY_BYTES = 65_536;
const json = (body: object, status = 200) => NextResponse.json(body, {
  status,
  headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
});

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return { error: 'invalid' } as const;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let total = 0;
  let body = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return { error: 'tooLarge' } as const;
      }
      body += decoder.decode(value, { stream: true });
    }
    return { value: JSON.parse(body + decoder.decode()) as unknown };
  } catch {
    return { error: 'invalid' } as const;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const host = request.headers.get('host');
  const origin = process.env.MAVVIX_SANDBOX_ORIGIN || (host && `${request.nextUrl.protocol}//${host}`);
  const site = request.headers.get('sec-fetch-site');
  if (!origin || request.headers.get('origin') !== origin || (site && site !== 'same-origin')) {
    return json({ error: 'origin' }, 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return json({ error: 'invalid' }, 415);
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return json({ error: 'tooLarge' }, 413);

  const { slug } = await params;
  const sector = getSandboxSector(slug) ?? (slug === 'tarot-egypt' && tarotAllowed(request.headers,request.cookies.get(TAROT_ACCESS_COOKIE)?.value) ? { defaults: tarotDefaults } : null);
  if (!sector) return json({ error: 'unknown' }, 404);
  const throttle = checkRateLimit(`sandbox:${getRequestIdentity(request)}`, 120);
  if (!throttle.allowed) {
    const response = json({ error: 'rateLimit' }, 429);
    response.headers.set('Retry-After', String(throttle.retryAfter));
    return response;
  }

  const body = await readBody(request);
  if (body.error) return json({ error: body.error }, body.error === 'tooLarge' ? 413 : 400);
  const parsed = sandboxActionSchema.safeParse(body.value);
  if (!parsed.success) return json({ error: 'invalid' }, 422);

  const action = parsed.data;
  const token = request.cookies.get(SANDBOX_COOKIE)?.value;
  if (action.action === 'open') {
    const result = openSandbox(token, slug, sector.defaults);
    if (result.error) return json({ error: result.error }, 503);
    const response = json(result.snapshot);
    if (result.newToken) response.cookies.set(SANDBOX_COOKIE, result.newToken, {
      httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_SECONDS, path: '/',
    });
    return response;
  }

  const result = writeSandbox(token, slug, action.revision, action.action === 'reset' ? sector.defaults : action.workspace);
  if (result.error) {
    const statuses = { expired: 401, conflict: 409, tooLarge: 413, rateLimit: 429 };
    return json({ error: result.error }, statuses[result.error]);
  }
  return json(result.snapshot);
}
