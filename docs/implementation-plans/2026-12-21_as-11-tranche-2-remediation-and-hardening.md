---
version: 1
created: 2026-12-21T16:46Z
updated: 2026-12-23T10:48Z
project: auth-separation
type: implementation-plan
item: AS-11
status: implemented
approved: "2026-12-21"
approved-by: Gary Brooks
merge-authority: owner
delivered: "2026-12-23"
delivered-by: Antigravity (merged on owner authority)
pull-request: GBrooks1970/auth-separation#27
merge-commit: 61e7e6e
language: en-GB
---

# Implementation plan: AS-11 - Tranche 2 review remediation, DTO fidelity, negative controls and audit hardening

**Goal.** Reopen `auth-separation` briefly for one bounded post-closure maintenance pull request under approved portfolio umbrella plan `XPS-01 v1` (approved 2026-12-14 by Gary Brooks; Decisions D1, D2 and D6 apply) to remediate all actionable findings from the `Antigravity_Gemini_4_v1` code review (`R-01` to `R-05`, `R-07` / candidate `AS-C1`, `R-08`, `R-09`) and roll out the portfolio weekly dependency-audit standard (`D6`), without altering the `ADR-0005` bounded-slice boundary (`5 Done / 0 Ready / 46 Parked`), then return the repository to its closed state with an updated paired handover (`v8`).

  - **In scope:**
      - **Theme 1 and `XPS-01` D6 (Dependency security and weekly audit automation - `R-03`, `D6`):** Clear all three live high-severity dev-only npm advisories (`brace-expansion`, `fast-uri`, `js-yaml`) via non-forcing lockfile refresh (`npm audit fix`); re-verify zero `semver` (`GHSA-rfgr-cjwv-66j6`) exposure and zero NuGet advisories; add `.github/workflows/dependency-audit.yml`, fail-closed `scripts/check-dotnet-audit.mjs`, `npm run audit:deps`, and `docs/dependency-audit-policy.md`.
      - **Theme 2 (Fail-closed verdict scripts and negative controls - `AS-C1` / `R-07`):** Authorise and close candidate `AS-C1`; harden `scripts/validate-secrets.mjs`, `scripts/validate-gherkin.mjs`, `scripts/validate-kanban-content.mjs`, `scripts/validate-asyncapi.mjs`, `scripts/check-generated.mjs`, and `scripts/generate-stub-impl.mjs`; add zero-dependency Node negative-control test suite (`scripts/__tests__/lint-scripts.test.mjs`, invoked via `npm run test:scripts`) covering all seven scripts (including `scripts/check-dotnet-audit.mjs`) and wire it into `npm run verify`.
      - **Theme 3 (NSwag DTO fidelity, `DtoFidelityTests` expansion, route-precedence proof and test hygiene - `R-01`, `R-05`, `R-09`):** Enable `generateOptionalPropertiesAsNullable: true` across all three `services/*/nswag.json` files (fixing 16 optional value-type properties across 7 generated DTOs); refine `PolicyDefinition.subjects.items` in `specs/auth-separation_authz-api_v1.yaml` (bumping `info.version` `1.0.0 -> 1.1.0` per Decision D2 option `(a)`) so NSwag preserves both `user_id` and `role_key` with exact JSON Schema XOR semantics and zero extra Redocly warnings; regenerate all three stubs cleanly via `npm run generate`; expand `DtoFidelityTests` across all three services to check nested inline DTO types, optional value-type nullability and Newtonsoft.Json round-trip behaviour; strengthen `The_literal_users_me_route_wins_over_the_templated_one` in User Info to prove `GetOwnProfile` matched (with a contrast probe proving `GetProfile` matches `/v1/users/not-a-guid`); correct self-contradicting XML docstrings in `Contract.cs`, AuthZ `StubServesContractTests.cs` and AuthN `DtoFidelityTests.cs`; add `using` disposal for HTTP objects in all three `StubServesContractTests.cs` files.
      - **Theme 5 (Supply-chain pinning and CI hardening - `R-02`, `R-08`, `R-09`):** Pin exact `"portfolio-kanban-generator": "1.0.0"` in `package.json` `devDependencies` and `package-lock.json` (Decision D3 option `(a)`), removing runtime `npx --yes` from `lint:kanban` and `kanban:sync` so `npm ci && npm run verify` runs offline; deduplicate `dotnet tool restore` across `generate` and `.github/workflows/ci.yml`; pin all GitHub Actions in `ci.yml`, `pages.yml` and `dependency-audit.yml` to 40-character commit SHAs with version comments; add `timeout-minutes`, `persist-credentials: false`, and safe `concurrency` to `ci.yml`; publish `authz-stub` and `userinfo-stub` alongside `authn-stub` in `Build and test services`; remove unused `coverlet.collector` from the three test `.csproj` files; add `artefacts/`, `_site/` and `audit-evidence/` to `.gitignore`.
      - **Theme 4 and Section D (Backlog and companion documentation reconciliation - `R-04`):** Reconcile all internal contradictions in `docs/backlog.md` (bump `v21 -> v22`: remove stale `AUTH-002`/`AUTH-020` next steps, fix resolved `AS-nn` count, fix `Sprint Planning Summary`, update `Based on`, include `npm run lint:generated` in gate list, date-qualify historical `AS-10` audit statements, correct AuthN object-schema count to 18 and Redocly warning rule categories to `operation-4xx-response`, `info-license` and `info-license-strict`, record `AS-11` and close `AS-C1` while preserving `5 Done / 0 Ready / 46 Parked`); update companion docs (`docs/project-contract.md`, `auth-separation_README_v1.md`, `services/{authn,authz,userinfo}/README.md`, `infra/README.md`, `specs/README.md`, `docs/adr/0004-kanban-status-is-generated.md`, `docs/adr/0006-implementation-stack-dotnet.md`) to name `docs/kanban-content.json` as content owner and `npm run lint:generated` as CI-reported per `AS-10`.
  - **Out of scope (explicit exclusions):**
      - **All 46 parked `AUTH-nnn` programme tickets under [`docs/adr/0005-bounded-implementation-slice.md`](../adr/0005-bounded-implementation-slice.md):** Zero persistence, zero business logic behind the 36 endpoints returning 501, zero KMS/PKI/message-bus/observability infrastructure, zero AsyncAPI code generation (`AUTH-023`), zero executable Gherkin runner (`AUTH-070`), zero Schemathesis fuzzing (`AUTH-071`), and zero deployment. `ADR-0005` is not superseded and the Kanban board stays at `5 Done / 0 Ready / 46 Parked`.
      - **Draft PR #25 deliverables (`codex/lifecycle-p7-b4`, `LIFECYCLE-P7-B4`):** Root `README.md`, `docs/templates/implementation-plan.template.md` and `LIFECYCLE-P7-B4` workflow onboarding are owned by open draft PR #25 and coordinated via Decision D1 rather than duplicated here.
      - **Normative specification-pack contradictions outside `R-01` (`R-06`) and pre-v14 ADR amendment headers (`ADR-0001` to `ADR-0003`):** Excluded by default (Decision D4 option `(a)`) and recorded as an explicit future spec-hygiene candidate in `docs/backlog.md`.
      - **Promoting `Build and test services` to a required status check on GitHub ruleset `20891102`:** Remains unrequired by standing owner decision (`AS-10`). Ruleset `20891102` (`Validate specifications` required) is untouched.
      - **Cross-service boilerplate deduplication (v1 `R-05`/`R-06`):** Remains intentionally deferred while bounded to three services (`AS-10`).
      - **Immutable historical artefacts:** First commit `7d4dbcd`, prior `.review/` bundles, and prior portfolio handovers `v1` to `v7`.
  - **Acceptance criteria:**
      - `npm audit --package-lock-only --omit=dev` and `npm audit --package-lock-only` both exit `0` (`0` vulnerabilities, `0` `semver` advisories), and `node scripts/check-dotnet-audit.mjs` exits `0` across all 7 `.NET 9` projects (`0` vulnerable NuGet packages).
      - `npm ci` followed by `npm run verify` succeeds with zero network access (`0` `npx` invocations; `portfolio-kanban-generator@1.0.0` resolved from `node_modules/.bin/` and verified by `package-lock.json` integrity hash), passing all seven legs (`lint:openapi`, `lint:asyncapi`, `lint:gherkin`, `lint:secrets`, `lint:kanban`, `lint:kanban-content`, `test:scripts`).
      - `dotnet test AuthSeparation.sln` passes 100% of tests (existing 101 plus all expanded `DtoFidelityTests` nested/nullable/round-trip assertions and the hardened `GetOwnProfile` vs `GetProfile` routing proof), and `npm run lint:generated` reports a clean tree on both Windows and Linux CI with zero hand-edits under `services/*/src/*/Generated/`.
      - Every mandatory failing negative control in the Verification section fails against pre-fix code or deliberately broken fixtures and passes after implementation.
      - Hosted CI (`Validate specifications`, `Build and test services` publishing `authn-stub`, `authz-stub` and `userinfo-stub`, and `Dependency audit` triggered by PR `paths:`) passes green, and `auth-separation_implementation-kanban_v1.html` remains in sync at `5 Done / 0 Ready / 46 Parked`.
      - Zero live contradictions remain in `docs/backlog.md` or companion docs (`docs/project-contract.md`, `auth-separation_README_v1.md`, `services/*/README.md`, `infra/README.md`, `specs/README.md`).

## Evidence gathered before planning

All checks below ran strictly read-only on `2026-12-21` against `auth-separation` `main` at `040d60a` (`040d60a79a2cb3fd086c85250a59be2eca0112c7`; local toolchain Node 24, .NET SDK `9.0.321` via `global.json`, NSwag `14.7.1` via `.config/dotnet-tools.json`). Scratch NSwag and Redocly probes wrote only to the external conversation scratch directory and modified zero files inside `auth-separation`.

### Open PR and repository state (`2026-12-21T16:38Z`)

  - **`main` HEAD:** `040d60a` (`Merge pull request #24` adding `.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z/`). Hosted CI run `49342173197` on `main@040d60a` passed (`2026-12-14T17:00:46Z`).
  - **Open GitHub PR (1):** Draft PR [#25](https://github.com/GBrooks1970/auth-separation/pull/25) (`codex/lifecycle-p7-b4`, title: `"Add a development workflow and plan index for Auth Separation"`, CI run `50841625365` passed `2026-12-21T16:05:23Z`). PR #25 adds `README.md` (51 lines), modifies `auth-separation_README_v1.md` (+2 lines adding a reciprocal workflow link), and adds `docs/implementation-plans/2026-12-21_lifecycle-p7-b4-workflow.md`, `docs/implementation-plans/_index.md` (`version: 2`, 3-column table `| Item | Plan | Status |` with `LIFECYCLE-P7-B4`), and `docs/templates/implementation-plan.template.md`.
  - **Direct consequence for coordination:** On `main@040d60a`, `docs/implementation-plans/` does not yet exist. This proposal creates `docs/implementation-plans/_index.md` matching PR #25's exact 3-column table layout locally for review, and recommends merging PR #25 first (Decision D1 option `(a)`) before cutting the `AS-11` implementation branch so `AS-11` appends cleanly to PR #25's `_index.md` and avoids colliding on `_index.md`, `README.md` or `auth-separation_README_v1.md`.

### Live read-only dependency audit (`2026-12-21` at `040d60a`)

| Check | Exit | Findings | Details and fixability |
|---|---|---|---|
| `npm audit --package-lock-only --omit=dev` | `0` | `0` vulnerabilities | No production npm dependencies exist. |
| `npm audit --package-lock-only` | `1` | `3` high (dev-only) | Transitive under `@asyncapi/parser@3.6.3`: `brace-expansion` (`<=1.1.20`, installed `1.1.18`, 3 GHSAs: `GHSA-q2hr-2g5m-vwhr`, `GHSA-qhr7-859c-m2p7`, `GHSA-6j4f-fj2g-mc7p`); `fast-uri` (`3.0.0 - 3.1.8`, installed `3.1.5`, 10 GHSAs including `GHSA-5jgf-p345-68v8` to `GHSA-333x-w4r6-6crp`); `js-yaml` (`4.0.0 - 4.3.1`, installed `4.3.1`, `GHSA-2883-xcg3-v3hh`). All three report `fix available via npm audit fix`. |
| `semver` (`GHSA-rfgr-cjwv-66j6`) lockfile inspection | `0` | `0` occurrences | Zero `semver` entries across all 172 packages in `package-lock.json` at `040d60a`. Re-verify after lockfile refresh so no transitive bump introduces a vulnerable `semver`. |
| `npm view portfolio-kanban-generator@1.0.0` | `0` | `0` runtime deps | Published versions: `1.0.0`, `1.1.0`, `1.2.0`, `1.2.1`. `1.0.0` carries zero runtime dependencies and SRI `sha512-oEwxYj8Hkrc3oaO0tDaVkj1tWXKM9RgahHRJgk7Xu5FLoEbypFayF5X7/S4mvdbK/+yJWpblCsSzl/P+wD+46g==`, but is absent from `package-lock.json` because `package.json` invokes `npx --yes portfolio-kanban-generator@1.0.0`. |
| `dotnet list AuthSeparation.sln package --vulnerable --include-transitive` | `0` | `0` vulnerable | All 7 `.NET 9` projects (`AuthSeparation.AuthN`, `AuthSeparation.AuthN.Tests`, `AuthSeparation.AuthZ`, `AuthSeparation.AuthZ.Tests`, `AuthSeparation.UserInfo`, `AuthSeparation.UserInfo.Tests`, `AuthSeparation.Testing`) report zero vulnerable packages. |

### Empirical scratch NSwag, Redocly and source findings

| Finding | Consequence for the plan |
|---|---|
| Running `dotnet nswag openapi2cscontroller` in scratch with `/generateOptionalPropertiesAsNullable:true` against all three unmodified OpenAPI contracts flips exactly **16 optional value-type properties** across 7 generated classes to `Nullable<T>` (`Required.Default`, `NullValueHandling.Ignore`): AuthN (4: `IntrospectionResponse.{Sub, Exp, Iat, Mfa}`), AuthZ (3: `Role.Updated_at`, `RoleAssignmentRequest.Expires_at`, `RoleAssignment.Expires_at`), User Info (9: `Profile.{Created_at, Updated_at}`, `ConsentGrant.Withdrawn_at`, `Notifications.{Email, Push, Sms}`, `Accessibility.{High_contrast, Reduced_motion, Larger_text}`). | Adding `"generateOptionalPropertiesAsNullable": true` to all three `services/*/nswag.json` files solves the entire optional value-type defect cleanly with zero spec edits and zero hand-edited C#. |
| Even with `generateOptionalPropertiesAsNullable: true`, NSwag `14.7.1` on the current `specs/auth-separation_authz-api_v1.yaml` still emits `Subjects` with ONLY `Required.Always` `System.Guid User_id` and discards `role_key`. Three naive spec rewrites also failed in scratch: (1) inline `properties` + `oneOf` degraded `PolicyDefinition.Subjects` to `List<object>`; (2) named `PolicySubject` + `oneOf` emitted `List<Subjects>` without emitting `class Subjects` (does not compile); (3) `anyOf` + `not` without subschema `properties` added 2 Redocly `no-required-schema-properties-undefined` warnings (12 -> 14). | Only expressing `PolicyDefinition.subjects.items` with outer `properties` (`user_id`, `role_key`) plus `anyOf` (each branch declaring `required` and `properties`) plus `not` (`required: [user_id, role_key]` with `properties`) satisfies every constraint at once: NSwag `14.7.1` emits `List<Subjects>` and `Subjects` with `Guid? User_id` and `string Role_key`; JSON Schema XOR semantics are identical to `oneOf`; Redocly stays at `0` errors / `12` AuthZ warnings (`25` total); and named AuthZ schemas stay at `17`. |
| Redocly `lint --format=summary` on `040d60a` reports `25` warnings total: AuthN (`4 operation-4xx-response`, `1 info-license-strict`), AuthZ (`11 operation-4xx-response`, `1 info-license`), User Info (`7 operation-4xx-response`, `1 info-license`) - zero `description` warnings. | Correct the inaccurate `"description rules"` description in `docs/backlog.md` (line 325), `specs/README.md` (line 23) and add a brief factual note in `docs/adr/0003-spec-linting-toolchain-substitution.md`. |
| `services/userinfo/tests/AuthSeparation.UserInfo.Tests/StubServesContractTests.cs` lines 76-91 assert only `HttpStatusCode.NotImplemented` on `GET /v1/users/me`; both `GetOwnProfile` and `GetProfile` return `501` and non-GUID `"me"` binds silently to `default(Guid)`. Meanwhile `Contract.cs` lines 107-108 and AuthZ `StubServesContractTests.cs` lines 18-19 claim non-GUID segments never reach the action, contradicting AuthZ lines 94-114. | Inject a test-only `IActionFilter` probe via `WebApplicationFactory<Program>.WithWebHostBuilder` (zero `Program.cs` edits) to assert `GetOwnProfile` on `/v1/users/me` and `GetProfile` on `/v1/users/not-a-guid`, and fix both misleading XML comments. |
| Static inspection of all six scripts in `scripts/` confirmed every `R-07` edge case: `validate-secrets.mjs` omits `-z` on `git ls-files` (line 65), silently skips unreadable files (lines 80-82), omits `ENCRYPTED PRIVATE KEY` (line 39) and retains dead `/^vendor\//` (line 29); `validate-gherkin.mjs` checks `^Feature:` literally without skipping DocStrings (line 40), misses `Rule:` scenarios (line 57) and retains pre-`AS-10` comment (line 5); `validate-kanban-content.mjs` has unused `existsSync` (line 46), attribute-order-coupled regex (line 53) and unguarded `JSON.parse` (line 58); `generate-stub-impl.mjs` hardcodes `(AUTH-020)` on line 79; `check-generated.mjs` calls the drift check "enforce" on line 5; zero JS tests exist (`AS-C1`). | Extract/export testable functions in all six existing scripts plus new `scripts/check-dotnet-audit.mjs`, fix every edge case, and add `scripts/__tests__/lint-scripts.test.mjs` run by `npm run test:scripts`. |
| `docs/backlog.md` v21 contains live internal contradictions: `Potential Next Steps` (lines 627-650) lists `AUTH-002` as "the only Ready P0" and `AUTH-020` as unbuilt; `Risk Summary` (line 343) counts `6` resolved `AS-nn` instead of `8` (omitting `AS-09`/`AS-10`, while lines 14 and 68 say `AS-01..AS-10` without `AS-07`/`AS-08`); line 38 cites `2026-04-26`; line 65 omits `npm run lint:generated`; line 438 claims `17/17` AuthN object schemas (actual: 21 named minus 3 aliases = `18`); six files (`docs/backlog.md` lines 110-115, `docs/project-contract.md` line 101, `auth-separation_README_v1.md` lines 189-190, `services/*/README.md`, `infra/README.md`) still claim the Kanban HTML owns ticket content instead of `docs/kanban-content.json`. | Reconcile `docs/backlog.md` (v22) and all companion docs in one coherent pass without altering the 51 `AUTH-nnn` phase-table rows. |
| `.github/workflows/ci.yml` and `.github/workflows/pages.yml` use mutable major Action tags (`@v5`, `@v6`, `@v4`), lack job `timeout-minutes` and `ci.yml` `concurrency`, run `dotnet tool restore` four times per CI build, and upload only `authn-stub` (omitting AuthZ and User Info). All three test `.csproj` files carry unused `coverlet.collector` `6.0.2`; `.gitignore` omits `artefacts/` and `_site/`. | SHA-pin all Actions, add timeouts and safe concurrency, deduplicate `dotnet tool restore`, upload all three stubs (`authn-stub`, `authz-stub`, `userinfo-stub`), drop unused `coverlet.collector`, and extend `.gitignore`. |

## Proposed design

### 1. Theme 1 and `XPS-01` D6: Dependency remediation, fail-closed `.NET` audit and weekly schedule

  - **Lockfile remediation (`R-03`):** Run non-forcing `SCARF_ANALYTICS=false npm audit fix` (never `--force`) together with the `portfolio-kanban-generator@1.0.0` devDependency install below. Expected result: `0` production advisories (`npm audit --package-lock-only --omit=dev`), `0` full advisories (`npm audit --package-lock-only`), and `0` `semver` (`GHSA-rfgr-cjwv-66j6`) advisories. Keep `@asyncapi/parser`, `@cucumber/*` and `@redocly/cli` within their existing compatible semver ranges unless an audit fix requires a minor bump, and confirm Redocly's `0` errors / `25` warnings and AsyncAPI's `4` channels / `5` operations remain unchanged.
  - **Fail-closed `.NET` NuGet audit script (`scripts/check-dotnet-audit.mjs`):**
      - Because `dotnet list AuthSeparation.sln package --vulnerable --include-transitive` exits `0` even when vulnerable packages are reported, add `scripts/check-dotnet-audit.mjs` exporting a pure `evaluateDotnetAuditReport(rawJson, expectedProjects)` function and a CLI entrypoint invoking `dotnet list AuthSeparation.sln package --vulnerable --include-transitive --format json` (supporting `--report <path>` to save the raw JSON evidence).
      - Fails closed (exit `1`) on: empty or invalid JSON, missing `projects` array, any of the 7 expected projects absent from the report, a non-zero `dotnet` exit status, or any top-level or transitive package carrying a non-empty `vulnerabilities` list.
      - Wire `"audit:deps": "npm audit --package-lock-only --omit=dev && npm audit --package-lock-only --audit-level=high && node scripts/check-dotnet-audit.mjs"` into `package.json`.
  - **Weekly scheduled audit workflow (`.github/workflows/dependency-audit.yml`) and policy (`docs/dependency-audit-policy.md`):**
      - Triggers: `schedule` (`cron: '0 6 * * 1'`, Mondays 06:00 UTC), `workflow_dispatch`, and `pull_request` filtered by `paths:` on `.github/workflows/dependency-audit.yml`, `package.json`, `package-lock.json`, `**/*.csproj`, `global.json`, `.config/dotnet-tools.json`, and `scripts/check-dotnet-audit.mjs`.
      - Security posture: `permissions: { contents: read }`, `persist-credentials: false`, `runs-on: ubuntu-latest`, `timeout-minutes: 10`, `concurrency: { group: dependency-audit-${{ github.ref }}, cancel-in-progress: false }`, `SCARF_ANALYTICS: "false"`, and 40-character SHA-pinned Actions.
      - Steps: checkout -> setup Node 24 -> setup .NET `9.0.x` -> `npm audit --package-lock-only --json > audit-evidence/npm-audit.json || true` -> `npm audit --package-lock-only --omit=dev` -> `npm audit --package-lock-only --audit-level=high` -> `dotnet restore AuthSeparation.sln` -> `node scripts/check-dotnet-audit.mjs --report audit-evidence/nuget-audit.json` -> upload `audit-evidence/` (`if: always()`, `retention-days: 7`, `if-no-files-found: error`) -> write `$GITHUB_STEP_SUMMARY`.
      - Note that `--package-lock-only` avoids running `npm ci` install scripts during the scheduled audit.
      - `docs/dependency-audit-policy.md` documents thresholds (any Low+ for prod npm and `.NET 9` NuGet; High+ for dev npm, with moderate dev advisories reported in the artefact), weekly cadence, fail-closed guarantees, and zero-waiver exception rules.
  - **Alternatives considered:** Running `npm audit` directly inside the required `Validate specifications` PR job. Rejected: external npm advisory publications would turn unrelated documentation PRs red unexpectedly on a closed repository; keeping `dependency-audit.yml` as a dedicated weekly + dependency-path PR workflow matches `XPS-01` Decision D6 and sibling repositories (`energy-supplier-portal-automation`, `credit-dashboard-sut`).

### 2. Theme 2 (`AS-C1` / `R-07`): Fail-closed script hardening and negative-control suite

  - **Refactor pattern (preserve exact CLI behaviour):** Each script in `scripts/` exports a pure or dependency-injectable function and guards its CLI entrypoint with `if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)` (normalising symlinks via `realpathSync` where needed), so existing `npm run lint:*` commands behave identically while unit tests invoke each script directly against disposable temp fixtures without touching tracked repo files.
  - **Targeted edge-case fixes:**
      - `scripts/validate-secrets.mjs`: use `execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)` so paths with spaces or non-ASCII characters are never C-quoted; fail closed on unreadable tracked files (`unreadable` finding -> non-zero exit) instead of `catch { continue; }`; extend `private-key` pattern to include `ENCRYPTED PRIVATE KEY`; remove dead `/^vendor\//` skip pattern.
      - `scripts/validate-gherkin.mjs`: fix stale line 5 comment to reflect `AS-10` (validated, not executed); replace raw `/^Feature:/` line scan with a DocString-aware counter accepting leading whitespace (`^\s*Feature:`) outside triple-quoted `"""` blocks so indented features pass and `Feature:` inside DocStrings does not false-positive; count scenarios recursively across both top-level `children` (`c.scenario`) and `Rule:` blocks (`c.rule?.children` -> `rc.scenario`).
      - `scripts/validate-kanban-content.mjs`: remove unused `existsSync` import; match `<script\b[^>]*\bid="payload-tickets"[^>]*>([\s\S]*?)<\/script>` regardless of attribute order; wrap `JSON.parse` in `try/catch` producing a structured `[content]` failure and exit `1`.
      - `scripts/validate-asyncapi.mjs`: export `validateAsyncApi(specPath)` failing closed on missing file, parse error, or zero channels/operations.
      - `scripts/check-generated.mjs`: export `findGeneratedDrift(modifiedPaths, untrackedPaths)` and align line 5 comment with `AS-10` ("reports drift; runs in `Build and test services`, not a merge-blocking check").
      - `scripts/generate-stub-impl.mjs`: replace hardcoded `(AUTH-020)` XML summary (line 79) with `(ADR-0005 bounded slice)` so AuthZ and User Info generated files no longer cite `AUTH-020`; guard signature extraction against unmatched `public abstract` declarations (count `public abstract` occurrences vs parsed single-line signatures so a wrapped signature fails loudly rather than silently dropping an operation); export `generateStubImplSource(inputPath, source)`.
  - **Negative-control suite (`scripts/__tests__/lint-scripts.test.mjs`):**
      - Zero external test dependencies (uses Node 24 built-in `node:test` and `node:assert/strict`).
      - Invoked via `"test:scripts": "node --test scripts/__tests__/*.test.mjs"` and appended as the seventh leg of `"verify"` in `package.json`.
      - Exercises both passing controls and mandatory failing negative controls across all seven scripts (see Verification section below).

### 3. Theme 3 (`R-01`, `R-05`, `R-09`): NSwag DTO fidelity, `DtoFidelityTests` expansion and route-precedence proof

  - **Optional value-type nullability (all three services):** Add `"generateOptionalPropertiesAsNullable": true` to `services/authn/nswag.json`, `services/authz/nswag.json` and `services/userinfo/nswag.json`. Regenerating via `npm run generate` converts all 16 optional value-type properties across AuthN (4), AuthZ (3) and User Info (9) to `Nullable<T>` (`Guid?`, `int?`, `bool?`, `DateTimeOffset?`) with `Required.Default` and `NullValueHandling.Ignore`.
  - **`PolicyDefinition.subjects` `oneOf` resolution (`specs/auth-separation_authz-api_v1.yaml`, Decision D2):**
      - **Recommended option `(a)`:** Refine `PolicyDefinition.subjects.items` in place (lines 494-504) and bump `info.version` from `1.0.0` to `1.1.0` (per `docs/project-contract.md` Norms 1 and 5: fix the specification and regenerate; backwards-compatible schema refinement bumps `info.version` in place without renaming the file):
        ```yaml
          items:
            type: object
            description: Target either a single user (`user_id`) or a role (`role_key`); provide exactly one.
            properties:
              user_id:
                $ref: '#/components/schemas/UserId'
              role_key:
                type: string
            anyOf:
              - required: [user_id]
                properties:
                  user_id:
                    $ref: '#/components/schemas/UserId'
              - required: [role_key]
                properties:
                  role_key:
                    type: string
            not:
              required: [user_id, role_key]
              properties:
                user_id:
                  $ref: '#/components/schemas/UserId'
                role_key:
                  type: string
        ```
      - **Why option `(a)` wins over alternatives:**
          - Empirically proven in scratch: NSwag `14.7.1` emits `List<Subjects>` and `public partial class Subjects` carrying both `public System.Guid? User_id { get; set; }` and `public string Role_key { get; set; }`, both `Required.Default` and `NullValueHandling.Ignore`.
          - Exact JSON Schema XOR equivalence to `oneOf` (an object with neither key fails `anyOf`; an object with both keys fails `not`; `{ user_id }` and `{ role_key }` each pass).
          - Redocly lint reports `0` errors and `12` warnings on AuthZ (`25` total across all three contracts - zero `no-required-schema-properties-undefined` warnings).
          - Preserves `17` named AuthZ schemas, keeping `ADR-0006`'s recorded table and existing schema-count guards untouched.
      - **Alternative `(b)`:** Extract a named `components.schemas.PolicySubject` using the same `properties` + `anyOf` + `not` construct (cleanly emits `List<PolicySubject>`, bumps AuthZ named schemas `17 -> 18`, requires updating `DtoFidelityTests` count `17 -> 18` and noting the addition in `ADR-0006`).
      - **Alternative `(c)`:** Keep `specs/auth-separation_authz-api_v1.yaml` frozen and add a hand-written custom `JsonConverter` or Liquid template override. Rejected as default because NSwag `14.7.1` discards the `role_key` branch in its schema AST before templates run, violating Norms 1 and 2 while leaving other OpenAPI generators broken on the same schema.
  - **Expanded `DtoFidelityTests` and `Contract.cs`:**
      - Extend `services/testing/AuthSeparation.Testing/Contract.cs` with helpers to inspect property requiredness (`RequiredProperties(schema)`), scalar type/format metadata (`PropertyDescriptors(schema)`), and nested inline object schemas (`InlineObjectSchemas(schema)` for properties and array `items` such as `Subjects`, `Keys`, `Violations`, `Notifications`, `Accessibility`).
      - Expand `DtoFidelityTests.cs` in AuthN, AuthZ and User Info to assert:
          1. Every nested inline object schema declared inside a named schema maps to a generated CLR type with exact matching JSON property names (specifically catching `PolicyDefinition.subjects` -> `Subjects` carrying both `user_id` and `role_key`).
          2. Every non-required value-type property (`uuid`, `integer`, `boolean`, `date-time`) in every named and nested schema generates as `Nullable<T>` (`Nullable.GetUnderlyingType(prop.PropertyType) is not null`).
          3. `Newtonsoft.Json` JSON round-trip proofs:
             - AuthZ: `PolicyDefinition` deserialises `{"key":"p1","effect":"allow","actions":["docs.read"],"subjects":[{"role_key":"admin"},{"user_id":"11111111-1111-1111-1111-111111111111"}]}` preserving both branches, omits null `user_id` on the role subject and omits null `role_key` on the user subject; `RoleAssignment` without `expires_at` and `Role` without `updated_at` omit those keys on serialisation.
             - AuthN: `IntrospectionResponse` deserialised from `{"active":false}` yields null `Sub`, `Exp`, `Iat`, `Mfa` and serialises back without emitting `"sub"`, `"exp"`, `"iat"`, or `"mfa"`.
             - User Info: `Profile` without `created_at`/`updated_at`, `ConsentGrant` without `withdrawn_at`, and `Preferences` with omitted `Notifications`/`Accessibility` booleans serialise without year-1 timestamps or fabricated `false` flags.
      - Correct AuthN `DtoFidelityTests.cs` line 10 docstring (`17/17` -> `18/18` object schemas: 21 named minus 3 scalar aliases).
  - **Hardened `GET /v1/users/me` routing proof (`R-05`) and test hygiene (`R-09`):**
      - In `services/userinfo/tests/AuthSeparation.UserInfo.Tests/StubServesContractTests.cs`, create a test-only `IActionFilter` registered via `_factory.WithWebHostBuilder(b => b.ConfigureTestServices(s => s.Configure<MvcOptions>(o => o.Filters.Add(probe))))` (zero changes to `Program.cs` or `Generated/`) that records the executed `ControllerActionDescriptor.ActionName`.
      - Assert `GET /v1/users/me` returns `501` AND executed action equals `nameof(Generated.UserInfoController.GetOwnProfile)`.
      - Add a contrast probe test asserting `GET /v1/users/not-a-guid` returns `501` AND executed action equals `nameof(Generated.UserInfoController.GetProfile)`, proving the action probe genuinely distinguishes the two overlapping routes.
      - Fix the contradictory XML docstrings in `Contract.cs` (lines 107-108) and AuthZ `StubServesContractTests.cs` (lines 18-19) to state accurately that `FillPathParameters` supplies a valid UUID for clean model binding even though NSwag omits `:guid` route constraints.
      - Add `using` declarations for `HttpClient`, `HttpRequestMessage`, `StringContent` and `HttpResponseMessage` across AuthN, AuthZ and User Info `StubServesContractTests.cs`.

### 4. Theme 5 (`R-02`, `R-08`, `R-09`): Supply-chain pinning and CI hardening

  - **Eliminate unlocked `npx --yes` (`R-02`):** Install `"portfolio-kanban-generator": "1.0.0"` in `devDependencies` (`npm install --save-dev --save-exact portfolio-kanban-generator@1.0.0`, Decision D3 option `(a)`), update `lint:kanban` and `kanban:sync` in `package.json` to call `portfolio-kanban-generator --project auth-separation --dialect auth-table [--check]` directly from local `node_modules/.bin/`, and verify `auth-separation_implementation-kanban_v1.html` stays byte-identical.
  - **Deduplicate `dotnet tool restore` (`R-08`):** Split `package.json` generation helpers so `generate` runs `dotnet tool restore` once (via `restore:tools`) before running NSwag + `generate-stub-impl.mjs` for AuthN, AuthZ and User Info, while keeping individual `generate:authn`, `generate:authz`, and `generate:userinfo` standalone-safe. Remove the duplicate `dotnet tool restore` step in `.github/workflows/ci.yml` (`npm run lint:generated` already invokes it once via `npm run generate`).
  - **CI and Pages workflow hardening (`.github/workflows/ci.yml`, `.github/workflows/pages.yml`):**
      - Pin every GitHub Action (`actions/checkout`, `actions/setup-node`, `actions/setup-dotnet`, `actions/upload-artifact`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`) to verified 40-character commit SHAs with version comments (re-verified via `gh api` at implementation time).
      - Add `timeout-minutes: 10` (`verify`), `timeout-minutes: 15` (`build`) and `timeout-minutes: 15` (`deploy`), plus `persist-credentials: false` on checkout steps.
      - Add `concurrency` to `ci.yml`: `group: ci-${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}`. Keep `pages.yml` `cancel-in-progress: false`.
      - Publish all three generated stubs (`authn-stub`, `authz-stub`, `userinfo-stub`) in `Build and test services` using `--no-build` and `if-no-files-found: error`.
      - Keep exact job name `Validate specifications` unchanged (pinned by GitHub ruleset `20891102`).
  - **Hygiene (`R-09`):** Remove unused `coverlet.collector` (`6.0.2`) from `services/{authn,authz,userinfo}/tests/*.Tests/*.Tests.csproj`; add `artefacts/`, `_site/` and `audit-evidence/` to `.gitignore`.

### 5. Theme 4 and Section D (`R-04`): Backlog and companion documentation reconciliation

  - **`docs/backlog.md` (v21 -> v22):**
      - Update the top closure banner and version line to record the bounded post-closure maintenance reopening `AS-11` (and closure of `AS-C1`), stating explicitly that the `ADR-0005` boundary (`5 Done / 0 Ready / 46 Parked`) is unchanged and the project returns to closed upon delivery.
      - Record `Risk #AS-11` under `### Resolved Risks` (summarising `R-01` to `R-05`, `R-07` / `AS-C1`, `R-08`, `R-09` and `XPS-01` D6).
      - Date-qualify historical `AS-10` `npm audit` claims (lines 36, 179), update `Based on:` (line 38), add `npm run lint:generated` to the gate list (line 65), correct deviation #3 (lines 110-115) to name `docs/kanban-content.json`, correct `Risk Summary` (line 343) and lines 14 / 68 to `9` resolved `AS-nn` items (`AS-01` to `AS-06`, `AS-09`, `AS-10`, `AS-11`, noting `AS-07` and `AS-08` were never assigned), correct Redocly warning rule categories (line 325), clarify line 440 (`lint:generated` is CI-reported per `AS-10`), fix AuthN object-schema count (`18`, line 438), remove stale `AUTH-002` and `AUTH-020` entries under `## Potential Next Steps -> ### HIGH Priority` (lines 627-650), move `AS-C1` out of unauthorised candidates (closed under `AS-11`), record `R-06` as an unauthorised future spec-hygiene candidate if Decision D4 selects `(a)`, and reconcile `Sprint Planning Summary` (lines 678-685).
      - Leave all 51 `AUTH-nnn` phase-table rows unchanged so `npm run lint:kanban` confirms zero unintended board changes.
  - **Companion docs:**
      - `docs/project-contract.md`: update `Ticket content` (line 101) to `docs/kanban-content.json` (and board as generated view), align `lint:generated` wording (lines 43-44) with `AS-10`, update `npm run verify` description (`seven legs`), add `generateOptionalPropertiesAsNullable: true` to the toolchain pins table, and link `docs/dependency-audit-policy.md`.
      - `auth-separation_README_v1.md`: update `Project tracking` (lines 189-190) to `docs/kanban-content.json`, align `lint:generated` wording (lines 154-156) with `AS-10`, add `npm run test:scripts` and `npm run audit:deps` / weekly `dependency-audit.yml` note (preserving PR #25's 2-line reciprocal link when rebased).
      - `services/authn/README.md` (line 63), `services/authz/README.md` (lines 43 and 76: `"all three services' configurations"` and `docs/kanban-content.json`), `services/userinfo/README.md` (line 69), and `infra/README.md` (line 60): align ticket-content ownership with `docs/kanban-content.json`.
      - `specs/README.md` (line 23): fix Redocly warning rule categories (`22 operation-4xx-response`, `2 info-license`, `1 info-license-strict`).
      - `docs/adr/0004-kanban-status-is-generated.md` (lines 88-90): update Amendment text from `npx` to exact `devDependencies` pin.
      - `docs/adr/0003-spec-linting-toolchain-substitution.md` (line 47) and `docs/adr/0006-implementation-stack-dotnet.md` (lines 29, 106): append concise dated errata notes correcting the warning rule names, AuthN `18` object-schema count, and `AS-11` NSwag `generateOptionalPropertiesAsNullable` + `PolicyDefinition.subjects` refinements without rewriting the original 2026-08-15 decision text.
  - **Risks and mitigations:**
      - *Risk 1 - Merge collision with draft PR #25 (`codex/lifecycle-p7-b4`):* Both touch `docs/implementation-plans/_index.md` and `auth-separation_README_v1.md`. *Mitigation:* Merge PR #25 first (Decision D1 option `(a)`) and rebase/branch `AS-11` from updated `main`.
      - *Risk 2 - CRLF/LF drift on Windows during `npm run lint:generated`:* NSwag writes CRLF on Windows while `.gitattributes` normalises `*.cs` to LF. *Mitigation:* Verify via `npm run lint:generated` (which uses `git diff`, respecting `.gitattributes`) locally and confirm Linux CI `Build and test services` passes cleanly.
      - *Risk 3 - Transitive dependency surprises during `npm audit fix`:* An upgrade could introduce a newer `semver` or alter `@asyncapi/parser` / Redocly diagnostics. *Mitigation:* Run non-forcing `npm audit fix`, inspect `package-lock.json` diff for `semver`, and run `npm run verify` plus `npm audit --package-lock-only` immediately after.

## Steps

1. **Owner approval, PR #25 coordination and plan commit (prerequisite).** Obtain explicit owner approval of `AS-11 v1` and answers to Decisions D1 to D5. Under Decision D1 option `(a)`, wait for draft PR #25 (`codex/lifecycle-p7-b4`) to merge to `main`, fetch `origin/main`, and cut branch `maint/as-11-tranche-2-remediation` from updated `origin/main`. Record the owner's verbatim decision, date, identity and merge authority in `Owner authorisation` below, update frontmatter (`status: approved`, `approved: "<UTC date>"`, `approved-by`, `merge-authority`) and append `AS-11` to `docs/implementation-plans/_index.md` (preserving `LIFECYCLE-P7-B4`). Commit the approved plan and `_index.md` first before any code, spec, workflow or lockfile edit.
2. **Capture must-fail controls against pre-fix code.** Before applying fixes, run the new negative-control assertions against the pre-fix repository state to record empirical failure proof:
   - AuthZ `Subjects` deserialising `{"role_key":"admin"}` fails on pre-fix generated `AuthZController.g.cs` (`Required.Always` on `user_id` and missing `Role_key`).
   - AuthN `IntrospectionResponse` serialising `{"active":false}` emits sentinel `sub`/`exp`/`iat`/`mfa` defaults on pre-fix generated `AuthNController.g.cs`.
   - `scripts/validate-secrets.mjs` silently skips an unreadable file and misses `BEGIN ENCRYPTED PRIVATE KEY`; `scripts/validate-gherkin.mjs` misses scenarios inside a `Rule:` block; `scripts/validate-kanban-content.mjs` throws an uncaught `SyntaxError` on malformed JSON.
   - `npm audit --package-lock-only` exits `1` (`3` high advisories).
3. **Commit 2 (isolated dependency and lockfile pin - `R-02`, `R-03`, `R-09`).** Install exact `"portfolio-kanban-generator": "1.0.0"` into `devDependencies` (`SCARF_ANALYTICS=false npm install --save-dev --save-exact portfolio-kanban-generator@1.0.0`), run non-forcing `SCARF_ANALYTICS=false npm audit fix`, update `package.json` scripts (`lint:kanban`, `kanban:sync`, deduplicated `restore:tools`/`generate`, `test:scripts`, `audit:deps`), remove unused `coverlet.collector` from the three test `.csproj` files, and update `.gitignore` (`artefacts/`, `_site/`, `audit-evidence/`). Verify `npm audit --package-lock-only --omit=dev` (`0`), `npm audit --package-lock-only` (`0`, zero `semver`), and `npm run lint:kanban` (zero board diff).
4. **Commit 3 (Theme 1 / D6 weekly audit automation).** Add `scripts/check-dotnet-audit.mjs`, `docs/dependency-audit-policy.md`, and `.github/workflows/dependency-audit.yml` with SHA-pinned Actions, `timeout-minutes: 10`, least-privilege `contents: read` and 7-day artefact upload. Verify `npm run audit:deps` exits `0` across npm and all 7 `.NET 9` projects.
5. **Commit 4 (Theme 2 / `AS-C1` / `R-07` script hardening and negative-control suite).** Harden `scripts/validate-secrets.mjs`, `scripts/validate-gherkin.mjs`, `scripts/validate-kanban-content.mjs`, `scripts/validate-asyncapi.mjs`, `scripts/check-generated.mjs` and `scripts/generate-stub-impl.mjs`; add `scripts/__tests__/lint-scripts.test.mjs`; verify `npm run test:scripts` and `npm run verify` pass cleanly (including offline after `npm ci`).
6. **Commit 5 (Theme 3 / `R-01`, `R-05`, `R-09` spec refinement, NSwag regeneration and C# test hardening).**
   - Update `specs/auth-separation_authz-api_v1.yaml` (`PolicyDefinition.subjects.items` XOR refinement + `info.version: 1.1.0` per Decision D2 option `(a)`).
   - Add `"generateOptionalPropertiesAsNullable": true` to `services/authn/nswag.json`, `services/authz/nswag.json` and `services/userinfo/nswag.json`.
   - Run `npm run generate` to regenerate all six files under `services/*/src/*/Generated/` (updating `AuthNController.g.cs`, `AuthZController.g.cs`, `UserInfoController.g.cs`, and neutralising `(AUTH-020)` summaries in all three `*ControllerImpl.g.cs` files).
   - Expand `services/testing/AuthSeparation.Testing/Contract.cs` and all three `DtoFidelityTests.cs` files (nested inline schemas, optional value-type nullability, Newtonsoft.Json round-trip tests); strengthen User Info `StubServesContractTests.cs` with the `IActionFilter` action-name probe (`GetOwnProfile` vs `GetProfile`); fix XML comments and add `using` disposal in all three `StubServesContractTests.cs` files.
   - Verify `dotnet test AuthSeparation.sln` and `npm run lint:generated` both pass cleanly.
7. **Commit 6 (Theme 5 / `R-08` CI and Pages workflow hardening).** Update `.github/workflows/ci.yml` and `.github/workflows/pages.yml` with verified 40-character SHA pins, `timeout-minutes`, `persist-credentials: false`, safe `concurrency` on `ci.yml`, deduplicated `dotnet tool restore`, and upload of all three stubs (`authn-stub`, `authz-stub`, `userinfo-stub`) while preserving exact job name `Validate specifications`.
8. **Commit 7 (Theme 4 / `R-04` documentation reconciliation, log and walkthrough).** Reconcile `docs/backlog.md` (v22), `docs/project-contract.md`, `auth-separation_README_v1.md`, `services/{authn,authz,userinfo}/README.md`, `infra/README.md`, `specs/README.md`, `docs/adr/0003-spec-linting-toolchain-substitution.md`, `docs/adr/0004-kanban-status-is-generated.md` and `docs/adr/0006-implementation-stack-dotnet.md`; add immutable implementation log (`docs/implementation-logs/YYYY-MM-DD_as-11-tranche-2-remediation.md`) and walkthrough (`docs/walkthroughs/YYYY-MM-DD_as-11-tranche-2-remediation.md`). Re-run `npm run verify`, `dotnet test AuthSeparation.sln`, `npm run lint:generated` and `npm run audit:deps`.
9. **Open draft PR and pause for owner merge decision.** Push `maint/as-11-tranche-2-remediation`, open the PR without merging, verify all hosted workflows (`CI` both lanes, `Dependency audit` on PR trigger; `Pages` skipped unless board HTML changed) pass green, and present complete empirical evidence for explicit owner merge authority.
10. **Post-merge close-out.** After owner merges and `main` CI passes green, append `Outcome` to this plan and update `docs/implementation-plans/_index.md` to `implemented`. In the portfolio root support repository (`test-automation-portfolio`), author paired handover `v8` (`session-notes/auth-separation_session-notes_v8_*.{md,html}`) and rebuild `session-notes/manifest.json` (`XPS-01` D2), and note the `portfolio-prompts/registry.yml` metadata sync follow-up (`AUTH-021`/`AUTH-022` already complete and `docs/kanban-content.json` content ownership).

## Verification

### Mandatory failing negative controls (each must fail on bad input / pre-fix state)

  - **Control 1 (`D6` / `check-dotnet-audit.mjs`):** Feed `evaluateDotnetAuditReport` (a) empty/malformed JSON, (b) valid JSON missing one of the 7 expected projects, and (c) valid JSON containing one vulnerable transitive NuGet package -> each must fail with a non-zero verdict naming the exact failure.
  - **Control 2 (`AS-C1` / `validate-secrets.mjs`):** Feed fixtures containing (a) a planted `BEGIN ENCRYPTED PRIVATE KEY` block, (b) a planted AWS key ID, (c) a committed `.env` file, (d) a filename with spaces containing a planted secret via `-z` path enumeration, and (e) an unreadable/missing tracked path -> every case must fail closed (never silently skipped).
  - **Control 3 (`AS-C1` / `validate-gherkin.mjs`):** Feed disposable feature folders with (a) malformed Gherkin syntax, (b) two `Feature:` blocks in one file, (c) a dropped scenario (count `20 != 21`), (d) zero `.feature` files, plus positive regression controls proving an indented `Feature:` and a `Rule:`-nested scenario are counted and a `Feature:` line inside a triple-quoted DocString does not false-positive -> every bad fixture must fail non-zero.
  - **Control 4 (`AS-C1` / `validate-kanban-content.mjs`):** Feed fixtures with (a) missing `payload-tickets` script tag, (b) malformed JSON inside `payload-tickets` (must emit clean diagnostic and exit non-zero, not uncaught crash), (c) an ADR declaring `**Amends tickets:** AUTH-020` where `AUTH-020` omits the ADR citation, and (d) a ticket citing non-existent `ADR-9999` -> every case must fail non-zero.
  - **Control 5 (`AS-C1` / `validate-asyncapi.mjs`, `check-generated.mjs`, `generate-stub-impl.mjs`):** Feed (a) malformed AsyncAPI YAML and missing file to `validate-asyncapi.mjs`, (b) a simulated drifted file path and an untracked file under `services/authn/src/AuthSeparation.AuthN/Generated/` to `check-generated.mjs`, and (c) a C# file lacking an abstract controller class, a class not ending in `Base`, zero abstract operations, and a multi-line wrapped abstract signature to `generate-stub-impl.mjs` -> every case must fail non-zero.
  - **Control 6 (`R-01` DTO fidelity):** Run the new AuthZ `Subjects` `role_key` deserialisation test and AuthN/AuthZ/UserInfo optional value-type nullability tests against the pre-fix generated `*.g.cs` files -> must fail before regenerating with `generateOptionalPropertiesAsNullable: true` and the `PolicyDefinition.subjects` fix, and pass afterwards.
  - **Control 7 (`R-05` User Info route precedence):** Run the `IActionFilter` routing probe against both `GET /v1/users/me` (must match `GetOwnProfile`) and `GET /v1/users/not-a-guid` (must match `GetProfile`) -> proves the probe catches a route-precedence regression rather than passing vacuously on HTTP `501`.
  - **Control 8 (`R-02` offline lockfile verification):** Run `npm run verify` with `npm_config_offline=true` (and no network / cleared `_npx` cache) after `npm ci` -> fails on pre-fix `npx --yes` and passes cleanly once `portfolio-kanban-generator@1.0.0` is pinned in `devDependencies` and `package-lock.json`.

### Local verification commands

```bash
SCARF_ANALYTICS=false npm ci
npm run verify
dotnet test AuthSeparation.sln
npm run lint:generated
npm run audit:deps
```

### Hosted CI verification on the PR

  - `CI` workflow: `Validate specifications` (required by ruleset `20891102`) green across all seven legs including `test:scripts`; `Build and test services` green with `npm run lint:generated`, `dotnet build --configuration Release`, `dotnet test --no-build` (all 101+ tests passing), and three uploaded stub artefacts (`authn-stub`, `authz-stub`, `userinfo-stub`).
  - `Dependency audit` workflow (`dependency-audit.yml` triggered by PR `paths:`): green, reporting `0` npm prod, `0` npm high/critical dev, and `0` NuGet vulnerabilities across all 7 projects, uploading `dependency-audit-evidence`.
  - `Pages` workflow: skipped on this PR because `auth-separation_implementation-kanban_v1.html` stays unchanged under Decision D3 option `(a)` (and remains deployable if manually dispatched).

## Delivery

  - **Target repository:** `GBrooks1970/auth-separation`.
  - **Branch and PR boundary:** Branch `maint/as-11-tranche-2-remediation` cut from `origin/main` after draft PR #25 (`codex/lifecycle-p7-b4`) merges (Decision D1 option `(a)`), opening one consolidated PR (Decision D5 option `(a)`) with isolated, reviewable commits (1: approved plan + `_index.md`, 2: lockfile/pin refresh, 3: `D6` weekly audit workflow + policy, 4: `AS-C1`/`R-07` script hardening + negative controls, 5: `R-01`/`R-05` spec/NSwag/test fixes, 6: `R-08` CI/Pages hardening, 7: `R-04` docs reconciliation + log + walkthrough). Never push directly to `main`.
  - **Merge authority:** Owner (`Gary Brooks`) retains explicit authority for every merge after reviewing green hosted CI. Zero autonomous merges.
  - **Cross-repository follow-up (separate PRs after `auth-separation` merges and `main` CI is green):**
      - `test-automation-portfolio` (root support repo): author paired handover `v8` (`session-notes/auth-separation_session-notes_v8_*.{md,html}`) and rebuild `session-notes/manifest.json` per `XPS-01` Decision D2.
      - `portfolio-prompts`: sync `registry.yml` row for `auth-separation` (replacing stale `"AUTH-021 and AUTH-022 follow"` and `"the Kanban owns ticket content"` wording with accurate delivered state) and regenerate `portfolio-prompts/README.md`.

## Rollback

  - Each workstream lands in an isolated commit on `maint/as-11-tranche-2-remediation`, merged via normal PR; the whole maintenance change can be reversed cleanly via `git revert -m 1 <merge-sha>` on a revert PR.
  - If an unexpected regression affects only the lockfile refresh (Commit 2) or the AuthZ schema/NSwag change (Commit 5), that single commit can be reverted independently and `npm run generate && npm run verify && dotnet test AuthSeparation.sln` re-run to verify recovery.
  - No database, cloud resource, external secret, or GitHub branch ruleset is modified by this plan, so rollback requires no external state restoration.

## Decisions put to the owner

Umbrella decisions D1, D2 and D6 were approved in `XPS-01 v1` (2026-12-14). Five local child-plan decisions require confirmation before `AS-11` implementation starts:

  - **D1. Coordination with open draft PR #25 (`codex/lifecycle-p7-b4`, `LIFECYCLE-P7-B4`):**
      - `(a)` (Recommended) Merge draft PR #25 to `main` first, then branch `maint/as-11-tranche-2-remediation` from updated `main`, appending `AS-11` to PR #25's `docs/implementation-plans/_index.md` and reusing PR #25's root `README.md` and `docs/templates/implementation-plan.template.md` with zero merge conflict.
      - `(b)` Cut `AS-11` directly from `main@040d60a` ahead of PR #25, introducing `docs/implementation-plans/_index.md` in `AS-11` and requiring PR #25 to rebase `_index.md` and `auth-separation_README_v1.md`.
  - **D2. Resolving `PolicyDefinition.subjects` `oneOf` collapse in AuthZ (`R-01`):**
      - `(a)` (Recommended) Refine `PolicyDefinition.subjects.items` inline in `specs/auth-separation_authz-api_v1.yaml` (bumping `info.version` `1.0.0 -> 1.1.0` per Norms 1 and 5) using `properties` (`user_id`, `role_key`) plus equivalent `anyOf` + `not` XOR constraints with subschema `properties` (empirically verified: emits `Subjects` with both `Guid? User_id` and `string Role_key`, `0` extra Redocly warnings, preserves `17` named AuthZ schemas).
      - `(b)` Extract a named `components.schemas.PolicySubject` using the same `properties` + `anyOf` + `not` XOR construct (bumps `info.version` `1.0.0 -> 1.1.0`; increases named AuthZ schemas `17 -> 18`, updating `DtoFidelityTests` and adding a note to `ADR-0006`).
      - `(c)` Keep `specs/auth-separation_authz-api_v1.yaml` frozen and add a hand-written NSwag `JsonConverter` or template workaround.
  - **D3. Exact `portfolio-kanban-generator` version pinned in `devDependencies` (`R-02`):**
      - `(a)` (Recommended) Pin exact `"portfolio-kanban-generator": "1.0.0"` in `devDependencies` and `package-lock.json` (zero runtime dependencies, keeps `auth-separation_implementation-kanban_v1.html` byte-identical, eliminates `npx --yes`).
      - `(b)` Pin exact `"portfolio-kanban-generator": "1.2.1"` (latest published patch) and accept any regenerated HTML template diff in this PR.
  - **D4. Treatment of `R-06` (normative specification-pack contradictions outside `R-01`) and pre-v14 ADR amendment headers:**
      - `(a)` (Recommended) Exclude `R-06` and historical `ADR-0001` to `ADR-0003` amendment headers from `AS-11`, recording `R-06` cleanly as a future spec-hygiene candidate in `docs/backlog.md` to keep `AS-11` narrowly bounded.
      - `(b)` Pull unambiguous `R-06` spec fixes (token-lifecycle Gherkin scenario, `UserCreated -> UserRegistered` diagram typo, `POST /roles -> POST /users/{userId}/roles`, AuthN `license: MIT`, missing `specs/` prefixes in compliance docs) into `AS-11`.
  - **D5. PR structure for approved plan versus implementation:**
      - `(a)` (Recommended) One consolidated PR (`maint/as-11-tranche-2-remediation`) with the approved plan and `_index.md` committed first as its own separate commit before implementation commits.
      - `(b)` Two PRs: merge the approved plan and `_index.md` PR first, then open and merge the implementation PR.

| Decision | Options | Recommended | Owner's answer |
|---|---|---|---|
| D1. Draft PR #25 sequencing | (a) Merge PR #25 first, then branch `AS-11` and append to `_index.md`; (b) Branch `AS-11` from `040d60a` ahead of PR #25 | (a) | (a) approved 2026-12-21; satisfied on `main@a421bea` (PR #25 and PR #26 `LIFECYCLE-P7-B4` already merged) |
| D2. AuthZ `PolicyDefinition.subjects` `oneOf` fix (`R-01`) | (a) Inline `properties` + `anyOf` + `not` XOR in AuthZ spec (`info.version` `1.1.0`, 17 named schemas); (b) Named `PolicySubject` schema (18 named schemas); (c) Frozen spec + hand-written converter/template | (a) | (a) approved 2026-12-21 |
| D3. `portfolio-kanban-generator` devDependency pin (`R-02`) | (a) Exact `1.0.0` (byte-identical board); (b) Exact `1.2.1` (latest patch) | (a) | (a) approved 2026-12-21 |
| D4. `R-06` spec-pack contradictions and pre-v14 ADR headers | (a) Record `R-06` as future candidate, keep `AS-11` focused; (b) Include unambiguous `R-06` fixes in `AS-11` | (a) | (a) approved 2026-12-21 |
| D5. PR structure (plan commit vs separate plan PR) | (a) One consolidated PR with separate plan commit first; (b) Two PRs | (a) | (a) approved 2026-12-21 |

## Owner authorisation

Explicit owner approval recorded on `2026-12-21` by **Gary Brooks** (project owner) for `AS-11` version `1` and all recommended local options `D1` to `D5` (`(a)` throughout; `D1` already satisfied because PR #25 and PR #26 `LIFECYCLE-P7-B4` are merged on `main@a421bea`). Merge authority remains strictly with the owner (`Gary Brooks`) after green hosted CI; no autonomous merge is permitted.

Verbatim owner decision:

> Plan approved:
> 1 - auth-separation-screenplay-poc
> 2 - bfx-ws-screenplay
> 3 - auth-separation
> 4 - saleor-graphql-automation
> 5 - orangehrm-pim-automation

## Outcome

### Local implementation and verification on 2026-12-21 (pending PR CI and owner merge)

Status remains `in-progress` (`delivered: in-progress`) pending hosted PR CI and explicit owner merge authority.

  - **Commits on `maint/as-11-tranche-2-remediation` (from `main@a421bea`):**
      - `d693fa3` -- Owner approval record for `AS-11 v1` and `_index.md` update (committed first before any code, spec, workflow, or lockfile edit).
      - `def1a72` -- Isolated dependency and lockfile pin (`"portfolio-kanban-generator": "1.0.0"` via local `generate-kanban`, non-forcing `npm audit fix` clearing all 3 high advisories with `0` `semver` entries, removal of unused `coverlet.collector`).
      - `7878b47` -- `XPS-01` D6 weekly audit automation (`scripts/check-dotnet-audit.mjs`, `npm run audit:deps`, `docs/dependency-audit-policy.md`, `.github/workflows/dependency-audit.yml`).
      - `a802362` -- `AS-C1` / `R-07` verdict-script hardening across all six scripts and 17-test zero-dependency suite `scripts/__tests__/lint-scripts.test.mjs` (`npm run test:scripts`, 7th leg of `npm run verify`).
      - `b844248` -- `R-01` / `R-05` / `R-09` NSwag `generateOptionalPropertiesAsNullable: true`, AuthZ `PolicyDefinition.subjects.items` XOR refinement (`info.version` `1.0.0 -> 1.1.0`), full 6-file stub regeneration, expanded `Contract.cs` and `DtoFidelityTests.cs`, User Info `IActionFilter` route-precedence proof (`GetOwnProfile` vs `GetProfile`), docstring fixes, and HTTP `using` disposal.
      - `87cb86f` -- `R-08` / `R-09` CI/Pages SHA pinning, timeouts, concurrency, deduplicated `dotnet tool restore`, publication of all three stubs (`authn-stub`, `authz-stub`, `userinfo-stub`), and `.gitignore` additions.
      - Documentation reconciliation (`docs/backlog.md` v22, companion docs, dated errata/amendments in `ADR-0003`/`0004`/`0006`), implementation log (`docs/implementation-logs/2026-12-21_as-11-tranche-2-remediation-and-hardening.md`), and walkthrough (`docs/walkthroughs/2026-12-21_as-11-tranche-2-remediation.md`).
  - **Local empirical checks (Windows, Node v24.18.0, npm 11.16.0, .NET 9.0.321, NSwag 14.7.1):**
      - `SCARF_ANALYTICS=false npm ci`: exit `0` (`172` packages).
      - `npm audit --package-lock-only --omit=dev`: `0` vulnerabilities; `npm audit --package-lock-only`: `0` vulnerabilities (`0` `semver`); `npm run audit:deps`: `0` npm prod, `0` npm high+ dev, `7` `.NET 9` projects clean.
      - `npm_config_offline=true npm run verify` (empty temporary cache): exit `0` across all 7 legs (`0` Redocly errors / `25` warnings, `4` AsyncAPI channels / `5` operations, `21` Gherkin scenarios / `7` files, `0` secrets across `106` tracked files, Kanban in sync `5 Done / 46 Parked` with byte-identical HTML, `1` declared ADR amendment consistent, `17/17` script tests passing).
      - `dotnet test AuthSeparation.sln`: `112/112` passed, `0` skipped (`40` AuthN, `42` AuthZ, `30` User Info; pre-fix Control 6 failed `8/112` as expected).
      - `npm run lint:generated`: exit `0` (`services/*/src/*/Generated/: in step with the specifications.`).
  - **Merge & exact-head `main` verification (2026-12-23):** Hosted PR CI (`50923471935` `Validate specifications` + `Build and test services`, `50923472219` `Dependency audit`) passed 3/3. Owner authorised merge of [PR #27](https://github.com/GBrooks1970/auth-separation/pull/27) into `main` at `61e7e6e` (`2026-12-23`). Exact-head post-merge `main` runs [`51292200235`](https://github.com/GBrooks1970/auth-separation/actions/runs/51292200235) (`CI`) and [`51292200387`](https://github.com/GBrooks1970/auth-separation/actions/runs/51292200387) (`Pages`) both passed, and live GitHub Pages (`https://gbrooks1970.github.io/auth-separation/`) returned HTTP `200` (`52,127` bytes — Kanban v1, `5 Done / 0 Ready / 46 Parked` preserved). Plan closed (`status: implemented`, `delivered: "2026-12-23"`).
