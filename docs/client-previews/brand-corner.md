# Fashion Brand Corner — client storefront preview

## Scope and entry points

Arabic: `/ar/preview/brand-corner`; English: `/en/preview/brand-corner`. This is a noindex, unlisted **preview**, not an authenticated private portal or production checkout. Local browser state supports a wishlist, shopping bag, sample coupon, transient checkout and receipt, and owner price/visibility controls. No payment or shipping requests are performed. WhatsApp and Facebook links require voluntary clicks. Production prices, stock, exact variants, fulfillment policies, image reuse rights and payment integration require client approval.

## Catalogue and evidence

As of December 1, 2026: **50 unique catalogue entries, 60 unique local WebP images and seven departments**. All 50 entries link to public publications by Fashion Brand Corner. The catalogue includes individual styles visible in publication albums, posted product records, and several collection enquiry entries; it is not a verified inventory export or 50 independently verified SKUs. The 15 illustrative offers from the preceding draft were replaced by 11 clothing styles and four watch/accessory sets visible in already-imported official publication albums. No replica-branded sunglasses were imported. Gift packaging and contents are not promised: the original album includes images stating that the box is not included.

- Official page: https://www.facebook.com/profile.php?id=61571109695087
- Official winter cape reel: https://www.facebook.com/reel/1932225421090297/
- The page's published WhatsApp: https://wa.me/201505620304
- Catalogue: `src/app/[locale]/preview/brand-corner/catalogue.ts`
- Product-to-source photo mapping: `src/app/[locale]/preview/brand-corner/source-media.json`
- Original download evidence (35 mapped entries, before album styles were split into 50): `docs/client-previews/brand-corner-media-report.json`
- Media: `public/assets/client-previews/brand-corner/source/`
- Import workflow runs 46583158681 and 46583766670; final artifact 15456585447.
- Every local file has the recorded length and SHA-256; the route-specific CI verifies them against the report. Images shared by several items are publication reference imagery, not proof of exact stock, authenticity, or current availability. Historical promotions printed on source images are not current offers. Unknown prices and variants are deliberately illustrative and clearly labeled in the preview.

The initial generated logo-adjacent editorial and packshot files remain as fallback legacy assets only; product photos are now local publication media. The logo is the publicly published profile logo. The one-time import workflow and expiring CDN URL manifest were retired. `scripts/import-brand-corner-media.py` requires a fresh authorized local manifest to re-run. No runtime Facebook CDN dependency.

## Storefront

Seven departments, four accessible bilingual hero campaigns using official source media, category cards, discovery rail, brand directory and deep links, editorial winter diptych, lookbook, recent publications, skincare, price bands, gift sets, FAQ, contact, related items, image galleries, brand/price/search filtering, local wishlist and cart, simulated checkout, and browser-local owner price/visibility management. Layout is designed for AR/EN RTL/LTR and mobile/desktop. The sample cape size choices are explicitly labeled preview selections.

## QA and security

Workflow `.github/workflows/brand-corner-qa.yml` runs the exact storefront route in the pinned Playwright browser container, verifies the 50 media mappings and 60 file hashes, exercises AR mobile and EN desktop, gallery controls, brand deep-link and filter, price filter, wishlist, checkout, isolated receipts and owner changes, and captures screenshots plus axe accessibility results. The project's standard source/build, visual and dependency workflows remain unchanged. The cross-spawn lockfile entry was upgraded to 7.1.0 using verified npm registry metadata for CVE-2026-137199 (GHSA-ghv9-86vm-4v8m).

Release gates: successful exact-head CI and client authorization before publishing this preview outside the intended sales process. Do not present the preview as a live ecommerce store.

## Premium editorial refresh

The customer-facing storefront no longer labels product images as posts or reel captures. The source-media mapping and official links remain for provenance. A corrected winter-dress source permalink restores all 50 mappings. Eight GPT-generated, generic editorial campaign images are installed under `public/assets/client-previews/brand-corner/campaign/`: four landscape heroes and four portrait collection images. These are advertising imagery, not actual SKU photos or representations of a physical shop. The manifest records dimensions, byte counts and SHA-256. Product galleries retain the 60 actual publication images. The route-specific QA now validates all 68 files, four slider states, collection links, and the absence of source labels.

The customer checkout is a genuine customer-initiated WhatsApp purchase enquiry. It includes cart item names, selected variants and quantities, requests current pricing/stock/delivery confirmation, and does not send automatically, collect payment, generate an order confirmation, or store personal information. The invented coupon and simulated checkout were removed from the customer flow. Display prices are expressly estimated, pending merchant approval. Owner tools remain local-only and are no longer linked in the public footer; a production admin, server-side inventory, authenticated order management and payment integration are not yet implemented. The noindex client route remains in place until approval. Earlier simulated-checkout details in the document are historical and superseded by this section.
