import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/security/auth';
import { getSiteBySlug } from '@/lib/db/repositories';
import { getPageByRouteKey, savePageSections, siteOwnsCmsPage } from '@/lib/db/cms';

export async function GET(req: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const token = req.cookies.get('mavvix_admin_session')?.value;
  if (!token || !verifySessionToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const params = await props.params;
  try {
    const { slug } = params;
    const site = getSiteBySlug(slug);
    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const routeKey = searchParams.get('routeKey') || '/';

    const res = getPageByRouteKey(slug, routeKey);
    if (!res) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json({ page: res.page, sections: res.sections }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error: any) {
    console.error('Error fetching sections:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('mavvix_admin_session')?.value;
    const admin = token ? verifySessionToken(token) : null;

    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (admin.role === 'viewer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
      return NextResponse.json({ error: 'Expected JSON' }, { status: 415 });
    }
    const body = await req.json();
    const { pageId, sections } = body;

    if (typeof pageId !== 'string' || !pageId || !Array.isArray(sections)) {
      return NextResponse.json({ error: 'Invalid payload: pageId and sections array required' }, { status: 400 });
    }
    if (!siteOwnsCmsPage((await params).slug, pageId)) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    if (sections.some(section => !section || (section.id != null && typeof section.id !== 'string') ||
      typeof section.section_type !== 'string' || !section.settings || typeof section.settings !== 'object')) {
      return NextResponse.json({ error: 'Invalid sections' }, { status: 400 });
    }
    if (!savePageSections(pageId, sections)) {
      return NextResponse.json({ error: 'Section IDs must belong to this page' }, { status: 409 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error saving sections:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
