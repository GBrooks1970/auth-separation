# Migration Strategy and Plans

[<- Previous: Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z

---

Each of the template's three standard migration plans is evaluated below against the closed, bounded-slice posture (`ADR-0005`).

---

## 1. Single Source of Truth for Features

**Status: largely achieved for specifications and planning artefacts, with four targeted consolidation steps remaining.**

- **Preserve the separation between `specs/` and `features/`:** Keep the four YAML contracts in `specs/` as the per-service API/event truth and the seven Gherkin files in `features/` as the cross-service behavioural truth; do not merge cross-service user journeys into single-service OpenAPI documents.
- **Reconcile prose summaries to `docs/backlog.md` phase tables (`R-04`):** Remove stale duplicated next-step prose (`Potential Next Steps` lines 625-650), fix `Risk Summary` (8 resolved `AS-nn` items) and `Sprint Planning Summary`, and align the six README/contract files that still name the generated HTML board instead of `docs/kanban-content.json` as ticket-content owner.
- **Close the ADR-amendment coverage gap (`R-07`):** Add `**Amends tickets:**` headers to `ADR-0001`, `ADR-0002`, and `ADR-0003` (or document explicitly why pre-v14 ADRs are exempt) and cite those ADRs in `AUTH-001` and `AUTH-006` within `docs/kanban-content.json` so `npm run lint:kanban-content` guards historical amendments alongside `ADR-0006`.
- **Add spec-to-Gherkin cross-reference linting if the programme reopens (`R-06`):** Extend `scripts/validate-gherkin.mjs` (or a sibling script) to verify that endpoint paths and event names referenced in `features/*.feature` and `auth-separation_architecture_v1.md` exist verbatim in `specs/*.yaml`, catching drift like `UserCreated` vs `UserRegistered` and missing `UserDeleted` operations.
- **Eliminate duplicated `nswag.json` settings if a fourth service or `R-01` fix lands:** When updating `services/*/nswag.json` for nullable optional structs (`R-01`), ensure all three configs change together (or generate them from a single template keyed by service metadata) and add a shared check in `AuthSeparation.Testing` so config drift cannot reappear silently.
- **Add a lightweight root `README.md` (`R-09`):** Create a short pointer `README.md` at repository root that links to `auth-separation_README_v1.md`, `auth-separation_architecture_v1.md`, `docs/project-contract.md`, and the live Kanban board without duplicating status numbers that can rot.

## 2. Docker Compose for Local Development

N/A - Under `ADR-0005` the repository has zero runtime infrastructure (no databases, KMS, message bus, or external containers) and runs all gates natively on Node 24 and .NET 9; adding Docker Compose now would contradict YAGNI.

- **Revisit trigger (if `ADR-0005` is ever superseded):** Introduce `docker-compose.yml` only when Phase 0/1 infrastructure tickets (`AUTH-004` message bus and `AUTH-010`/`AUTH-012`/`AUTH-015` isolated databases) are unparked, implementing the three-service physical/container isolation model specified in [auth-separation_deployment-topology_v1.md](auth-separation_deployment-topology_v1.md) (never sharing a single database container across AuthN, AuthZ, and User Info).

## 3. GitHub Actions / Workflow

**Status: two clean workflows (`ci.yml`, `pages.yml`) verified green on `44ae85b`; six concrete hardening improvements identified.**

- **Current workflow topology:**
  - [.github/workflows/ci.yml](.github/workflows/ci.yml) runs two jobs on `push` (`main`), `pull_request`, and `workflow_dispatch`: `Validate specifications` (Node 24, `npm ci`, `npm run verify` - **required** by ruleset `20891102`) and `Build and test services` (Node 24 + .NET `9.0.x`, `dotnet tool restore`, `npm run lint:generated`, `dotnet build`, `dotnet test`, `dotnet publish` `authn-stub` - **not required**, accepted in `AS-10`). Latest `main` run `49120070204` passed both jobs (13 s and 41 s).
  - [.github/workflows/pages.yml](.github/workflows/pages.yml) deploys the single self-contained [auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html) as `_site/index.html` with a non-empty payload `grep` guard and `cancel-in-progress: false` concurrency.
- **Eliminate runtime `npx --yes` in the required verify lane (`R-02`):** Pin `portfolio-kanban-generator@1.0.0` in `devDependencies` / `package-lock.json` so `npm ci` installs everything needed by `npm run verify` with lockfile SRI verification and zero unpinned network fetches during the verification step.
- **Add dependency vulnerability visibility (`R-03`):** Add a non-blocking (or scheduled weekly/monthly) `npm audit` and `dotnet list AuthSeparation.sln package --vulnerable --include-transitive` check so transitive advisories like the current 3 HIGH findings via `@asyncapi/parser` do not accumulate unnoticed while the repository is resting.
- **Pin GitHub Actions to full commit SHAs (`R-08`):** Replace mutable major tags (`actions/checkout@v5`, `actions/setup-node@v5`, `actions/setup-dotnet@v5`, `actions/upload-artifact@v6`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`) with commit SHAs annotated with version comments.
- **Publish all three generated stubs and deduplicate tool restores (`R-08`):** Publish `authz-stub` and `userinfo-stub` alongside `authn-stub` (or comment explicitly why only `authn-stub` is uploaded), and avoid running `dotnet tool restore` four separate times per `Build and test services` run.
- **Keep local and CI reproducibility aligned (`R-07`, `R-08`):** Wire the planned `AS-C1` Node negative-control tests into `npm run verify` (or a dedicated `npm test` step in `Validate specifications`) once authorised, and evaluate NuGet lockfiles (`packages.lock.json`) or exact `9.0.x` pins to eliminate silent NuGet patch drift across CI runs.
- **Re-evaluate promoting `Build and test services` only on reopening:** While closed, leaving `Build and test services` unrequired is an owner-accepted trade-off (`AS-10`); if `ADR-0005` is ever superseded to build real service logic, promote `Build and test services` into ruleset `20891102` immediately so failing tests and stub drift physically block merges.

---

[<- Previous: Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md)
