# Environment variable migration (env-var normalization)

Env var names now follow one rule: the property path, with `.`, `-` and camelCase turned into `_`, in uppercase.
The database vars (`DB_*`) are the one exception and keep their names.

**This is a hard rename. Old names are no longer read.** A deployment that still sets an old name silently falls back to the default value. Update your deployment config before rolling out this version.

## Renamed

| Old | New | Property |
|---|---|---|
| `KERI_DEMO_ISSUER_AID` | `KERI_CREDENTIAL_SCHEMAS_EMPLOYEE_TRUSTED_ISSUERS` | `keri.credential-schemas[Foundation Employee].trusted-issuers` |
| `KERI_DEMO_OOBIS` | `KERI_CREDENTIAL_SCHEMAS_EMPLOYEE_OOBIS` | `keri.credential-schemas[Foundation Employee].oobis` |
| `KERI_VLEI_SCHEMA_SAID` | `KERI_CREDENTIAL_SCHEMAS_VLEI_SAID` | `keri.credential-schemas[vLEI Legal Entity].said` |
| `KERI_VLEI_GLEIF_ROOT_AID` | `KERI_CREDENTIAL_SCHEMAS_VLEI_TRUSTED_ROOTS` | `keri.credential-schemas[vLEI Legal Entity].trusted-roots` |
| `KERI_VLEI_OOBIS` | `KERI_CREDENTIAL_SCHEMAS_VLEI_OOBIS` | `keri.credential-schemas[vLEI Legal Entity].oobis` |
| `VERIFICATION_RETRY_INTERVAL_MS` | `INDEXER_VERIFICATION_RETRY_INTERVAL_MS` | `indexer.verification.retry-interval-ms` |
| `VERIFICATION_IPFS_FAIL_AFTER` | `INDEXER_VERIFICATION_IPFS_FAIL_AFTER_ATTEMPTS` | `indexer.verification.ipfs-fail-after-attempts` |
| `VERIFICATION_IPFS_MAX_ATTEMPTS` | `INDEXER_VERIFICATION_IPFS_MAX_ATTEMPTS` | `indexer.verification.ipfs-max-attempts` |
| `VERIFICATION_MAX_BATCH_PER_TICK` | `INDEXER_VERIFICATION_MAX_BATCH_PER_TICK` | `indexer.verification.max-batch-per-tick` |
| `ISSUANCE_ENABLED` | `INDEXER_ISSUANCE_ENABLED` | `indexer.issuance.enabled` |
| `FLYWAY_CLEAN_DISABLED` | `SPRING_FLYWAY_CLEAN_DISABLED` | `spring.flyway.clean-disabled` (local and docker-devkit profiles) |
| `FLYWAY_CLEAN_ON_ERROR` | `SPRING_FLYWAY_CLEAN_ON_VALIDATION_ERROR` | `spring.flyway.clean-on-validation-error` (local and docker-devkit profiles) |
| `REVE_SCRIPT_PATH` (typo in `.envTemplate`) | `REEVE_SCRIPT_PATH` | `reeve.script-path` |

## New placeholders (same defaults as before)

| Env var | Property |
|---|---|
| `KERI_ENABLED` | `keri.enabled`. It already worked through Spring relaxed binding; now it is explicit. |
| `KERI_CREDENTIAL_SCHEMAS_EMPLOYEE_SAID` | `keri.credential-schemas[Foundation Employee].said` (previously hard-coded) |
| `KERI_CREDENTIAL_SCHEMA_OOBI_BASE_URL` | `keri.credential-schema-oobi-base-url` |

## Unchanged

- `KERI_URL`, `KERI_BOOT_URL`, `KERI_BRAN`, `KERI_IDENTIFIER_NAME`.
- `KERI_OOBIS` (`keri.oobis`) is no longer marked deprecated. It is still needed: it resolves AIDs that belong to no credential schema, such as the platform publisher whose label-170 identity events the indexer verifies.
- `DB_URL`, `DB_USER`, `DB_PASSWORD`, `DB_SCHEMA`: the database exception.
- `REEVE_SCRIPT_PATH`, `IPFS_GATEWAY`, `STORE_CARDANO_*`, `SPRING_PROFILES_ACTIVE`, `SERVER_PORT`.

## Warnings

- **`KERI_BRAN` and `KERI_IDENTIFIER_NAME` must be stable per deployment.** The indexer's agent AID is derived from them. Changing either, or leaving `KERI_BRAN` unset in a shared deployment, creates a new AID and breaks every existing Veridian wallet pairing. The compose files deliberately do not pass them through: an empty `${KERI_BRAN:-}` would override the yml default. Set them in your deployment env.
- **`KERI_OOBIS` in `docker-compose.yml` defaults to empty** (`${KERI_OOBIS:-}`). That blanks the yml default OOBI, so set it explicitly when you run through compose.
- **Flyway clean flags apply in every profile now.** `SPRING_FLYWAY_CLEAN_DISABLED` and `SPRING_FLYWAY_CLEAN_ON_VALIDATION_ERROR` bind `spring.flyway.*` directly, including the base (mainnet) profile, which has no clean keys and relied on Boot's safe defaults. **Never carry `SPRING_FLYWAY_CLEAN_DISABLED=false` together with `SPRING_FLYWAY_CLEAN_ON_VALIDATION_ERROR=true` into a non-dev deployment: the first Flyway validation mismatch would wipe the `indexer` schema.** The old `FLYWAY_CLEAN_*` names were only read by the local and docker-devkit profiles.
