# Database migrations

The existing owner SQLite schema and additive migrations 0001–0004 reference the original `demo_sites` business domain and separate portfolio tables. The current branch adds no owner SQLite migration. Custom page access retains the legacy and portfolio paths.

The sandbox initializes two tables in its own new SQLite file. The sessions table has a hashed session key and an expiry index. A foreign key with cascade deletion ties workspaces to their session. The compound workspace key includes the industry slug and the revision increments after a successful write. A database constraint caps document bytes. Both the application and scheduled cleanup compare the paths and filesystem identity of the two SQLite files.

Future owner migrations need a dedicated migration for runtime CMS tables, foreign keys and reconciliation. Rehearse those migrations on a consistent online backup and check record counts, unpublished content, sessions and owner edits before and after. Apply migrations to fresh fixture databases as part of CI.
