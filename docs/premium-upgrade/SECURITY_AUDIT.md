# Security audit

| Boundary | Finding or control | State |
| --- | --- | --- |
| Public / owner | Formerly anonymous pages and sections listing now checks the privileged session. Public demo credentials remain excluded from that verification | Local browser verification tracked in TEST_RESULTS.md |
| Page scope | Page and section writes check that the ID belongs to the selected site. Section writes validate existing IDs against the selected page and replace the set in a transaction. The public custom renderer checks for published status | Local browser verification tracked in TEST_RESULTS.md |
| Sandbox | Isolated file, token digest, slug scope, expiry, private caching, request-size validation and same-origin mutations | Local browser verification tracked in TEST_RESULTS.md |
| Owner tenant model | The existing operator model grants global access to privileged sessions | Implement site grants before creating tenant-specific accounts |
| Owner mutations | Inconsistent role/CSRF checks and permissive theme and section payloads. The settings API writes to an audit schema that does not match the provisioned columns | High priority |
| Public contact data | Flow-specific validation exists. Privacy, retention and export controls vary across the two architectures | Audit every allowed field and retention pathway |
| Infrastructure | Login and public forms use process-local rate limits. Spoof protection for forwarding headers depends on the deployed reverse proxy | Verify Forge and PM2 configuration |
| Historical secrets | Repository operational notes record historical credential exposure | Confirm rotation with the authorized owner |

The sandbox can be exercised using sample data. Security tests are confined to fixture databases and a localhost server.
