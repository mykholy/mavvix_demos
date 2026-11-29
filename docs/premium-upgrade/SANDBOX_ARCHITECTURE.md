# Sandbox architecture

## Entry and editing

The showcase and site contact dock link to `/{locale}/studio/{slug}`. A visitor opens a workspace explicitly. An existing browser session resumes automatically when its workspace is loaded. Sample records are seeded from code for all 30 slugs. The browser can edit branding, a text logo mark, bilingual content and catalog entries, reorder or hide sections and change request stages. The saved preview checks the same cookie and renders only workspace content. The changes are private to the browser session.

## Storage and limits

- The Next.js Node runtime uses a separate SQLite connection and file configured by `MAVVIX_SANDBOX_DB_PATH`. Operators may leave it beside the existing database under the default filename. Use a writable directory outside the public and release directories.
- The browser holds a random 256-bit token in a host-only HttpOnly, SameSite=Strict cookie. Production sets Secure. SQLite stores a SHA-256 digest. The eight-hour expiry is fixed from the first workspace. The industry slug must exist in the registry and every lookup includes both the digest and slug.
- SQLite serializes workspace mutations with immediate transactions. Each write requires the last read revision. Concurrent saves return a conflict when they target the same revision. Reset replaces only that workspace and consumes one revision.
- Limits are 500 active browser sessions, 1,500 active workspaces, 12 catalog entries per workspace, 32 KiB per saved document, 64 KiB per HTTP body and 60 writes per minute per session. An additional 120 requests per minute per identity applies in each application process. Use trusted proxy headers and a proxy rate limit for the public API.
- The server purges expired sessions on workspace creation. Schedule `npm run sandbox:cleanup` for idle periods. Expired sessions lose access immediately, and cleanup cascades to their workspace rows.
- Preview routes are private and dynamically rendered. The API returns `private, no-store`. This slice adds no email, payment or ad-tracking integrations and accepts no upload payload. It inherits the root app stylesheet, which requests Google Fonts. Self-hosting those fonts remains a performance and privacy task.

## Outstanding work

Expand the private preview to native industry page compositions and broaden the builder and operations modules. Add authorized media uploads with bounded image processing. Define monitoring for SQLite file growth, capacity rejections and proxy throttling.
