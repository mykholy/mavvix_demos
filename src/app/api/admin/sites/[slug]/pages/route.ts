import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/security/auth';
import { getSiteBySlug } from '@/lib/db/repositories';
import { getSitePages, createCustomPage, updateCustomPage, deleteCustomPage, siteOwnsCmsPage, getCmsPublicationHistory, restoreCmsPublication, writeNativeHomePublication } from '@/lib/db/cms';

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

    const pageId = req.nextUrl.searchParams.get('pageId');
    if (pageId) {
      if (!siteOwnsCmsPage(slug, pageId)) return NextResponse.json({ error: 'Page not found' }, { status: 404 });
      return NextResponse.json({ revisions: getCmsPublicationHistory(slug, pageId) }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
    const pages = getSitePages(slug);
    return NextResponse.json({ pages }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error: any) {
    console.error('Error fetching pages:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('mavvix_admin_session')?.value;
    const admin = token ? verifySessionToken(token) : null;

    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (admin.role === 'viewer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { slug } = params;
    const site = getSiteBySlug(slug);
    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 });
    }

    if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
      return NextResponse.json({ error: 'Expected JSON' }, { status: 415 });
    }
    const body = await req.json();
    const newPage = createCustomPage(slug, body);
    return NextResponse.json({ success: true, page: newPage });
  } catch (error: any) {
    console.error('Error creating custom page:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PUT(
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
    const { pageId, restoreRevision, homePublication, ...updates } = body;
    if (!pageId) {
      return NextResponse.json({ error: 'Missing pageId' }, { status: 400 });
    }
    if (typeof pageId !== 'string' || !siteOwnsCmsPage((await params).slug, pageId)) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    if (homePublication !== undefined) {
      if (homePublication !== 'publish' && homePublication !== 'unpublish') {
        return NextResponse.json({ error: 'Invalid publication action' }, { status: 400 });
      }
      const { slug } = await params;
      if (!writeNativeHomePublication(slug, pageId, homePublication === 'publish')) {
        return NextResponse.json({ error: 'Homepage not found' }, { status: 404 });
      }
      for (const locale of ['ar', 'en']) revalidatePath('/' + locale + '/preview/' + slug);
      return NextResponse.json({ success: true });
    }

    if (restoreRevision !== undefined) {
      if (!Number.isSafeInteger(restoreRevision) || restoreRevision < 1) {
        return NextResponse.json({ error: 'Invalid revision' }, { status: 400 });
      }
      if (!restoreCmsPublication((await params).slug, pageId, restoreRevision)) {
        return NextResponse.json({ error: 'Revision not found' }, { status: 404 });
      }
    } else {
      if (updates.status !== undefined && updates.status !== 'draft' && updates.status !== 'published') {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      updateCustomPage(pageId, updates);
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error updating custom page:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(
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

    const { searchParams } = new URL(req.url);
    const pageId = searchParams.get('pageId');
    if (!pageId) {
      return NextResponse.json({ error: 'Missing pageId' }, { status: 400 });
    }
    if (!siteOwnsCmsPage((await params).slug, pageId)) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    deleteCustomPage(pageId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting custom page:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

