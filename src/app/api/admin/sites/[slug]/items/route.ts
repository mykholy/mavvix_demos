import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/security/auth';
import { getSiteBySlug } from '@/lib/db/repositories';
import { updateDomainItem, createDomainItem, deleteDomainItem, siteOwnsDomainItem, inCmsTransaction } from '@/lib/db/cms';

export async function POST(req: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('mavvix_admin_session')?.value;
    const admin = token ? verifySessionToken(token) : null;

    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized / غير مصرح' }, { status: 401 });
    }

    if (admin.role === 'viewer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { slug } = params;
    const site = getSiteBySlug(slug);
    if (!site) {
      return NextResponse.json({ error: 'Site not found / الموقع غير موجود' }, { status: 404 });
    }

    const body = await req.json();
    const { action = 'create', itemId, itemData } = body;

    if ((action === 'update' || action === 'delete') &&
        (typeof itemId !== 'string' || !siteOwnsDomainItem(slug, itemId))) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const refreshSite = () => {
      for (const locale of ['ar', 'en']) revalidatePath('/' + locale + '/preview/' + slug, 'layout');
    };

    if (action === 'create') {
      const res = inCmsTransaction(() => createDomainItem(slug, itemData));
      refreshSite();
      return NextResponse.json({ success: true, item: res });
    } else if (action === 'update') {
      if (!itemId) return NextResponse.json({ error: 'Missing itemId' }, { status: 400 });
      inCmsTransaction(() => updateDomainItem(slug, itemId, itemData));
      refreshSite();
      return NextResponse.json({ success: true });
    } else if (action === 'delete') {
      if (!itemId) return NextResponse.json({ error: 'Missing itemId' }, { status: 400 });
      inCmsTransaction(() => deleteDomainItem(slug, itemId));
      refreshSite();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Error handling items API:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

