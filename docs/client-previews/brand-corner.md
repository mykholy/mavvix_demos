# Fashion Brand Corner preview

Arabic entry point is `/ar/preview/brand-corner`. An English version is available from the header.

The route is unlisted and uses noindex. The browser stores the simulated cart, coupon, catalogue edits and receipts locally. Checkout details are transient. The demo performs zero payment, shipping and messaging requests.

The profile logo is copied unchanged from the official Facebook page's public Open Graph image. The source identified Fashion Brand Corner and its original gold and navy identity. The featured white winter cape is based on a published Brand Corner reel. The other three items are illustrative. All prices, variants, coupon and shipping fees are examples. [Official winter cape reel](https://www.facebook.com/reel/1932225421090297/)  [Official Fashion Brand Corner page](https://www.facebook.com/people/Fashion-Brand-Corner/61571109695087/)

## Image assets

OpenAI ImageGen generated five original photographs. Their compressed WebP copies are in `public/assets/client-previews/brand-corner`.

- `winter-hero.webp` — Photoreal fashion editorial of an original model wearing the cape shown in the brand reel. Preserve the long white drape, plush collar and ivory front ribbon in warm limestone studio light. Use an original model, pose and set.
- `winter-cape.webp` — Full-length studio product photo of the referenced cape on a headless linen dress form. Preserve the open front, plush collar, ribbon and long white drape.
- `bag.webp` — Structured dark navy mini shoulder bag with gold hardware.
- `watch.webp` — Rectangular ivory-dial watch with a slim gold-tone bracelet.
- `lip.webp` — Rosewood lipstick in plain satin gold packaging with navy cap.

The four catalogue photos use a shared portrait packshot prompt with warm ivory marble, pale beige, satin gold, soft directional daylight, centered composition, realistic detail and no text or logos.

## Browser verification

Start the built application on localhost port 31528 and run `node scripts/brand-corner-qa.mjs` with `MAVVIX_VISUAL_QA_PACKAGES` pointing to the same pinned Playwright and axe packages used by existing visual QA. The test covers both languages, search and filters, a product size, bag persistence, the sample coupon, checkout totals, receipt isolation and catalogue edits.

## Expanded storefront

The expanded catalogue contains 16 illustrative entries: the four original individual items, two additional design concepts using existing CC0/public-domain museum reference photography, four same-item multipacks, and six coordinated sets made from original packshots. The museum references are Callot Soeurs / Metropolitan Museum of Art (CC0) and Tiffany & Co. / Walters Art Museum (public domain), with links on each item and full provenance in docs/30-verticals/media/ecommerce.media-manifest.json. These are not verified Brand Corner inventory; all sample prices and availability require approval. No additional independent original product photography has been obtained.

Five departments, richer home merchandising, editorial and gift sections, FAQ, related products, sorting, browser-local wishlist and owner statistics. Keep noindex and simulated checkout. Production build and updated browser QA must pass before sharing the revision.

## Source-backed catalogue update — 1 December 2026

Read the public page at https://www.facebook.com/profile.php?id=61571109695087 through its public post/reel retrieval provider. Reviewed posts and reels dated August–November 2026. The 50 catalogue entries comprise 35 source-linked entries (including the original white cape and collection enquiry entries) and 15 explicitly illustrative entries from the earlier preview. Source-backed records carry the original public permalink, publication date, brand, posted sizes when specified and a paraphrased description. The 34 new records use vector illustrations, NOT original photography; the signed Facebook media URLs were not stable local assets and could not be downloaded in this environment. No external temporary CDN URLs are embedded. An enquiry entry is not an individual confirmed SKU. Prices, quantities, colour renderings, stock, historical sizes and delivery fees are illustrative/unconfirmed; do not represent them as an active offer. No replica-branded eyewear items were imported. The public WhatsApp link https://wa.me/201505620304 was listed in the page's 7 October 2026 post (https://www.facebook.com/permalink.php?story_fbid=pfbid06avXexjh5zfpSMeKiFtrsxr85zYzWNFYaFjg4qNN2cRzAk6qXEAZFLqWrqU3x1u6l&id=61571109695087). Clicking a link is voluntary; no automatic outbound messaging.

Seven departments, four manually controlled bilingual hero campaigns with optional rotation and reduced-motion support, discovery rails, editorial lookbook, beauty section, recent publications, budget collections and social contact. Browser tests extended to cover 50 entries and 35 source-linked items, navigation, filters and source date. Before client handoff: obtain authorised original product photographs and confirmed prices/stock; complete production build and browser QA on the exact PR head. The store remains an unlisted preview and checkout is simulated.
