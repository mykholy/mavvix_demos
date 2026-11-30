# Owner settings on public storefronts

The native layout for each of the 30 industries reads saved owner overrides for its header brand, announcement and footer contact details. Home metadata uses the saved title and description when present. Each layout continues to use its existing navigation and page structure when there is no owner override.

Owner saves invalidate both language layouts across the selected site's routes. The same invalidation applies after successful catalog item writes. The public contact area uses configured contact details and the existing Mavvix sales dock remains a separate channel.

Custom pages retain their publication workflow and page-specific SEO. Supported native homepage sections can be previewed and published. Industry catalogues that still read authored files need adapters for their individual listing, detail and enquiry routes. Role permissions, lead data and operational settings are administrative data.

## Wholesale catalogue

The wholesale catalogue, category counts, item details and RFQ choices read active records from the same SQLite catalogue as the owner dashboard. Saving the two descriptions and visibility takes effect on both language sites. Hidden items cannot be added to a new quote request. The RFQ keeps carton totals when an item has no package size and reports its unit count as pending supplier confirmation.

## Automotive service catalogue

Torque Garage uses the active owner catalogue on the homepage, service listings, service details and inspection choices. Existing seeded dossiers keep their authored text and checklists. Owner-created services can publish from bilingual titles and summaries. Hidden services are removed from public pages and rejected by the inspection request endpoint.
