# Cross-Project Analysis

[<- Previous: Project Reviews](03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z

---

Single-repository customisation: the nine template axes below are analysed across internal boundaries within `auth-separation` (OpenAPI/AsyncAPI/Gherkin specifications vs generated C# stubs vs xUnit test suites vs Node lint scripts vs CI/Pages workflows vs documentation).

---

## 1. Tool-Agnostic Tests

- **Specification layer is tool-agnostic by design:** The three OpenAPI 3.1 contracts, one AsyncAPI 3.0 contract, and seven Gherkin feature files name no runtime, test framework, or code generator (with the minor exception of `protocol: kafka` in [auth-separation_events_v1.yaml](specs/auth-separation_events_v1.yaml) line 19, where AsyncAPI requires a protocol token).
- **Gherkin acceptance suite is tool-agnostic but unexecuted:** All 21 scenarios across `features/*.feature` can be bound by any Cucumber-family runner (`@cucumber/cucumber`, Reqnroll, Behave), though today `npm run lint:gherkin` only parses grammar and scenario count; `AUTH-070` is parked under `ADR-0005`.
- **Implemented C# suite is intentionally stack-bound:** The 101 xUnit tests depend directly on `WebApplicationFactory<Program>`, .NET reflection, and `Newtonsoft.Json` attributes to verify the generated ASP.NET Core stubs. While the test code is C#-specific, the design pattern (reading YAML at test time and guarding against vacuous passes) transfers cleanly to any language.
- **Validation scripts are portable Node ESM:** All five scripts in `scripts/` use standard Node 24 APIs (`node:fs`, `node:child_process`) and run identically on Windows and Linux CI (provided Git `safe.directory` and `.gitattributes` EOL rules are respected).

## 2. Code-Agnostic Tests

- **Contract parsing layer is code-agnostic:** [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) derives operations, base paths, parameter schemas, and schema property lists purely from OpenAPI YAML without encoding generated C# class names or route constants.
- **Route HTTP assertions are wire-level:** `StubServesContractTests` tests real HTTP methods, paths, and status codes (`501`, `404`, `405`) over `TestServer`, decoupled from internal controller method names - though that wire-level opacity is also why `The_literal_users_me_route_wins_over_the_templated_one` (`R-05`) fails to distinguish which action handled `GET /v1/users/me`.
- **DTO fidelity assertions are necessarily code-aware:** `DtoFidelityTests` uses CLR reflection and `Newtonsoft.Json.JsonPropertyAttribute` to inspect generated classes and verify scalar-alias inlining. Because reflection stops at top-level property names of named schemas, it misses inline `oneOf` collapse (`Subjects`) and optional struct nullability (`R-01`).

## 3. Single Source of Truth

- **Planning authority is cleanly split (`ADR-0004` amendment):** `docs/backlog.md` owns ticket status, phase headings, and dependency edges; `docs/kanban-content.json` owns ticket bodies; and [auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html) is a pure generated output drift-checked by `npm run lint:kanban`.
- **API contracts drive generated stubs and tests:** Both `npm run generate` and `AuthSeparation.Testing.Contract` consume `specs/*.yaml` directly, eliminating hand-copied route lists.
- **Residual single-source-of-truth gaps:**
  - `docs/backlog.md` duplicates summary counts and next steps in prose (`Risk Summary`, `Potential Next Steps`, `Sprint Planning Summary`) that have drifted sharply from its own phase tables (`R-04`).
  - Six README/contract docs still point to `auth-separation_implementation-kanban_v1.html` instead of `docs/kanban-content.json` as the owner of ticket content (`R-04`).
  - The three `services/*/nswag.json` files are maintained as parallel copies rather than derived from a shared configuration (`R-09`).
  - `portfolio-kanban-generator@1.0.0` lives in npm script strings via `npx --yes` rather than in `devDependencies`/`package-lock.json` (`R-02`).

## 4. API Contract Compliance

- **Static contract validity passes with documented style warnings:** `npm run lint:openapi` (`@redocly/cli` `recommended` ruleset) reports 0 errors and 25 warnings (22 `operation-4xx-response`, 2 `info-license`, 1 `info-license-strict`) across all three OpenAPI 3.1 documents; `npm run lint:asyncapi` reports valid AsyncAPI 3.0.0 (4 channels, 5 operations, 0 warnings).
- **Generated DTOs diverge from OpenAPI semantics in two real ways (`R-01`):** NSwag dropped the `role_key` branch of `PolicyDefinition.subjects` (`oneOf`) in [AuthZController.g.cs](services/authz/src/AuthSeparation.AuthZ/Generated/AuthZController.g.cs) (lines 622-638), and generated non-nullable C# structs for optional timestamps, GUIDs, integers, and booleans across all three stubs.
- **Cross-contract semantic gaps exist (`R-06`):** AsyncAPI omits `UserDeleted` from `operations:`, declares zero `action: receive` operations, and omits signature fields/headers despite mandating signed events; AuthZ OpenAPI omits `PUT`/`DELETE /policies/{policyKey}` referenced by SOC 2 `AZ-POL-01`; AuthN OpenAPI omits `token_type`/`auth_time` from `IntrospectionResponse` and declares `license: name: Internal use only` against an MIT repo.
- **Dynamic contract verification is parked:** No Schemathesis/Dredd fuzzing (`AUTH-071`) or AsyncAPI payload validator (`AUTH-072`) runs against live services; both are explicitly parked under `ADR-0005`.

## 5. Screenplay Parity

N/A - `auth-separation` is a Specification Driven Development contract and server-stub repository; it does not implement the Screenplay Pattern or any UI/journey automation suite (Screenplay demonstrations live in the separate `auth-separation-screenplay-poc` repository).

## 6. Batch File Design

N/A - The repository ships no `.bat`, `.cmd`, or `.ps1` batch scripts; all task orchestration uses cross-platform `package.json` scripts and `dotnet` CLI commands so workflows execute uniformly on Windows workstations and Ubuntu CI runners.

## 7. Documentation Alignment

Assessed against [docs/backlog.md](docs/backlog.md) (v21) as the canonical source of truth:

- **Aligned core framing:** The backlog closure banner, [docs/project-contract.md](docs/project-contract.md), [auth-separation_README_v1.md](auth-separation_README_v1.md), and the three service READMEs agree on the `ADR-0005` bounded slice (5 Done / 0 Ready / 46 Parked, 36 endpoints returning 501, not a working auth system) and on the unexecuted status of the 21 Gherkin scenarios (`AS-10`).
- **Backlog internal contradictions (`R-04`):** `docs/backlog.md` contradicts itself on `Potential Next Steps` (lines 625-650 list `AUTH-002` and `AUTH-020` as Ready/unbuilt), `Risk Summary` (line 343 reports 6 resolved instead of 8, while lines 14 and 68 say `AS-01..AS-10` without `AS-07`/`AS-08`), `npm audit` (lines 36 and 179 claim 0 vulnerabilities while live `npm audit` reports 3 HIGH; `R-03`), gate listing (line 65 omits `npm run lint:generated`), and Kanban timestamp (line 38 cites April 2026 instead of September 2026).
- **Post-PR #22 and post-`AS-10` doc drift (`R-04`):** Six files still claim `auth-separation_implementation-kanban_v1.html` owns ticket content instead of `docs/kanban-content.json`; four files still say `npm run lint:generated` is "enforced" rather than "reported by CI".
- **Technical inaccuracies across code/docs (`R-01`, `R-04`, `R-05`):** AuthN object schema count is stated as 17 instead of 18; Redocly warnings are described as `operation-4xx-response` and `description` rules rather than `operation-4xx-response` and `info-license*`; `Contract.cs` and AuthZ test XML docs contradict the GUID-routing test; and `docs/kanban-content.json` references non-existent `spec-formats_*_v1.md` files.

## 8. Logging Alignment

- **Application runtime logging is minimal by design:** All three services carry identical default [appsettings.json](services/authn/src/AuthSeparation.AuthN/appsettings.json) configurations (`Default: Information`, `Microsoft.AspNetCore: Warning`) and emit no custom business logs because no business logic exists under `ADR-0005`.
- **Validation CLI output follows a clean, uniform house style:** Every Node script prints `[error]`/`[secret]`/`[content]`/`[drift]` diagnostic lines followed by a single-line summary verdict naming the scope and counts (for example `committed files: no secrets - 89 tracked file(s) scanned against 8 rule(s).`), plus actionable remediation hints on failure.
- **Silent error suppression weakens observability in one script (`R-07`):** [scripts/validate-secrets.mjs](scripts/validate-secrets.mjs) (lines 80-82) swallows file-read failures silently instead of logging a warning or failing the scan.
- **Compliance logging requirements remain parked:** Structured JSON logging, OpenTelemetry tracing, and PII-redacted logging (`AUTH-005`, GDPR section 8, PCI Requirement 10) are out of scope under `ADR-0005`.

## 9. Test Coverage Metrics

| Verification Layer | Quantity | Verified on `44ae85b` | Scope / Caveat |
|---|---:|---|---|
| Contract-derived HTTP route tests (501 per op) | 36 | Yes (`dotnet test`, pass) | 12 AuthN + 14 AuthZ + 10 User Info; stateless 501 only |
| Per-schema DTO reflection tests | 47 | Yes (`dotnet test`, pass) | 21 AuthN + 17 AuthZ + 9 User Info; top-level names only (`R-01`) |
| Structural guard & negative route tests | 18 | Yes (`dotnet test`, pass) | Counts, brace-free paths, 404/405, wrong GUID, overlap (`R-05`) |
| **Total executable xUnit tests** | **101** | **101 passed, 0 failed** | AuthN 37, AuthZ 38, User Info 26 |
| JavaScript lint-script unit / negative tests | 0 | **None (`AS-C1` / `R-07`)** | Five scripts in `scripts/` have no automated negative controls |
| Gherkin acceptance scenarios | 21 | Parsed & counted only | 7 files, 0 step definitions, 0 executed (`AUTH-070` parked) |
| Machine-validated spec contracts | 4 | Yes (`npm run verify`) | 3 OpenAPI 3.1 (0 errors, 25 warnings) + 1 AsyncAPI 3.0.0 |
| Tracked files scanned for secrets | 89 | Yes (`npm run verify`) | 8 shape-based rules, 0 findings (`R-07` edge cases noted) |
| Kanban status & content drift checks | 2 | Yes (`npm run verify`) | 51 tickets (5 Done / 46 Parked); 1 declared ADR amendment |

- **High coverage of stub routing, incomplete coverage of DTO semantics:** Every declared HTTP route is exercised via `TestServer`, but DTO fidelity tests miss nested `oneOf` collapse and optional value-type nullability (`R-01`), and User Info's overlap test does not assert the matched action (`R-05`).
- **Zero automated test coverage of custom JS tooling:** The five verification/generation scripts in `scripts/` rely solely on manual historical negative-testing recorded in commit messages and ADRs rather than repeatable automated tests (`R-07`, `AS-C1`).
- **Zero behavioural / non-functional coverage by decision:** Acceptance testing (`AUTH-070`), Schemathesis contract fuzzing (`AUTH-071`), AsyncAPI event verification (`AUTH-072`), load testing (`AUTH-073`/`074`), and penetration testing (`AUTH-075`) are explicitly parked under `ADR-0005`.

---

[<- Previous: Project Reviews](03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)
