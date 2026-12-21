# Implementation log: AS-11 - Tranche 2 review remediation, DTO fidelity, negative controls and audit hardening

**Date:** 2026-12-21
**Backlog item:** AS-11 (closes AS-C1; under approved portfolio umbrella XPS-01 v1)
**Repository:** GBrooks1970/auth-separation
**Branch:** maint/as-11-tranche-2-remediation (cut from `main@a421bea`)
**Commits:** `d693fa3` (approval), `def1a72` (deps/lockfile), `7878b47` (D6 audit), `a802362` (AS-C1 scripts/tests), `b844248` (NSwag/AuthZ spec/C# tests), `87cb86f` (CI/Pages hardening), plus this documentation and log commit
**Pull request:** Pending push and PR creation (owner retains sole merge authority)

## What was built

Executed all five workstreams of owner-approved child plan `AS-11 v1` (approved 2026-12-21 by Gary Brooks with Decisions `D1` to `D5` option `(a)`), preserving the `ADR-0005` bounded-slice boundary (`5 Done / 0 Ready / 46 Parked`, 36 endpoints returning `501`, required CI check `Validate specifications` unchanged, Kanban board HTML byte-identical):

1. **Isolated dependency and lockfile pin (`def1a72`, `R-02`, `R-03`, `R-09`):**
   - Installed exact `"portfolio-kanban-generator": "1.0.0"` in `devDependencies` and `package-lock.json`, replacing runtime `npx --yes` in `lint:kanban` and `kanban:sync` with local `generate-kanban` so `npm ci && npm run verify` runs 100% offline.
   - Ran non-forcing `SCARF_ANALYTICS=false npm audit fix`, updating transitive packages (`brace-expansion` `1.1.18 -> 1.1.22`, `fast-uri` `3.1.5 -> 3.1.9`, `js-yaml` `4.3.1 -> 4.3.3`) and clearing all 3 high dev-only advisories (`0` prod, `0` dev, `0` `semver` entries).
   - Removed unused `coverlet.collector` `6.0.2` from all three test `.csproj` files.

2. **Weekly dependency-audit standard (`7878b47`, `XPS-01` D6):**
   - Added fail-closed `scripts/check-dotnet-audit.mjs` parsing `dotnet list AuthSeparation.sln package --vulnerable --include-transitive --format json` across all 7 `.NET 9` projects (`AuthSeparation.AuthN`, `AuthSeparation.AuthN.Tests`, `AuthSeparation.AuthZ`, `AuthSeparation.AuthZ.Tests`, `AuthSeparation.Testing`, `AuthSeparation.UserInfo`, `AuthSeparation.UserInfo.Tests`).
   - Added `npm run audit:deps`, `docs/dependency-audit-policy.md`, and `.github/workflows/dependency-audit.yml` (Mondays 06:00 UTC schedule, `workflow_dispatch`, dependency-path `pull_request` trigger, `contents: read`, `persist-credentials: false`, 40-character SHA-pinned Actions, 7-day `audit-evidence/` artefact upload).

3. **Fail-closed verdict scripts and negative-control suite (`a802362`, `AS-C1`, `R-07`):**
   - Refactored all six scripts in `scripts/` to export testable pure/injectable functions while preserving exact CLI behaviour.
   - Fixed every review edge case: `git ls-files -z`, fail-closed `unreadable` tracked-file findings, `ENCRYPTED PRIVATE KEY` detection, dead `/^vendor\//` removal (`validate-secrets.mjs`); DocString-aware `Feature:` counting accepting leading whitespace and recursive `Rule:` scenario counting (`validate-gherkin.mjs`); attribute-order-independent `payload-tickets` matching, guarded `JSON.parse`, unused `existsSync` removal (`validate-kanban-content.mjs`); fail-closed missing-file and zero-channel/operation checks (`validate-asyncapi.mjs`); null-delimited drift evaluation and `AS-10`-aligned wording (`check-generated.mjs`); unmatched multi-line `public abstract` signature guard and `(ADR-0005 bounded slice)` XML summaries (`generate-stub-impl.mjs`).
   - Added zero-dependency 17-test suite `scripts/__tests__/lint-scripts.test.mjs` (`npm run test:scripts`) wired as the 7th leg of `npm run verify`.

4. **NSwag DTO fidelity, `DtoFidelityTests` expansion and route-precedence proof (`b844248`, `R-01`, `R-05`, `R-09`):**
   - Added `"generateOptionalPropertiesAsNullable": true` to all three `services/*/nswag.json` files (converting 16 optional value-type properties across 7 DTOs to `Nullable<T>`).
   - Refined `PolicyDefinition.subjects.items` in `specs/auth-separation_authz-api_v1.yaml` (`info.version` `1.0.0 -> 1.1.0`) using outer `properties` (`user_id`, `role_key`) plus equivalent `anyOf` + `not` XOR constraints (`0` Redocly errors, `25` warnings unchanged, `17` named AuthZ schemas preserved).
   - Regenerated all six files under `services/*/src/*/Generated/` via `npm run generate` (converting `Subjects` to carry `Guid? User_id` and `string Role_key`, converting all optional value types to `Nullable<T>`, and replacing `(AUTH-020)` with `(ADR-0005 bounded slice)` in all three `*ControllerImpl.g.cs` files).
   - Expanded `services/testing/AuthSeparation.Testing/Contract.cs` and all three `DtoFidelityTests.cs` files to assert nested inline object types (`Keys`, `Violations`, `Subjects`, `Notifications`, `Accessibility`), optional value-type nullability across all named and nested types, and `Newtonsoft.Json` round-trip omission of absent optional fields.
   - Added test-only `ActionNameProbe` (`IActionFilter`) in User Info `StubServesContractTests.cs` (zero `Program.cs` edits) proving `GET /v1/users/me` dispatches to `GetOwnProfile` and `GET /v1/users/not-a-guid` dispatches to `GetProfile`.
   - Fixed contradictory XML docstrings in `Contract.cs`, AuthZ `StubServesContractTests.cs`, and AuthN `DtoFidelityTests.cs` (`18/18` object schemas), and added `using` disposal for HTTP objects across all three `StubServesContractTests.cs` files.

5. **CI/Pages hardening and build hygiene (`87cb86f`, `R-08`, `R-09`):**
   - Deduplicated `dotnet tool restore` in `package.json` (`restore:tools` + `*:only` helpers) while keeping standalone `generate:authn`/`generate:authz`/`generate:userinfo` safe, and removed the duplicate restore step in `.github/workflows/ci.yml`.
   - Pinned all GitHub Actions across `ci.yml` (8 refs), `pages.yml` (4 refs), and `dependency-audit.yml` (4 refs) to verified 40-character commit SHAs with version comments, added `timeout-minutes`, `persist-credentials: false`, and safe `ci.yml` `concurrency` (`cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}`).
   - Published `authz-stub` and `userinfo-stub` alongside `authn-stub` in `Build and test services`.
   - Added `artefacts/`, `_site/`, and `audit-evidence/` to `.gitignore`.

6. **Backlog and companion documentation reconciliation (`R-04`):**
   - Updated `docs/backlog.md` (`v21 -> v22`, leaving all 51 `AUTH-nnn` phase-table rows untouched), `docs/project-contract.md`, `auth-separation_README_v1.md`, `services/{authn,authz,userinfo}/README.md`, `infra/README.md`, `specs/README.md`, and appended dated errata/amendments to `ADR-0003`, `ADR-0004`, and `ADR-0006`.

## What broke and what was learned

- **`portfolio-kanban-generator` bin name:** Installing `portfolio-kanban-generator@1.0.0` in `devDependencies` exposes its CLI binary as `generate-kanban` (not `portfolio-kanban-generator`). Invoking `generate-kanban` directly in `package.json` eliminated the failure on offline execution.
- **User Info `ConsentGrant` test fixture field names:** The initial round-trip test literal used `consent_key`/`recorded_at` instead of the contract's `key`/`granted_at`, which `Newtonsoft.Json`'s `Required.Always` caught immediately (`Required property 'key' not found in JSON`). Updating the fixture to match the contract resolved it cleanly.
- **Control 6 empirical pre-fix failures:** Running the expanded `DtoFidelityTests` against pre-fix generated `*.g.cs` failed 8 of 112 tests across all three services (2 AuthN, 4 AuthZ including `Required property 'user_id' not found in JSON` on `{"role_key":"admin"}` and missing `role_key` on `Subjects`, 2 User Info), proving the new tests detect every `R-01` defect before regeneration turned all 112 tests green.

## Verification evidence (local, Windows, Node v24.18.0, npm 11.16.0, .NET 9.0.321, NSwag 14.7.1)

- `SCARF_ANALYTICS=false npm ci`: exit `0` (`172 packages`).
- `npm audit --package-lock-only --omit=dev`: exit `0` (`0 vulnerabilities`).
- `npm audit --package-lock-only`: exit `0` (`0 vulnerabilities`, `0` `semver` entries; down from `3` high pre-fix).
- `npm run audit:deps`: exit `0` (`0` npm prod, `0` npm high+ dev, `7` `.NET 9` projects verified clean).
- `npm_config_offline=true npm run verify` (empty temporary `npm_config_cache`): exit `0` across all 7 legs (failed with `ENOTCACHED` on pre-fix `npx --yes`):
  - `lint:openapi`: `0` errors, `25` warnings (`22 operation-4xx-response`, `2 info-license`, `1 info-license-strict`).
  - `lint:asyncapi`: valid AsyncAPI `3.0.0` (`4` channels, `5` operations, `0` warnings).
  - `lint:gherkin`: valid Gherkin (`21` scenarios across `7` files).
  - `lint:secrets`: `0` findings (`106` tracked files scanned against `8` rules).
  - `lint:kanban`: in sync (`51` tickets, `5 Done / 46 Parked`; `git diff -- auth-separation_implementation-kanban_v1.html` empty).
  - `lint:kanban-content`: consistent (`1` declared amendment across `6` ADRs; `1` cited ADR resolves).
  - `test:scripts`: `17` passed, `0` failed across `5` suites (Controls 1 to 5).
- `dotnet test AuthSeparation.sln`: exit `0` -- `112` passed, `0` failed, `0` skipped (`40` AuthN, `42` AuthZ, `30` User Info; Controls 6 and 7 verified).
- `npm run lint:generated`: exit `0` (`services/*/src/*/Generated/: in step with the specifications.`, single deduplicated `dotnet tool restore`).
