---
version: 1
created: 2026-12-21T23:16Z
project: auth-separation
type: walkthrough
language: en-GB
---

# Walkthrough: AS-11 Tranche 2 remediation, DTO fidelity, negative controls and audit hardening

## Scope and governance

- **Plan:** `docs/implementation-plans/2026-12-21_as-11-tranche-2-remediation-and-hardening.md` (`AS-11 v1`, approved `2026-12-21` by Gary Brooks, Decisions `D1` to `D5` option `(a)`; `status: in-progress`, `delivered: in-progress` until owner merge).
- **Branch:** `maint/as-11-tranche-2-remediation` cut from `main@a421bea` (after PR #25 and PR #26 `LIFECYCLE-P7-B4`).
- **Preserved boundaries:** `ADR-0005` untouched (`5 Done / 0 Ready / 46 Parked`, 36 endpoints returning `501`, Kanban HTML byte-identical, required CI check `Validate specifications` unchanged, zero autonomous merges).

## Commit sequence

1. `d693fa3` -- Record owner approval for `AS-11` Tranche 2 remediation plan and update `_index.md` (`version: 4`, preserving `LIFECYCLE-P7-B4`).
2. `def1a72` -- Isolated dependency and lockfile refresh: exact `"portfolio-kanban-generator": "1.0.0"` in `devDependencies` (local `generate-kanban` removing `npx --yes`), non-forcing `npm audit fix` clearing all 3 high advisories (`brace-expansion` `1.1.22`, `fast-uri` `3.1.9`, `js-yaml` `4.3.3`; `0` `semver`), and removal of unused `coverlet.collector` from the three test `.csproj` files.
3. `7878b47` -- `XPS-01` D6 weekly audit automation: `scripts/check-dotnet-audit.mjs`, `npm run audit:deps`, `docs/dependency-audit-policy.md`, and `.github/workflows/dependency-audit.yml` (Mondays 06:00 UTC + `workflow_dispatch` + PR `paths:`, SHA-pinned Actions, `contents: read`, 7-day artefacts).
4. `a802362` -- `AS-C1` / `R-07`: hardened all six scripts in `scripts/` and added zero-dependency 17-test negative-control suite `scripts/__tests__/lint-scripts.test.mjs` (`npm run test:scripts`, 7th leg of `npm run verify`).
5. `b844248` -- `R-01` / `R-05` / `R-09`: enabled `generateOptionalPropertiesAsNullable: true` in all three `nswag.json` files, refined `PolicyDefinition.subjects.items` in `specs/auth-separation_authz-api_v1.yaml` (`info.version` `1.0.0 -> 1.1.0`), regenerated all six generated C# files cleanly, expanded `Contract.cs` and `DtoFidelityTests.cs` (101 -> 112 tests), added test-only `IActionFilter` routing proof (`GetOwnProfile` vs `GetProfile`) in User Info, fixed XML comments, and added `using` disposal.
6. `87cb86f` -- `R-08` / `R-09`: deduplicated `dotnet tool restore`, SHA-pinned all Actions across `ci.yml` and `pages.yml` with timeouts, `persist-credentials: false`, and safe `ci.yml` `concurrency`, published all three stubs (`authn-stub`, `authz-stub`, `userinfo-stub`), and added `artefacts/`, `_site/`, `audit-evidence/` to `.gitignore`.
7. Documentation reconciliation (`docs/backlog.md` v22, `docs/project-contract.md`, `auth-separation_README_v1.md`, service/infra/specs READMEs, dated errata/amendments in `ADR-0003`/`0004`/`0006`), implementation log, this walkthrough, and plan `## Outcome`.

## Empirical negative-control and verification summary

- **Control 1 (`check-dotnet-audit.mjs`):** 5 Node unit tests covering empty/malformed JSON, missing expected project, vulnerable transitive NuGet package, non-zero `dotnet` exit, error-level restore problems, and clean 7-project pass.
- **Control 2 (`validate-secrets.mjs`):** 4 Node unit tests covering `ENCRYPTED PRIVATE KEY`, AWS key ID, `.env` vs `.env.example`, unreadable tracked file (fail-closed `unreadable`), and spaced filename via real `git ls-files -z`.
- **Control 3 (`validate-gherkin.mjs`):** 2 Node unit tests covering zero `.feature` files, malformed syntax, bundled `Feature:` blocks, count mismatch (`20 != 21`), plus positive regression for indented `Feature:`, `Rule:`-nested scenarios, and `Feature:` inside DocStrings.
- **Control 4 (`validate-kanban-content.mjs`):** 2 Node unit tests covering missing tag, malformed JSON (structured error, no uncaught crash), unlinked ADR amendment, non-existent `ADR-9999`, and reversed script attribute order.
- **Control 5 (`validate-asyncapi.mjs`, `check-generated.mjs`, `generate-stub-impl.mjs`):** 4 Node unit tests covering missing/malformed/empty AsyncAPI, drifted tracked and untracked `Generated/` paths, invalid/wrapped multi-line `public abstract` C# signatures, and CLI unknown-flag non-zero exit.
- **Control 6 (`R-01` DTO fidelity):** Running expanded `DtoFidelityTests` against pre-fix `*.g.cs` failed 8/112 tests (2 AuthN, 4 AuthZ, 2 User Info); regenerating with `generateOptionalPropertiesAsNullable: true` and the AuthZ `PolicyDefinition.subjects` XOR refinement turned all `112/112` tests green (`40` AuthN, `42` AuthZ, `30` User Info).
- **Control 7 (`R-05` User Info route precedence):** Test-only `ActionNameProbe` proved `GET /v1/users/me` matches `GetOwnProfile` while `GET /v1/users/not-a-guid` matches `GetProfile` (zero `Program.cs` edits).
- **Control 8 (`R-02` offline lockfile verification):** `npm_config_offline=true` with empty `npm_config_cache` failed with `ENOTCACHED` on pre-fix `npx --yes` and exited `0` across all 7 legs of `npm run verify` after pinning `portfolio-kanban-generator@1.0.0`.

## Next actions

- Push `maint/as-11-tranche-2-remediation` and open one unmerged PR targeting `main`.
- Watch hosted GitHub Actions (`CI` both lanes and `Dependency audit`) until green.
- Pause for explicit owner merge authority; after owner merge, update `AS-11` plan/index to `implemented` and author portfolio handover `v8` in the portfolio root repository.
