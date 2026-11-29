# Rollback plan

Before release, record the active Forge release path, deployed commit SHA, PM2 process name, database backup path and health-check output. Confirm the old release still exists.

## Application rollback

Use the existing Forge previous-release activation and then verify it selected the recorded path.

```bash
set -euo pipefail
: "${PREVIOUS_RELEASE:?Set the recorded previous Forge release path}"
: "${PM2_APP:?Set the existing PM2 application name}"
test "$(readlink -f /home/forge/showcase.mavvix.com/current)" = "$(readlink -f "$PREVIOUS_RELEASE")"
pm2 reload "$PM2_APP" --update-env
curl --fail --silent --show-error --head https://showcase.mavvix.com/ar/showcase
```

The starter sandbox uses a separate SQLite file. An application rollback can leave it in place. Remove or disable the optional sandbox cleanup schedule if the prior release lacks that script.

## Owner data recovery

Recover the owner database only with separate authorization and a maintenance window. Restoring a snapshot may discard writes made after the backup. Stop writers, take a second SQLite backup of the affected file, restore into a separate recovery file, run integrity and foreign key checks, and compare owner records and migration versions. Decide how to reconcile later writes before directing PM2 at the recovery file. Avoid replacing live WAL sidecars or deleting the persistent file.
