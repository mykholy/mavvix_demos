# Private preview release gate
Verified baseline 421c7ddc60d1294ee89b07884d9dd4ca69cca926: all five workflows succeeded, including dedicated real Chromium acceptance. Captures: https://github.com/mykholy/mavvix_demos/actions/runs/46582857418/artifacts/15455369004 (8 screenshots and report). Reference assets: https://github.com/mykholy/mavvix_demos/actions/runs/46582857418/artifacts/15455244288 (8 WebP files and credits).
## Deployment instructions (authorized private staging only)
1. Use separate staging SQLite stores and HTTPS; do not use a production business database.
2. Before the build, run npm ci and node scripts/tarot-media.mjs, then npm run build. Ensure all eight local WebP files and credits are installed. Do not hotlink the third-party photos.
3. Configure MAVVIX_TAROT_PREVIEW=enabled and MAVVIX_TAROT_PREVIEW_PASSWORD with a randomly generated high-entropy secret of at least 24 characters, using the deployment secret store. Username: tarot. Never commit or share the secret in a PR. Missing/short secret fails closed. Access gate applies to preview and studio routes, commerce/media APIs and Tarot sandbox writes. A signed HttpOnly session cookie lasts eight hours; rotation revokes previous access cookies.
4. Configure MAVVIX_SANDBOX_ORIGIN with the exact HTTPS origin. Apply trusted reverse proxy rate limiting. Deploy only after exact-head tests and explicit approval. Check no unauthenticated access and no impact to other sectors.
5. Share the protected link and credential privately with the client. The shared access gate is NOT production customer/owner authentication; isolated browser workspaces remain separate. No real transactions, payment providers, personal booking information or actual inventory.
## Outstanding commercial requirements
Owner-approved logo, photographs, descriptions, pricing, availability, persistent owner/customer role authorization and production integrations. Preview is not indexed or listed in the public registry. No production deployment claimed.

## 2026-12-02 generated-media release update
Generated images are committed to Git; no reference downloads are needed for build or deployment. `node scripts/verify-tarot-generated-media.mjs` verifies all 35 files including actual pixel decode. Dedicated Tarot browser acceptance is required; the generic 30-site sweep is delegated only for the explicit Tarot scope. Unrelated shared changes still require full regression. Use the existing protected routes and HTTPS, preserve the sandbox DB isolation. Do not reseed a live database as a deployment shortcut.
