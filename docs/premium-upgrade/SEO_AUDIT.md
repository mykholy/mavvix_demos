# SEO audit

The configured public indexing strategy is to allow the two Mavvix showcase entry pages only when the approved HTTPS origin and indexing flag are set. Otherwise robots restricts crawling and the sitemap is empty. Fictional sector experiences, owner management, sandbox and API paths remain excluded. Sandbox pages also send noindex and nofollow metadata.

Remaining work includes checking each public route's title, description, canonical, localized alternates, sharing card, breadcrumbs, 404 response and eligible structured data. The baseline build warns that some metadata uses localhost because metadataBase is unset. Ensure production stores the actual approved origin before enabling indexing. Document claim and local-business markup rules for future client releases.
