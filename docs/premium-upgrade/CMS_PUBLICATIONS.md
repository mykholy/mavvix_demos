# Custom page publication history

Run npm run db:migrate before deploying this application version. Migration 0005 registers the three existing CMS tables and captures each currently published custom page, including its ordered sections. Existing draft and archived pages stay private. Existing native sector and legacy page rendering still uses its original model.

- The builder saves edits to the working copy. The private preview reads that copy using the owner or staff session and returns 404 for unauthenticated requests.
- Publishing creates a revision from the current working copy. Unpublishing hides the public URL while retaining publication history.
- Restoring a revision creates a fresh public revision from its content and keeps the working copy available for future edits.
- Published snapshots include page content, metadata fields and blocks. Site-level branding continues to load from the site's current settings.

Deploy the migration against a consistent SQLite backup first. An application rollback to a version that reads the working copy directly requires a deployment review because that older renderer can expose edits saved after the last publication. The migration itself leaves existing content rows in place.
