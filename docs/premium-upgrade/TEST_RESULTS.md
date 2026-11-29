# Checklist and evidence

## Baseline

- Production Chromium captures cover 30 industries, Arabic and English, at 390px and 1440px. All 120 home pages returned 200. All 120 screenshots and the detailed report are in the local `test-results/premium-baseline` directory. The viewport probe found no horizontal overflow or broken first-fold images. It found Unsplash image URLs across the eight original industry homepages.
- The clean checkout of the exact baseline built successfully and generated 1,174 static pages with Next.js 16.4.6 on Node 24.12.0.
- [Baseline GitHub Chromium run](https://github.com/mykholy/mavvix_demos/actions/runs/46217615304) completed successfully. Its HEAD tree is identical to the baseline main tree.

## Implementation

- `npm run test:unit` passed 141 of 141 tests after migrating and seeding the unit suite's default disposable SQLite path.
- `npm run qa:handoff` passed on Windows after updating the portable path detection. `npm run typecheck` passed and the final production build generated all 1,174 static pages.
- Full-repo lint is red with 282 errors and 1,082 warnings. The untouched baseline had 282 errors and 1,088 warnings. Lint on the new sandbox TypeScript and TSX files is clean. Existing lint findings remain a release blocker.
- Chromium verified saving and resetting editable branding, text logo, accent, page content, catalog and workflow status. It also verified same-origin checks, stale-update conflicts, cross-industry and browser isolation, expiry and cleanup. The owner database snapshot before and after sandbox editing matched exactly.
- Chromium verified that the existing owner account can still manage pages, the viewer cannot access private pages and APIs, and a draft stays private until publication. Page and section scope tests rejected edits aimed at another site or page.
- All 30 Arabic and English studio routes passed width checks at 320, 360, 390, 414, 768, 1024, 1280, 1440 and 1920px. There are 120 screenshots in `test-results/premium-sandbox`. Axe passed on the Atlas studio in both languages.
- The existing HTTP smoke suite passed on the fixture production build. The scoped public construction/showcase visual run found one baseline Atlas overflow at 768px in Arabic. The separate Atlas follow-up tracks it.
- The updated `npm run test:e2e` uses pinned Playwright 1.58.2 and axe-core 4.10.3. It starts a local loopback production server from an existing build. It checks isolation and persistence, scoped owner management, expiry, cleanup, responsive layout, private previews and all 30 workspace routes. It writes screenshots and a JSON ledger.

## Repeat locally

Use a clean checkout and distinct disposable SQLite paths in `SQLITE_DB_PATH` and `MAVVIX_SANDBOX_DB_PATH`. Supply fixture-only owner credentials via `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD`, set `DEMO_MODE=true` and set `MAVVIX_VISUAL_QA_PACKAGES` to an external directory containing the pinned browser packages. The existing unit tests expect the default `data/mavvix-demo.sqlite` even when `SQLITE_DB_PATH` is set, so run those tests in a clean test checkout seeded at that path.

```sh
npm ci
npm run db:migrate
npm run db:seed
node scripts/bootstrap-public-demo.mjs
npm run build
npm run test:e2e
npm run test:a11y
```
