# Tarot Egypt — initial implementation slice
Unlisted, disabled by default using MAVVIX_TAROT_PREVIEW=enabled. Enable only in a controlled staging environment; this flag is not access authentication. Never expose production customer data. No client portrait, contact details, or official logo committed. Brand mark is provisional, catalog names and EGP prices are illustrative; geometric icons are original illustrations, not product photographs.
- Four localized entry URLs (preview/studio x ar/en), single-page navigation.
- 48 sample products in seven categories; search, sorting, category filter, wishlist and local cart quantities/subtotal. No checkout, persistence or orders.
- Six editable service entries; availability disclosure only, no live booking.
- Studio uses existing browser-isolated SQLite sandbox, revision checks, existing rate limits, validated bilingual settings, accent/mark, introduction, section visibility/order, and editable service descriptions. Sample catalog is read-only.
- No changes to immutable 30-sector registry, public gallery or contact dock.
- Next steps: access authentication, approved media & logo, product detail routes, actual inventory CRUD, server-authoritative checkout, booking concurrency, account/auth, owner CMS, tests, screenshots and release checks.
- Repository clone DNS unavailable in authoring environment. No build or E2E verification claimed. Do not merge/deploy before verified checks.
