import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const packageRoot = process.env.MAVVIX_VISUAL_QA_PACKAGES ?? '/tmp/mavvix-visual-qa';
const { chromium } = await import(pathToFileURL(join(packageRoot, 'node_modules/playwright/index.mjs')).href);
const baseURL = process.env.BRAND_CORNER_QA_URL ?? 'http://127.0.0.1:31528';
const out = process.env.BRAND_CORNER_QA_OUTPUT ?? 'test-results/brand-corner';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
try {
  const mobile = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const page = await mobile.newPage();
  const root = '/ar/preview/brand-corner';
  const checkLayout = async currentPage => {
    assert.equal(await currentPage.getByRole('heading', { level: 1 }).count(), 1);
    assert.equal(await currentPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  };

  assert.equal((await page.goto(root)).status(), 200);
  await page.getByRole('heading', { name: /كل تفصيلة/ }).waitFor();
  await page.locator('.bc-hero-media img').evaluate(img => img.decode());
  await checkLayout(page);
  assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
  await page.screenshot({ path: join(out, 'home-ar-mobile.png'), fullPage: true });

  await page.getByRole('link', { name: 'تسوّقي التشكيلة', exact: true }).click();
  await page.getByRole('heading', { name: 'تسوّقي التشكيلة', exact: true }).waitFor();
  assert.equal(await page.locator('.bc-product').count(), 16);
  await page.getByLabel('ترتيب حسب').selectOption('price-asc');
  assert.match(await page.locator('.bc-product h3').first().textContent(), /روزوود/);
  await page.getByLabel('ترتيب حسب').selectOption('featured');
  await page.getByRole('button', { name: 'المفضلة: كاب فرو شتوي أبيض' }).click();
  await page.locator('.bc-header').getByRole('link', { name: 'المفضلة', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: 'المفضلة' }).waitFor();
  assert.equal(await page.locator('.bc-product').count(), 1);
  await page.goto(root + '/shop');
  await page.locator('.bc-filters').getByRole('link', { name: 'الملابس', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: 'الملابس', exact: true }).waitFor();
  assert.equal(await page.locator('.bc-product').count(), 3);
  await page.getByRole('textbox', { name: 'ابحثي عن منتج' }).fill('كاب');
  await page.getByRole('button', { name: 'بحث', exact: true }).click();
  await page.waitForURL(/q=/);
  assert.equal(await page.locator('.bc-product').count(), 2);
  await page.locator('.bc-product h3').getByRole('link', { name: 'كاب فرو شتوي أبيض', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: 'كاب فرو شتوي أبيض' }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'شاهدي القطعة على صفحة البراند' }).getAttribute('href'), 'https://www.facebook.com/reel/1932225421090297/');
  const add = page.getByRole('button', { name: 'إضافة للسلة' });
  assert.equal(await add.isDisabled(), true);
  await page.getByRole('button', { name: 'M', exact: true }).click();
  await add.click();
  await page.getByRole('link', { name: /تمت الإضافة/ }).click();
  await page.getByRole('heading', { name: 'سلة التسوّق' }).waitFor();
  await page.getByRole('button', { name: 'زيادة الكمية' }).click();
  const coupon = page.getByLabel('كود خصم تجريبي');
  await coupon.fill('WRONG');
  await page.getByRole('button', { name: 'تطبيق' }).click();
  await page.locator('.bc-coupon [role=alert]').waitFor();
  assert.match(await page.locator('.bc-coupon [role=alert]').textContent(), /DEMO10/);
  await coupon.fill('demo10');
  await page.getByRole('button', { name: 'تطبيق' }).click();
  await page.getByText('تم تطبيق خصم المعاينة.').waitFor();
  await page.reload();
  await page.getByText('تم تطبيق خصم المعاينة.').waitFor();
  assert.equal(await page.locator('.bc-stepper span').textContent(), '2');
  await checkLayout(page);
  await page.screenshot({ path: join(out, 'cart-ar-mobile.png'), fullPage: true });

  await page.getByRole('link', { name: 'إتمام الطلب', exact: true }).click();
  await page.getByRole('heading', { name: 'إتمام الطلب', exact: true }).waitFor();
  await page.getByLabel('الاسم', { exact: true }).fill('QA Customer');
  await page.getByLabel('رقم الهاتف').fill('01000000000');
  await page.getByLabel('منطقة التوصيل').selectOption('other');
  await page.getByLabel('العنوان', { exact: true }).fill('QA address');
  await page.getByRole('button', { name: 'تأكيد طلب تجريبي' }).click();
  await page.waitForURL(/\/order\/BC-[A-Z0-9]{8}$/);
  const receipt = new URL(page.url()).pathname.split('/').at(-1);
  await page.getByRole('heading', { name: 'اكتملت تجربة الطلب' }).waitFor();
  const storage = await page.evaluate(() => localStorage.getItem('mavvix.brand-corner.preview.v1'));
  assert.doesNotMatch(storage, /QA Customer|01000000000|QA address/);
  const saved = JSON.parse(storage);
  assert.deepEqual(saved.orders, [{ id: receipt, total: 1706, quantity: 2 }]);
  assert.deepEqual(saved.cart, []);

  await page.getByRole('link', { name: 'جرّب لوحة المتجر' }).click();
  await page.getByRole('heading', { name: 'تجربة إدارة المتجر' }).waitFor();
  await page.getByText(receipt).waitFor();
  const row = page.locator('.bc-owner-row').filter({ hasText: 'كاب فرو شتوي أبيض' });
  await row.getByLabel('السعر').fill('777');
  await row.getByRole('button', { name: 'حفظ' }).click();
  await page.goto(root + '/product/white-winter-cape');
  await page.locator('.bc-detail .bc-price').filter({ hasText: /٧٧٧/ }).waitFor();
  await page.goto(root + '/owner');
  await row.getByLabel('ظاهر').uncheck();
  await row.getByRole('button', { name: 'حفظ' }).click();
  await page.goto(root + '/shop');
  await page.waitForFunction(() => document.querySelectorAll('.bc-product').length === 15);
  await checkLayout(page);

  const desktop = await browser.newContext({ baseURL, viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const wide = await desktop.newPage();
  await wide.goto('/en/preview/brand-corner');
  await wide.getByRole('heading', { name: /Every detail/ }).waitFor();
  await wide.locator('.bc-hero-media img').evaluate(img => img.decode());
  await checkLayout(wide);
  await wide.screenshot({ path: join(out, 'home-en-desktop.png'), fullPage: true });
  await wide.addScriptTag({ path: join(packageRoot, 'node_modules/axe-core/axe.min.js') });
  const violations = await wide.evaluate(async () => (await window.axe.run('.bc-site', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target) })));
  assert.deepEqual(violations, []);
  await wide.goto('/en/preview/brand-corner/order/' + receipt);
  await wide.getByRole('heading', { name: 'Receipt unavailable in this browser' }).waitFor();
  assert.equal((await wide.goto('/en/preview/brand-corner/product/nonexistent')).status(), 404);
  console.log('PASS Brand Corner AR mobile and EN desktop, product filters/search, sizes, cart, coupon, checkout and browser-isolated management.');
} finally {
  await browser.close();
}
