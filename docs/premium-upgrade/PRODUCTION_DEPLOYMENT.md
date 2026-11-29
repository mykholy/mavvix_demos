# Forge production deployment

The server owner runs these steps after approval of the exact release SHA and mandatory checks. Verify the Forge release hook, the existing PM2 application name, its production port, Node version and the `current` activation mechanism first. The repository currently contains no tracked Forge script. Supply approved values for the shell variables below. Keep all bootstrap variables and environment files private.

## Prepare a release on the Forge host

```bash
set -euo pipefail
: "${APPROVED_RELEASE:?Set the absolute path of the prepared Forge release}"
: "${APPROVED_SHA:?Set the verified commit SHA}"
: "${PM2_APP:?Set the existing PM2 application name}"
export SQLITE_DB_PATH=/home/forge/showcase-storage/mavvix-demo.sqlite
export MAVVIX_SANDBOX_DB_PATH=/home/forge/showcase-storage/mavvix-sandbox.sqlite
export MAVVIX_SANDBOX_ORIGIN=https://showcase.mavvix.com

test -r "$SQLITE_DB_PATH"
test -d "$APPROVED_RELEASE"
cd "$APPROVED_RELEASE"
test "$(git rev-parse HEAD)" = "$APPROVED_SHA"
node --version
npm ci
umask 077
backup="/home/forge/showcase-storage/mavvix-demo.pre-release.$(date -u +%Y%m%dT%H%M%SZ).sqlite"
sqlite3 "$SQLITE_DB_PATH" ".timeout 10000" ".backup '$backup'"
test "$(sqlite3 "$backup" 'PRAGMA integrity_check;')" = ok
printf 'Owner DB backup %s\n' "$backup"
```

Build and verify against a private copy of that backup in a rehearsal environment before applying migrations on the persistent database. Set the sandbox path to a separate rehearsal file. Do not run the full seed against an existing production database. The sandbox release initializes its separate file on first workspace creation.

```bash
export NEXT_TELEMETRY_DISABLED=1
npm run db:migrate
test "$(sqlite3 "$SQLITE_DB_PATH" 'PRAGMA integrity_check;')" = ok
test -z "$(sqlite3 "$SQLITE_DB_PATH" 'PRAGMA foreign_key_check;')"
npm run build
```

Use Forge's existing release activation to update `/home/forge/showcase.mavvix.com/current`. Reload the existing process under its configured name and server port with the new sandbox environment in its existing process configuration.

```bash
test "$(readlink -f /home/forge/showcase.mavvix.com/current)" = "$(readlink -f "$APPROVED_RELEASE")"
pm2 reload "$PM2_APP" --update-env
pm2 status "$PM2_APP"
curl --fail --silent --show-error --head https://showcase.mavvix.com/ar/showcase
curl --fail --silent --show-error --head https://showcase.mavvix.com/en/studio/construction
```

Verify Private Owner login in a private browser. Compare the expected owner account and records with pre-release checks. Verify workspace creation and reset using a synthetic record. Confirm Nginx or the edge forwards only trusted client IP data and limits access to the sandbox mutation endpoint.

## Sandbox cleanup

Use this Forge scheduled job command once an hour, after verifying Node is in the scheduler's PATH.

```bash
cd /home/forge/showcase.mavvix.com/current && SQLITE_DB_PATH=/home/forge/showcase-storage/mavvix-demo.sqlite MAVVIX_SANDBOX_DB_PATH=/home/forge/showcase-storage/mavvix-sandbox.sqlite npm run sandbox:cleanup
```

For a new empty installation, use a separate authorized bootstrap procedure with private owner credentials. Review seeded content and verify the initial account. For existing installations, owner-edit-preserving backfills need separately reviewed idempotent migration scripts.
