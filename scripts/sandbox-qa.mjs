import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { sectorsFromRegistry } from './visual-scope.mjs';

const base = new URL(process.env.MAVVIX_SANDBOX_QA_URL || 'http://127.0.0.1:31468');
assert.equal(base.hostname, '127.0.0.1', 'Use a disposable local server and SQLite databases');
const sandboxPath = process.env.MAVVIX_SANDBOX_DB_PATH;
const livePath = process.env.SQLITE_DB_PATH;
assert.ok(sandboxPath && livePath && sandboxPath !== livePath, 'Provide separate disposable SQLite files');
assert.ok(process.env.ADMIN_BOOTSTRAP_EMAIL && process.env.ADMIN_BOOTSTRAP_PASSWORD, 'Use disposable owner login credentials');

const packages = process.env.MAVVIX_VISUAL_QA_PACKAGES || '/tmp/mavvix-visual-qa';
const { chromium } = await import(pathToFileURL(join(packages, 'node_modules/playwright/index.mjs')).href);
const axe = join(packages, 'node_modules/axe-core/axe.min.js');
const out = process.env.MAVVIX_SANDBOX_QA_OUTPUT || join('test-results', 'premium-sandbox');
mkdirSync(out, { recursive: true });
const sectors = sectorsFromRegistry(readFileSync('src/lib/verticals/registry.ts', 'utf8'));
const stages = [];
const shots = [];
const studioPath = '/en/studio/construction';
const sandboxEndpoint = '/api/sandbox/construction';
const adminPages = '/api/admin/sites/construction/pages';
const adminSections = '/api/admin/sites/construction/sections';

function snapshotLive() {
  const db = new DatabaseSync(livePath, { readOnly: true });
  try {
    return Object.fromEntries(db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all()
      .map(({ name }) => [name, db.prepare('SELECT * FROM "' + name.replaceAll('"', '""') + '" ORDER BY rowid').all()]));
  } finally {
    db.close();
  }
}

function tag(message) {
  stages.push(message);
  console.log('PASS ' + message);
}

const tarotPassword=randomUUID()+randomUUID();
const tarotCredentials={username:'tarot',password:tarotPassword};
let browser;
let serverLog = '';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', base.port, '-H', base.hostname], {
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', MAVVIX_TAROT_PREVIEW: 'enabled', MAVVIX_TAROT_PREVIEW_PASSWORD: tarotPassword },
  stdio: ['ignore', 'pipe', 'pipe'],
});
for (const stream of [server.stdout, server.stderr]) {
  stream.on('data', chunk => { serverLog = (serverLog + chunk).slice(-2500); });
}
try {
  let ready = false;
  for (let attempt = 0; attempt < 60 && server.exitCode === null; attempt++) {
    try {
      if ((await fetch(base.origin + studioPath)).ok && serverLog.includes('Ready')) {
        ready = true;
        break;
      }
    } catch {}
    await sleep(500);
  }
  assert.ok(ready, 'Sandbox QA server did not start: ' + serverLog);
  browser = await chromium.launch();
  const first = await browser.newContext({ baseURL: base.origin });
  const second = await browser.newContext({ baseURL: base.origin });
  const page = await first.newPage();
  async function request(context, endpoint, { headers, ...options } = {}) {
    // Chromium sends Secure cookies on loopback. Playwright's independent HTTP
    // client does not apply the same exception for 127.0.0.1 over HTTP.
    const cookie = (await context.cookies()).map(({ name, value }) => name + '=' + value).join('; ');
    return context.request.fetch(endpoint, { ...options, headers: { Cookie: cookie, ...headers } });
  }
  const write = (context, data, endpoint = sandboxEndpoint) => request(context, endpoint, {
    method: 'POST', headers: { Origin: base.origin }, data,
  });
  const open = (context, endpoint = sandboxEndpoint) => write(context, { action: 'open' }, endpoint);

  const before = snapshotLive();
  assert.equal((await page.goto(studioPath)).status(), 200);
  assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
  const opening = page.waitForResponse(response => new URL(response.url()).pathname === sandboxEndpoint && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Open workspace' }).click();
  const opened = await opening;
  assert.equal(opened.status(), 200, 'Open workspace returned: ' + (await opened.text()).slice(0, 150));
  await page.getByRole('heading', { name: 'Site identity' }).waitFor();
  const sandboxCookie = (await first.cookies()).find(cookie => cookie.name === 'mavvix_sandbox');
  assert.ok(sandboxCookie?.httpOnly && sandboxCookie.secure && sandboxCookie.sameSite === 'Strict');
  await page.getByLabel('Brand name (English)').fill('QA Atlas Build');
  await page.getByLabel('Text logo mark').fill('QA');
  await page.getByLabel('Accent color').fill('#202555');
  await page.getByLabel('Headline (English)').fill('QA Warehouse Program');
  await page.getByLabel('Section order').selectOption('catalog');
  await page.getByRole('button', { name: 'Remove Office building refurbishment' }).click();
  await page.getByRole('button', { name: 'Add item' }).click();
  const create = page.getByRole('group', { name: 'New item' });
  await create.getByLabel('Item name (العربية)').fill('مختبر إدارة المشروع');
  await create.getByLabel('Item name (English)').fill('QA Project Lab');
  const item = page.getByRole('group', { name: 'QA Project Lab' });
  await item.getByLabel('Description (العربية)').fill('وصف نموذجي لاختبار المعاينة');
  await item.getByLabel('Description (English)').fill('Sample project used to verify the preview.');
  await page.getByLabel('Service warehouse extension S-1').selectOption('closed');
  await page.getByRole('button', { name: 'Preview current edits' }).click();
  await page.locator('#workspace-preview').getByText('QA Project Lab').waitFor();
  await page.getByRole('button', { name: 'Save changes' }).first().click();
  await page.getByRole('status').filter({ hasText: 'Your changes were saved.' }).waitFor();
  await page.reload();
  assert.equal(await page.getByLabel('Brand name (English)').inputValue(), 'QA Atlas Build');
  assert.equal(await page.getByLabel('Service warehouse extension S-1').inputValue(), 'closed');
  await page.getByRole('link', { name: 'View saved preview' }).click();
  await page.getByRole('heading', { name: 'QA Warehouse Program' }).waitFor();
  assert.equal(await page.getByText('QA Project Lab').count(), 1);
  assert.equal(await page.getByText('Office building refurbishment').count(), 0);
  assert.equal(await page.locator('a[href*="wa.me"], a[href^="mailto:"], form').count(), 0);
  tag('Browser editing, logo mark, colors, ordering, CRUD, status change, reload and private preview');

  const isolated = await second.newPage();
  await isolated.goto(studioPath + '?view=preview');
  assert.equal(await isolated.getByText('QA Project Lab').count(), 0);
  const firstState = await (await open(first)).json();
  const secondState = await (await open(second)).json();
  assert.equal(firstState.workspace.brand.en, 'QA Atlas Build');
  assert.equal(secondState.workspace.brand.en, 'Atlas Structures');
  assert.equal((await (await open(first, '/api/sandbox/industrial')).json()).workspace.brand.en, 'Ferroline');
  assert.equal((await write(first, { action: 'reset', revision: 0 })).status(), 409);
  const competing = await Promise.all([1, 2].map(() => write(first, { action: 'save', ...firstState })));
  assert.deepEqual(competing.map(result => result.status()).sort(), [200, 409]);
  const current = await (await open(first)).json();
  assert.equal((await write(first, { action: 'save', ...current, workspace: { ...current.workspace, catalog: [current.workspace.catalog[0], current.workspace.catalog[0]] } })).status(), 422);
  assert.equal((await write(first, { action: 'save', ...current, workspace: { ...current.workspace, phone: 'unrecognized field' } })).status(), 422);
  assert.equal((await first.request.post(sandboxEndpoint, { headers: { Origin: 'https://unrelated.invalid' }, data: { action: 'open' } })).status(), 403);
  assert.equal((await first.request.post(sandboxEndpoint, { data: { action: 'open' } })).status(), 403);
  assert.equal((await first.request.post(sandboxEndpoint, { headers: { Origin: base.origin, 'Content-Type': 'application/json' }, data: '"' + 'x'.repeat(65_536) + '"' })).status(), 413);
  assert.equal((await write(first, { action: 'open' }, '/api/sandbox/unknown-sector')).status(), 404);
  assert.equal((await request(first, adminPages)).status(), 401);
  assert.equal((await request(first, adminSections)).status(), 401);
  assert.equal((await request(first, adminSections, { method: 'POST', data: {} })).status(), 401);
  const reset = await write(first, { action: 'reset', revision: current.revision });
  assert.equal(reset.status(), 200);
  assert.deepEqual((await reset.json()).workspace, secondState.workspace);
  tag('Browser and industry isolation, optimistic concurrency, schema limits, origin controls and reset');

  const sandboxDb = new DatabaseSync(sandboxPath);
  try {
    const sessionHash = sandboxDb.prepare('SELECT token_hash FROM sandbox_sessions LIMIT 1').get().token_hash;
    assert.notEqual(sessionHash, sandboxCookie.value);
    sandboxDb.prepare('UPDATE sandbox_sessions SET expires_at = 0').run();
    assert.equal((await write(first, { action: 'reset', revision: current.revision + 1 })).status(), 401);
    await isolated.reload();
    assert.equal(await isolated.getByText('Open a workspace in the editor').count(), 1);
    assert.equal((await open(first)).status(), 200);
    assert.equal(sandboxDb.prepare('SELECT count(*) AS count FROM sandbox_sessions').get().count, 1);
    assert.equal(sandboxDb.prepare('SELECT count(*) AS count FROM sandbox_workspaces').get().count, 1);
    sandboxDb.prepare('UPDATE sandbox_sessions SET expires_at = 0').run();
    assert.match(execFileSync(process.execPath, ['scripts/cleanup-sandbox.mjs'], { encoding: 'utf8' }), /Removed 1 expired sandbox sessions/);
    assert.equal(sandboxDb.prepare('SELECT count(*) AS count FROM sandbox_workspaces').get().count, 0);
  } finally {
    sandboxDb.close();
  }
  assert.deepEqual(snapshotLive(), before);
  tag('Expiry, cascading cleanup and zero changes to the owner SQLite database during sandbox work');

  const demo = JSON.parse(readFileSync('src/lib/security/public-demo.json', 'utf8'));
  assert.equal((await second.request.post('/api/admin/auth/login', { data: { email: demo.email, password: demo.password } })).status(), 200);
  assert.equal((await request(second, adminPages)).status(), 401);
  assert.equal((await request(second, adminSections)).status(), 401);
  assert.equal((await request(second, '/admin/submissions', { maxRedirects: 0 })).status(), 307);
  assert.equal((await request(second, '/admin/demo')).status(), 200);
  assert.equal((await first.request.post('/api/admin/auth/login', { data: {
    email: process.env.ADMIN_BOOTSTRAP_EMAIL, password: process.env.ADMIN_BOOTSTRAP_PASSWORD,
  } })).status(), 200);
  assert.equal((await request(first, adminPages)).status(), 200);
  assert.equal((await request(first, adminSections)).status(), 200);
  const testSlug = 'qa-draft-' + randomUUID();
  const draft = await request(first, adminPages, { method: 'POST', data: { slug: testSlug, titleAr: 'اختبار المسودة', titleEn: 'QA draft', status: 'draft' } });
  assert.equal(draft.status(), 200);
  const pageId = (await draft.json()).page.id;
  const draftUrl = '/en/preview/construction/p/' + testSlug;
  assert.equal((await second.request.get(draftUrl)).status(), 404);
  assert.equal((await request(first, '/api/admin/sites/industrial/pages', { method: 'PUT', data: { pageId, status: 'published' } })).status(), 404);
  assert.equal((await request(first, '/api/admin/sites/industrial/sections', { method: 'POST', data: { pageId, sections: [] } })).status(), 404);
  assert.equal((await request(first, '/api/admin/sites/industrial/pages?pageId=' + pageId, { method: 'DELETE' })).status(), 404);
  const homeSection = (await (await request(first, adminSections)).json()).sections[0];
  const draftSectionsUrl = adminSections + '?routeKey=%2Fp%2F' + testSlug;
  const draftBefore = await (await request(first, draftSectionsUrl)).json();
  assert.equal((await request(first, adminSections, { method: 'POST', data: { pageId, sections: [homeSection] } })).status(), 409);
  assert.deepEqual(await (await request(first, draftSectionsUrl)).json(), draftBefore);
  assert.equal((await request(first, adminSections, { method: 'POST', data: { pageId, sections: draftBefore.sections } })).status(), 200);
  const published = await request(first, adminPages, { method: 'PUT', data: { pageId, status: 'published' } });
  assert.equal(published.status(), 200, (await published.text()).slice(0, 200));
  assert.equal((await second.request.get(draftUrl)).status(), 200);

  const draftPreview = draftUrl + '?preview=draft';
  assert.equal((await request(second, draftPreview)).status(), 404);
  assert.equal((await request(first, draftPreview)).status(), 200);
  const historyUrl = adminPages + '?pageId=' + pageId;
  const getHistory = async () => (await (await request(first, historyUrl)).json()).revisions;
  const [{ revision: originalRevision }] = await getHistory();
  assert.equal((await request(first, '/api/admin/sites/industrial/pages?pageId=' + pageId)).status(), 404);
  const editedSections = draftBefore.sections.map((section, index) => index === 0
    ? { ...section, settings: { ...section.settings, titleEn: 'Private revision copy' } }
    : section);
  assert.equal((await request(first, adminSections, { method: 'POST', data: { pageId, sections: editedSections } })).status(), 200);
  assert.match(await (await request(first, draftPreview)).text(), /Private revision copy/);
  assert.doesNotMatch(await (await request(second, draftUrl)).text(), /Private revision copy/);
  assert.equal((await request(first, adminPages, { method: 'PUT', data: { pageId, seoTitleEn: 'New private SEO title' } })).status(), 200);
  assert.doesNotMatch(await (await request(second, draftUrl)).text(), /New private SEO title/);
  assert.equal((await request(first, adminPages, { method: 'PUT', data: { pageId, status: 'published' } })).status(), 200);
  assert.match(await (await request(second, draftUrl)).text(), /Private revision copy/);
  assert.match(await (await request(second, draftUrl)).text(), /New private SEO title/);
  assert.equal((await request(first, adminPages, { method: 'PUT', data: { pageId, restoreRevision: originalRevision } })).status(), 200);
  assert.doesNotMatch(await (await request(second, draftUrl)).text(), /Private revision copy/);
  assert.match(await (await request(first, draftPreview)).text(), /Private revision copy/);
  assert.equal((await getHistory()).length, 3);
  const studio = await first.newPage();
  assert.equal((await studio.goto('/admin/sites/construction')).status(), 200);
  await studio.getByRole('button', { name: /Section Builder|Visual Builder/ }).click();
  await studio.locator('select').filter({ has: studio.locator('option[value="' + pageId + '"]') }).selectOption(pageId);
  await studio.getByRole('link', { name: /معاينة المسودة|Preview draft/ }).waitFor();
  await studio.getByRole('button', { name: /سجل النشر|Publication history/ }).click();
  await studio.getByRole('button', { name: new RegExp('(?:استعادة النسخة |Restore publication )' + originalRevision + '$') }).waitFor();
  await studio.close();

  assert.equal((await request(first, adminPages, { method: 'PUT', data: { pageId, status: 'draft' } })).status(), 200);
  assert.equal((await request(second, draftUrl)).status(), 404);
  tag('Private preview, isolated published revisions, history, rollback and unpublish');

  assert.equal((await request(first, adminPages + '?pageId=' + pageId, { method: 'DELETE' })).status(), 200);
  tag('Private Owner access, public-demo isolation, CMS route scope and draft visibility');

  const legacySettings = '/api/admin/sites/construction/settings';
  const portfolioSettings = '/api/admin/sites/wholesale/settings';
  const saveSettings = (context, endpoint, data) => request(context, endpoint, { method: 'POST', data });
  assert.equal((await saveSettings(second, legacySettings, {})).status(), 401);
  assert.equal((await saveSettings(first, legacySettings, {themeUpdates: {logoUrl: 'javascript:void(0)'}})).status(), 422);
  const saveLegacy = await saveSettings(first, legacySettings, {nameEn: 'Fixture construction', themeUpdates: {primaryColor: '#193A39'}});
  assert.equal(saveLegacy.status(), 200, await saveLegacy.text());
  assert.equal((await saveSettings(first, portfolioSettings, {nameEn: 'Fixture wholesale'})).status(), 200);

  const ownerDb = new DatabaseSync(livePath);
  try {
    const getOverride = slug => ownerDb.prepare('SELECT name_en, theme_json FROM site_theme_overrides WHERE slug=?').get(slug);
    assert.equal(getOverride('construction').name_en, 'Fixture construction');
    assert.equal(JSON.parse(getOverride('construction').theme_json).primaryColor, '#193A39');
    assert.equal(getOverride('wholesale').name_en, 'Fixture wholesale');
    const legacyId = ownerDb.prepare("SELECT id FROM demo_sites WHERE slug='construction'").get().id;
    const audits = ownerDb.prepare("SELECT site_id, metadata_json FROM admin_audit_log WHERE action='update_site_settings' AND entity_id IN ('construction','wholesale')").all();
    assert.ok(audits.some(row => row.site_id === legacyId && JSON.parse(row.metadata_json).changedThemeFields.includes('primaryColor')));
    assert.ok(audits.some(row => row.site_id === null && JSON.parse(row.metadata_json).nameChanged));
    ownerDb.exec("CREATE TRIGGER qa_settings_rollback BEFORE INSERT ON admin_audit_log WHEN NEW.action='update_site_settings' BEGIN SELECT RAISE(ABORT,'QA rollback'); END");
    try {
      const response = await saveSettings(first, legacySettings, {nameEn: 'Must roll back'});
      assert.equal(response.status(), 500);
      assert.equal(getOverride('construction').name_en, 'Fixture construction');
      assert.equal(ownerDb.prepare("SELECT name_en FROM demo_sites WHERE slug='construction'").get().name_en, 'Fixture construction');
    } finally {
      ownerDb.exec('DROP TRIGGER qa_settings_rollback');
    }
  } finally {
    ownerDb.close();
  }
  tag('Owner settings persist and audit atomically on both SQLite architectures');

  for (const slug of ['construction', 'wholesale', 'ecommerce']) {
    const storefront = await first.newPage();
    assert.equal((await storefront.goto('/en/preview/' + slug)).status(), 200);
    const endpoint = '/api/admin/sites/' + slug + '/settings';
    const prefix = 'Live fixture ' + slug;
    const response = await saveSettings(first, endpoint, {
      nameEn: prefix, nameAr: 'هوية اختبار ' + slug,
      themeUpdates: {
        logoMode: 'image', logoUrl: '/assets/mavvix/site-logo-dark-bg.png',
        faviconUrl: '/assets/mavvix/favicon.ico',
        announcementActive: true, announcementTextEn: 'A new public announcement',
        announcementTextAr: 'إعلان موقع جديد', announcementUrl: '/en/showcase',
        contactEmail: 'qa-presentation@example.invalid',
        metaTitleEn: prefix + ' SEO',
      }
    });
    assert.equal(response.status(), 200, await response.text());
    await storefront.reload();
    const brand = storefront.locator('[data-owner-brand="' + slug + '"]');
    await brand.getByText(prefix, { exact: true }).waitFor();
    assert.equal(await brand.locator('img').getAttribute('src'), '/assets/mavvix/site-logo-dark-bg.png');
    assert.match(await storefront.title(), new RegExp(prefix + ' SEO'));
    await storefront.locator('[data-owner-announcement]').getByText('A new public announcement').waitFor();
    assert.equal(await storefront.locator('[data-owner-contact] a[href="mailto:qa-presentation@example.invalid"]').count(), 1);
    await storefront.goto('/ar/preview/' + slug);
    await storefront.locator('[data-owner-brand="' + slug + '"]').getByText('هوية اختبار ' + slug).waitFor();
    await storefront.locator('[data-owner-announcement]').getByText('إعلان موقع جديد').waitFor();
    await storefront.setViewportSize({ width: 390, height: 844 });
    assert.ok(await storefront.evaluate(() => document.documentElement.scrollWidth <= innerWidth), slug + ' owner settings overflow');
    await storefront.screenshot({ path: join(out, 'owner-' + slug + '-ar-390.png'), animations: 'disabled' });

    assert.equal((await saveSettings(first, endpoint, { themeUpdates: { announcementActive: false } })).status(), 200);
    await storefront.reload();
    assert.equal(await storefront.locator('[data-owner-announcement]').count(), 0);
    await storefront.close();
  }
  tag('Owner changes reach warmed public routes in Arabic and English across both data models and the ecommerce header');

  const inventory = '/api/admin/sites/wholesale/items';
  const tradeCatalogue = '/en/preview/wholesale/catalogue';
  const warmItem = '/ar/preview/wholesale/catalogue/kraft-paper-bags';
  assert.equal((await second.request.get(warmItem)).status(), 200);
  assert.equal((await second.request.get(tradeCatalogue)).status(), 200);
  const newItem = await request(first, inventory, { method: 'POST', data: {
    action: 'create', itemData: { titleAr: 'عنصر اختبار', titleEn: 'QA inventory item ' + randomUUID(), summaryAr: '', summaryEn: '', category: 'general' },
  }});
  assert.equal(newItem.status(), 200, await newItem.text());
  const { item: savedInventoryItem } = await newItem.json();
  const change = { action: 'update', itemId: savedInventoryItem.id, itemData: { titleEn: 'Updated via saved ID' } };
  assert.equal((await request(first, '/api/admin/sites/recruitment/items', { method: 'POST', data: change })).status(), 404);
  assert.equal((await request(first, inventory, { method: 'POST', data: change })).status(), 200);
  const itemDb = new DatabaseSync(livePath, { readOnly: true });
  try {
    assert.equal(JSON.parse(itemDb.prepare('SELECT content_json FROM portfolio_services WHERE id=?').get(savedInventoryItem.id).content_json).title.en, 'Updated via saved ID');
  } finally {
    itemDb.close();
  }
  const itemPath = tradeCatalogue + '/' + savedInventoryItem.slug;
  const quotePath = '/en/preview/wholesale/rfq?item=' + savedInventoryItem.slug;
  assert.match(await (await second.request.get(tradeCatalogue)).text(), /Updated via saved ID/);
  assert.match(await (await second.request.get(itemPath)).text(), /Updated via saved ID/);
  const arabicItem = await second.request.get('/ar' + itemPath.slice(3));
  assert.equal(arabicItem.status(), 200);
  assert.match(await arabicItem.text(), /عنصر اختبار/);
  const tradePage = await second.newPage();
  await tradePage.goto(quotePath);
  await tradePage.getByRole('combobox', { name: 'Select item 1', exact: true }).waitFor();
  assert.equal(await tradePage.getByRole('combobox', { name: 'Select item 1', exact: true }).inputValue(), savedInventoryItem.slug);
  assert.match(await tradePage.locator('[data-total-units]').textContent(), /To be confirmed/);
  const quote = () => second.request.post('/api/portfolio/wholesale', { data: {
    flowType: 'wholesale_rfq', clientRequestId: randomUUID(), organization: 'QA office', guestName: 'Test Buyer',
    guestPhone: '+201000000001', country: 'egypt', consent: true, buyerType: 'retailer',
    deliveryPreference: 'undecided', lines: [{ serviceSlug: savedInventoryItem.slug, cartons: 3 }],
  }});
  const submitted = await quote();
  assert.equal(submitted.status(), 201, await submitted.text());
  const cabinet = await first.newPage();
  const catalogItem = cabinet.locator('[data-owner-catalogue-item="' + savedInventoryItem.slug + '"]');
  await cabinet.goto('/admin/sites/wholesale');
  assert.equal(await cabinet.locator('[data-owner-request-value]').textContent(), 'لا توجد قيم مسجلة');
  await cabinet.getByRole('button', { name: /الكتالوج والمنتجات/ }).click();
  await catalogItem.getByRole('button', { name: 'تعديل', exact: true }).click();
  const form = cabinet.getByRole('dialog');
  await form.getByLabel('الوصف بالإنجليزية').fill('English description from the dashboard');
  await form.getByLabel('إظهار في الكتالوج ونموذج الطلب').uncheck();
  const hiddenResponse = cabinet.waitForResponse(res => new URL(res.url()).pathname === inventory && res.request().method() === 'POST');
  await form.getByRole('button', { name: 'حفظ العنصر', exact: true }).click();
  assert.equal((await hiddenResponse).status(), 200);
  await catalogItem.getByText('مخفي', { exact: true }).waitFor();
  assert.equal((await second.request.get(itemPath)).status(), 404);
  assert.doesNotMatch(await (await second.request.get(tradeCatalogue)).text(), /Updated via saved ID/);
  const rejected = await quote();
  assert.equal(rejected.status(), 400);
  assert.equal((await rejected.json()).code, 'UNKNOWN_ITEM');
  await catalogItem.getByRole('button', { name: 'تعديل', exact: true }).click();
  assert.equal(await form.getByLabel('الوصف بالإنجليزية').inputValue(), 'English description from the dashboard');
  await form.getByLabel('إظهار في الكتالوج ونموذج الطلب').check();
  const publicResponse = cabinet.waitForResponse(res => new URL(res.url()).pathname === inventory && res.request().method() === 'POST');
  await form.getByRole('button', { name: 'حفظ العنصر', exact: true }).click();
  assert.equal((await publicResponse).status(), 200);
  assert.match(await (await second.request.get(itemPath)).text(), /English description from the dashboard/);
  await tradePage.close();
  await cabinet.close();
  assert.equal((await request(first, inventory, { method: 'POST', data: { action: 'delete', itemId: savedInventoryItem.id } })).status(), 200);
  assert.equal((await second.request.get(itemPath)).status(), 404);
  tag('Wholesale inventory changes reach both languages, item details and RFQ eligibility');

  const autoEndpoint = '/api/admin/sites/auto-service/items';
  const autoPath = '/en/preview/auto-service';
  assert.equal((await second.request.get(autoPath)).status(), 200);
  const createdService = await request(first, autoEndpoint, { method: 'POST', data: {
    action: 'create', itemData: { titleAr: 'فحص تجريبي', titleEn: 'QA workshop service ' + randomUUID(),
      summaryAr: 'وصف فحص الورشة', summaryEn: 'Workshop service details', category: 'inspection', available: 1 },
  }});
  assert.equal(createdService.status(), 200, await createdService.text());
  const { item: service } = await createdService.json();
  const servicePath = autoPath + '/services/' + service.slug;
  const autoEnglish = await second.request.get(servicePath);
  assert.equal(autoEnglish.status(), 200);
  assert.match(await autoEnglish.text(), /Workshop service details/);
  assert.match(await (await second.request.get(autoPath)).text(), /QA workshop service/);
  const autoArabic = await second.request.get('/ar' + servicePath.slice(3));
  assert.equal(autoArabic.status(), 200);
  assert.match(await autoArabic.text(), /وصف فحص الورشة/);
  const servicePage = await second.newPage();
  await servicePage.goto(autoPath + '/booking?service=' + service.slug);
  assert.equal(await servicePage.getByRole('combobox', { name: 'Requested Service', exact: true }).inputValue(), service.slug);
  const inspection = () => second.request.post('/api/portfolio/auto-service', { data: {
    flowType: 'auto_service_request', clientRequestId: randomUUID(), guestName: 'Test Driver', guestPhone: '+201000000001',
    make: 'Toyota', model: 'Corolla', year: 2022, serviceSlug: service.slug, category: 'inspection',
    preferredWindow: 'flexible', region: 'Cairo', consent: true,
  }});
  const inspectionSaved = await inspection();
  assert.equal(inspectionSaved.status(), 201, await inspectionSaved.text());
  const hideService = await request(first, autoEndpoint, { method: 'POST', data: {
    action: 'update', itemId: service.id, itemData: { available: 0 },
  }});
  assert.equal(hideService.status(), 200, await hideService.text());
  assert.equal((await second.request.get(servicePath)).status(), 404);
  assert.doesNotMatch(await (await second.request.get(autoPath + '/services')).text(), /QA workshop service/);
  await servicePage.reload();
  assert.equal(await servicePage.locator('option[value="' + service.slug + '"]').count(), 0);
  const rejectedInspection = await inspection();
  assert.equal(rejectedInspection.status(), 422);
  assert.equal((await rejectedInspection.json()).code, 'UNKNOWN_SERVICE');
  assert.equal((await request(first, autoEndpoint, { method: 'POST', data: { action: 'delete', itemId: service.id } })).status(), 200);
  await servicePage.close();
  tag('Owner workshop services propagate to listings, bilingual detail pages and booking eligibility');

  for (const sector of ['construction', 'wholesale']) {
    const homeEndpoint = '/api/admin/sites/' + sector + '/pages';
    const liveHome = '/en/preview/' + sector;
    assert.doesNotMatch(await (await second.request.get(liveHome)).text(), /data-native-home-content/);
    const homeSections = '/api/admin/sites/' + sector + '/sections';
    const { page: nativeHome, sections: defaults } = await (await request(first, homeSections)).json();
    const sections = defaults.map((section, index) => index === 0
      ? { ...section, settings: { ...section.settings, titleEn: 'A saved home block ' + sector } }
      : section);
    assert.equal((await request(first, homeSections, { method:'POST', data:{pageId:nativeHome.id, sections} })).status(), 200);
    const privateHome = '/admin/sites/' + sector + '/home-preview?locale=en';
    assert.match(await (await request(first, privateHome)).text(), /A saved home block/);
    const publicDraft = await request(second, privateHome);
    assert.equal(publicDraft.status(), 404);
    assert.doesNotMatch(await (await second.request.get(liveHome)).text(), /A saved home block/);
    assert.equal((await request(first, homeEndpoint, { method:'PUT', data:{pageId:nativeHome.id, homePublication:'publish'} })).status(), 200);
    assert.match(await (await second.request.get(liveHome)).text(), /A saved home block/);
    assert.equal((await request(first, homeEndpoint, { method:'PUT', data:{pageId:nativeHome.id, homePublication:'unpublish'} })).status(), 200);
    assert.doesNotMatch(await (await second.request.get(liveHome)).text(), /A saved home block/);
  }
  tag('Saved homepage sections stay private until explicitly published on both data models');





  const layouts = await browser.newContext({ baseURL: base.origin, reducedMotion: 'reduce' });
  const visual = await layouts.newPage();
  for (const slug of sectors) {
    assert.equal((await open(layouts, '/api/sandbox/' + slug)).status(), 200, slug);
    for (const locale of ['ar', 'en']) {
      const path = '/' + locale + '/studio/' + slug;
      assert.equal((await visual.goto(path)).status(), 200);
      assert.equal(await visual.locator('h1').count(), 1);
      assert.equal(await visual.locator('h1').evaluate(el => el.closest('[dir]').dir), locale === 'ar' ? 'rtl' : 'ltr');
      for (const width of [390, 1440]) {
        await visual.setViewportSize({ width, height: 900 });
        const scrollWidth = await visual.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(scrollWidth <= width, path + ' overflows ' + width + ': ' + scrollWidth);
        const name = [slug, locale, width].join('-') + '.png';
        await visual.screenshot({ path: join(out, name), fullPage: true, animations: 'disabled' });
        shots.push(name);
      }
      for (const width of [320, 360, 414, 768, 1024, 1280, 1920]) {
        await visual.setViewportSize({ width, height: 900 });
        assert.ok(await visual.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ' overflows ' + width);
      }
      if (slug === 'construction') {
        await visual.addScriptTag({ path: axe });
        const results = await visual.evaluate(() => window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
        assert.deepEqual(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), []);
      }
    }
    console.log('PASS desktop and mobile ' + slug);
  }
  tag('30 bilingual workspaces at nine widths, 120 screenshots and Atlas axe audit in both languages');
  const tarot = await browser.newContext({baseURL:base.origin,reducedMotion:'reduce',httpCredentials:tarotCredentials});
  const outsider = await browser.newContext({baseURL:base.origin,reducedMotion:'reduce',httpCredentials:tarotCredentials});
  const tp=await tarot.newPage();
  const tBefore=snapshotLive();
  const preview='/en/preview/tarot-egypt';
  assert.equal((await tp.goto(preview)).status(),200);
  await tp.getByRole('textbox',{name:'Search products'}).fill('Amethyst cluster');
  await tp.getByRole('button',{name:'Add to bag',exact:true}).click();
  await tp.getByRole('button',{name:'Place sample order',exact:true}).click();
  await tp.getByRole('status').filter({hasText:'Sample order saved without payment'}).waitFor();
  const api='/api/tarot-preview';
  const origin={Origin:base.origin};
  const call=async(ctx,data)=>request(ctx,api,{method:'POST',headers:origin,data});
  const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  const book={action:'book',id:randomUUID(),sessionId:'00000000-0000-4000-8000-000000000101',date,slot:'10:00'};
  const firstBooking=await call(tarot,book);
  assert.equal(firstBooking.status(),200,await firstBooking.text());
  const state=(await firstBooking.json()).state;
  assert.equal(state.orders.length,1);
  assert.equal(state.bookings.length,1);
  assert.equal((await call(tarot,{...book,id:randomUUID()})).status(),409);
  assert.equal((await call(tarot,book)).status(),200);
  const save=await call(tarot,{action:'settings',revision:state.revision,settings:{...state.settings,announcement:{ar:'إعلان اختبار تاروت',en:'Tarot QA announcement'}}});
  assert.equal(save.status(),200,await save.text());
  await tp.goto(preview);
  await tp.getByText('Tarot QA announcement',{exact:true}).waitFor();
  const sharp=(await import('sharp')).default;
  const testImage=await sharp({create:{width:80,height:80,channels:3,background:'#4c2c69'}}).webp().toBuffer();
  const photoPath='/api/tarot-preview/media/TE-001';
  const uploaded=await request(tarot,photoPath,{method:'POST',headers:{Origin:base.origin,'Content-Type':'image/webp'},data:testImage});
  assert.equal(uploaded.status(),200,await uploaded.text());
  const savedPhoto=await request(tarot,photoPath,{method:'GET'});
  assert.equal(savedPhoto.status(),200);
  assert.equal(savedPhoto.headers()['content-type'],'image/webp');
  await outsider.request.get(preview);
  assert.equal((await request(outsider,photoPath)).status(),404);
  assert.equal((await request(tarot,photoPath,{method:'POST',headers:{Origin:base.origin,'Content-Type':'image/webp'},data:Buffer.from('not an image')})).status(),422);
  await tp.goto(preview);
  await tp.locator('#shop img[src*="/api/tarot-preview/media/TE-001"]').waitFor();
  const other=await outsider.newPage();
  await other.goto(preview);
  assert.equal(await other.getByText('Tarot QA announcement',{exact:true}).count(),0);
  assert.equal((await request(tarot,api,{method:'POST',headers:{Origin:'https://example.invalid'},data:book})).status(),403);
  for(const locale of ['ar','en'])for(const route of ['preview','studio']){
   assert.equal((await tp.goto('/'+locale+'/'+route+'/tarot-egypt')).status(),200);
   for(const width of [390,1440]){
    await tp.setViewportSize({width,height:900});
    assert.ok(await tp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Tarot overflow '+locale+' '+route+' '+width);
    const name='tarot-egypt-'+locale+'-'+route+'-'+width+'.png';
    await tp.screenshot({path:join(out,name),fullPage:route==='studio',animations:'disabled'});shots.push(name);
   }
  }
  assert.deepEqual(snapshotLive(),tBefore,'Tarot must not change live SQLite records');
  const removed=await request(tarot,photoPath,{method:'POST',headers:{Origin:base.origin,'Content-Type':'application/x-tarot-remove'}});
  assert.equal(removed.status(),200);
  assert.equal((await request(tarot,photoPath,{method:'GET'})).status(),404);
  await tarot.close();await outsider.close();
  tag('Tarot isolated commerce, order persistence, collision prevention, settings propagation and eight responsive captures');

} finally {
  writeFileSync(join(out, 'report.json'), JSON.stringify({ passed: stages, screenshots: shots }, null, 2) + '\n');
  await browser?.close();
  server.kill();
}
