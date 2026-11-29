# Premium upgrade implementation plan

1. Establish the exact source baseline and the observed public behavior for every industry. Preserve previous branches and use disposable SQLite databases for verification.
2. Add a separate sandbox persistence boundary and protect CMS management reads. Ship an independently reviewable infrastructure PR with a bilingual entry, synthetic content and a working isolated editing journey across the roster.
3. Unify owner data access behind typed, site-scoped adapters. Move runtime schemas to additive migrations, preserve edits, and add draft/published revisions, content and media controls, protected previews and request history. Adopt those adapters in native routes incrementally.
4. Give each industry its own public story, contact and conversion flow, operational dashboard, content and approved imagery. Use one focused PR per major industry upgrade, starting with the eight original sectors.
5. Improve the showcase finder, Mavvix sales attribution, SEO, accessibility and performance. Verify all 30 sectors in Arabic and English against the requested viewports and acceptance criteria.
6. Prepare Forge release and rollback instructions and evidence. Release only after applicable checks and authorization.

All industry rows stay open until their individual acceptance criteria pass. The sandbox uses purpose-written synthetic content with no dependency on the owner SQLite database. The first version renders its own preview to avoid carrying public contact CTAs or submissions into isolated sessions.
