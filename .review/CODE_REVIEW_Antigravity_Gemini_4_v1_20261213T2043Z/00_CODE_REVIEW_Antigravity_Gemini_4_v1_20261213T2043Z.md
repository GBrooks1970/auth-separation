# Code Review: auth-separation

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z
**Version:** v1
**Scope:** Full codebase review (specifications, generated stubs, test suites, validation scripts, CI/Pages workflows, ADRs, and backlog alignment)
**Repository:** `auth-separation` (https://github.com/GBrooks1970/auth-separation)
**Commit reviewed:** `44ae85b` (`main`, working tree clean)
**Backlog state:** `docs/backlog.md` v21 - 5 Done / 0 Ready / 46 Parked; `AS-01`..`AS-06`, `AS-09`, `AS-10` resolved; unauthorised candidate `AS-C1` recorded

---

## Table of Contents

1. [Executive Summary](01_EXECUTIVE_SUMMARY.md) - Overall verdict, design and code quality highlights, pedagogical value, and delta since the prior CLAUDE Opus 5 v1 review.
2. [Risks and Issues](02_RISKS_AND_ISSUES.md) - Nine prioritised findings (`R-01` through `R-09`, HIGH to LOW) with exact file and line evidence, backlog contradictions, remediation strategies, and the dependency/security/licence pass.
3. [Project Reviews](03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md) - Deep single-project review of `auth-separation`: architecture, code quality, test approach, runtime lifecycle, data/auth assumptions, deferred coverage, and documentation alignment.
4. [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) - Cross-cutting analysis across specifications, generated stubs, tests, scripts, CI, Pages deployment, and documentation on all nine template axes.
5. [Recommendations](05_RECOMMENDATIONS.md) - Prioritised refactors, immediate next steps calibrated to a closed repository, and future project ideas.
6. [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) - Evaluation against the Test Pyramid, SOLID, KISS, YAGNI, REST + OpenAPI/AsyncAPI, ISTQB strategies, and pedagogical commentary.
7. [Migration Plans](07_MIGRATION_PLANS.md) - Assessment and actionable plans for Single Source of Truth, Docker Compose (N/A), and GitHub Actions workflows.

---

## Structure Summary

This is a **single-repository review** following the template's single-repository customisation: `03_PROJECT_REVIEWS/` contains only `PROJECT_001_auth-separation.md`, `04_CROSS_PROJECT_ANALYSIS.md` evaluates cross-cutting boundaries within the repository (specifications vs generated code vs tests vs scripts vs CI vs documentation), and inapplicable sections are marked `N/A` with a one-line justification.

`auth-separation` is a **Specification Driven Development (SDD) methodology exemplar** (`presentation_role: methodology`, closed 2026-08-17, briefly reopened 2026-08-18 for `AS-09` and `AS-10`, with Kanban generator migration in PR #22 and candidate `AS-C1` recorded in PR #23). Its central evidentiary claim is twofold: first, that the specification set preceded any code (first commit `7d4dbcd`); second, that under `ADR-0005` the three OpenAPI 3.1 contracts generate compiling, serving C# / .NET 9 ASP.NET Core 501 server stubs whose DTOs match `components.schemas` exactly, with the remaining 46 `AUTH-nnn` tickets explicitly parked.

---

## Key Findings

| # | Severity | Finding | Contradicts `docs/backlog.md`? |
|---|---|---|---|
| R-01 | **HIGH** | Generated AuthZ DTO silently drops the `oneOf` `role_key` branch (`Subjects` requires `user_id` always), and optional value-type fields across all three stubs emit non-nullable structs; `DtoFidelityTests` misses both | **Yes** - contradicts lines 448-450, 498-499 ("DTOs match their declared schemas exactly") |
| R-02 | **HIGH** | `npm run verify` (the sole required merge check) executes an unlocked, unaudited npm package via `npx --yes portfolio-kanban-generator@1.0.0`, bypassing `package-lock.json` integrity hashes and breaking offline verification | **Partially** - contradicts the offline/reproducible gate posture in `ADR-0004` and `package.json` |
| R-03 | **HIGH** | Three high-severity vulnerabilities in transitive dev dependencies (`brace-expansion`, `fast-uri`, `js-yaml` via `@asyncapi/parser@3.6.3`); `npm audit` exits 1 | **Yes** - directly contradicts lines 36 and 179 ("`npm audit` now reports 0 vulnerabilities") |
| R-04 | **MEDIUM** | Severe internal contradictions in `docs/backlog.md` v21 (stale `Potential Next Steps` listing `AUTH-002` and `AUTH-020` as Ready/unbuilt, stale `Risk Summary` count of 6, stale board timestamp, omitted gate) plus post-PR #22 / `AS-10` ownership and enforcement drift across companion docs | **Yes** - `docs/backlog.md` contradicts itself internally (lines 11-15 vs 343, 625-650, 680-684) |
| R-05 | **MEDIUM** | User Info route-precedence test (`The_literal_users_me_route_wins_over_the_templated_one`) only asserts HTTP 501 and does not prove `users/me` beat `users/{userId}`; `Contract.cs` and AuthZ test docstrings contradict tested GUID routing behaviour | **Yes** - contradicts lines 481-486 ("a test pins it") |
| R-06 | **MEDIUM** | Normative specification set contains cross-document contradictions (contradictory password-change Gherkin scenario, missing `UserDeleted` publish op and event signatures in AsyncAPI, architecture/compliance vs OpenAPI mismatches, MIT vs "Internal use only" licence conflict) | No - parked programme surface, but affects the reviewed spec deliverable |
| R-07 | **MEDIUM** | Five custom Node lint scripts have zero automated negative-control tests (`AS-C1`) and contain edge-case defects (silent unreadable-file skipping and unquoted `git ls-files` in `validate-secrets.mjs`, brittle regex parsing in `validate-gherkin.mjs`, unused import and partial ADR coverage in `validate-kanban-content.mjs`, hardcoded `(AUTH-020)` summary in `generate-stub-impl.mjs`) | Aligns with unauthorised candidate `AS-C1` (lines 660-674) |
| R-08 | **LOW** | CI workflow gaps: only `authn-stub` is uploaded as an artefact (omitting AuthZ and User Info), actions use mutable major tags, `dotnet tool restore` runs four times, NuGet packages float on `9.0.*` without lockfiles, and `Build and test services` remains an unrequired check (accepted by `AS-10`) | Partially - `Build and test services` is accepted by `AS-10`; artefact omission is undocumented |
| R-09 | **LOW** | Repository ergonomics and minor hygiene: no root `README.md` for GitHub landing rendering, undisposed HTTP objects in tests, unused `coverlet.collector`, missing `artefacts/` and `_site/` in `.gitignore`, and carried-over v1 LOW/INFO items | No |

Full evidence, impact analysis, and remediation strategies are in [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md).

---

## Validation Performed for This Review

All validation commands were run against commit `44ae85b` on 2026-12-13 (Windows 11, Node `v24.18.0`, npm `11.16.0`, .NET SDK `9.0.321` pinned via `global.json`). No implementation files were modified and `git status --short` remained empty after all local checks.

| Command | Result | Key Evidence |
|---|---|---|
| `npm run verify` | **PASS** (exit 0) | 6/6 legs passed: Redocly validated 3 OpenAPI 3.1 specs (0 errors, 25 warnings: 22 `operation-4xx-response`, 2 `info-license`, 1 `info-license-strict`); AsyncAPI 3.0.0 valid (4 channels, 5 operations, 0 warnings); Gherkin valid (21 scenarios across 7 files); secrets clean (89 tracked files, 8 rules); Kanban in sync (51 tickets, 5 Done / 46 Parked); Kanban content consistent (1 declared amendment across 6 ADRs). |
| `dotnet test AuthSeparation.sln` | **PASS** (exit 0) | **101 passed, 0 failed, 0 skipped** across 3 assemblies: AuthN 37 (5 s), AuthZ 38 (4 s), User Info 26 (3 s). |
| `npm audit` | **FAIL** (exit 1) | **3 high severity vulnerabilities** (`brace-expansion`, `fast-uri`, `js-yaml`, all dev-only transitive dependencies of `@asyncapi/parser@3.6.3`, all fixable via `npm audit fix`). |
| `npm audit --omit=dev` | **PASS** (exit 0) | 0 production vulnerabilities (no runtime npm dependencies). |
| `npm outdated` | **INFO** (exit 1) | `@asyncapi/parser` 3.6.3 -> 3.6.6, `@cucumber/gherkin` 42.0.1 -> 43.1.0, `@cucumber/messages` 34.2.1 -> 35.0.0, `@redocly/cli` 2.46.1 -> 2.91.0. |
| `dotnet list AuthSeparation.sln package --vulnerable --include-transitive` | **PASS** (exit 0) | 0 vulnerable NuGet packages across all 7 projects. |
| `dotnet list AuthSeparation.sln package --outdated` | **PASS** (exit 0) | `Microsoft.AspNetCore.Mvc.NewtonsoftJson` and `Microsoft.AspNetCore.Mvc.Testing` (`9.0.*`) resolved `9.0.23` (latest `11.0.1`); `coverlet.collector` 6.0.2 -> 10.1.1; `Microsoft.NET.Test.Sdk` 17.12.0 -> 18.13.0; `xunit` 2.9.2 -> 2.9.3; `xunit.runner.visualstudio` 2.8.2 -> 4.0.2; `YamlDotNet` 18.1.0 -> 18.1.1. |
| `npm run lint:generated` | **NOT RUN locally** | Deliberately skipped locally because `npm run generate` rewrites `services/*/src/*/Generated/*.g.cs` in place (NSwag emits Windows CRLF), which risks dirtying tracked files on Windows during a read-only review. Verified via live CI evidence instead: GitHub Actions run `49120070204` on `main` (`44ae85b`, 2026-12-13T14:13:41Z) ran `Build and test services` (including `npm run lint:generated`) and passed in 41 s. |
| `gh api repos/GBrooks1970/auth-separation/rulesets/20891102` | **VERIFIED** | Active ruleset `main: PR + passing CI`, `bypass_actors: []`, deletion/non-fast-forward blocked, PR required with `required_approving_review_count: 0`, `require_code_owner_review: false`, required check: `["Validate specifications"]` only. |

---

## Recorded Questions (Unattended Review)

Because this review ran unattended, owner decisions that would normally pause for input are recorded here and carried into the final report:

- **Q-01 (Scope of maintenance reopening):** `auth-separation` is marked closed (2026-08-17, reopened 2026-08-18 for `AS-09`/`AS-10`). Should the owner authorise a targeted maintenance item (`AS-11`) to address R-01 (DTO fidelity defects in AuthZ `Subjects` and optional structs), R-02 (pinning `portfolio-kanban-generator@1.0.0` in `devDependencies`/`package-lock.json`), R-03 (`npm audit fix` for 3 HIGH dev advisories), and R-04 (reconciling contradictory sections of `docs/backlog.md`)?
- **Q-02 (Fixing `PolicyDefinition.subjects` `oneOf`):** Should R-01 be resolved solely in generator configuration / custom NSwag templates (keeping `specs/auth-separation_authz-api_v1.yaml` frozen), or by refining the OpenAPI schema (bumping `info.version` per `docs/project-contract.md` norm 5) so standard code generators preserve both `user_id` and `role_key` branches?
- **Q-03 (`AS-C1` authorisation):** Should unauthorised candidate `AS-C1` (`docs/backlog.md` lines 660-674) be authorised alongside the edge-case fixes in R-07 (`validate-secrets.mjs`, `validate-gherkin.mjs`, `validate-kanban-content.mjs`), or stay parked while the repository is closed?
- **Q-04 (Root `README.md`):** Is the absence of a root `README.md` (using only `auth-separation_README_v1.md`) intentional to keep the root faithful to the original spec-pack filenames, or should a short root `README.md` pointer be added so GitHub renders an orientation page on visit?

---

## Navigation Guide

- **Hiring manager or portfolio reviewer:** Start with [01_EXECUTIVE_SUMMARY.md](01_EXECUTIVE_SUMMARY.md), then scan `R-01` through `R-04` in [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md) and the strengths/verdict in [03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md](03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md).
- **Engineer planning maintenance (`AS-11` / `AS-C1`):** Read [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md), [05_RECOMMENDATIONS.md](05_RECOMMENDATIONS.md), and [07_MIGRATION_PLANS.md](07_MIGRATION_PLANS.md), alongside `docs/project-contract.md`.
- **Software or test architect evaluating the SDD pattern:** Read [04_CROSS_PROJECT_ANALYSIS.md](04_CROSS_PROJECT_ANALYSIS.md) and [06_ARCHITECTURE_ASSESSMENT.md](06_ARCHITECTURE_ASSESSMENT.md).

---

[Next: Executive Summary ->](01_EXECUTIVE_SUMMARY.md)
