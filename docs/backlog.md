<!--
  AUDIENCE: Engineers, AI agents, and project leads maintaining work-in-progress tracking.
  PURPOSE:  Single source of truth for outstanding work, risks, and delivery planning
            for the auth-separation project.
  LOCATION: docs/backlog.md
  TEMPLATE: ../../templates/backlog.template.md (portfolio root)
-->

# auth-separation — Backlog

> ## 🏁 Project closed — 2026-08-17, briefly reopened for maintenance (`AS-09`, `AS-10`, `AS-11`, `AS-12`)
>
> Every item is **done or explicitly Parked** under [`adr/0005-bounded-implementation-slice.md`](adr/0005-bounded-implementation-slice.md).
> `AS-01`..`AS-06` and `AS-09`..`AS-12` (10 items, excluding unassigned `AS-07` and `AS-08`) are closed; the
> `AUTH-nnn` programme is complete to the boundary that ADR set for it — **5 Done / 0 Ready / 46 Parked**.
> No ticket is startable, by design.
>
> The closure is narrated in **`session-notes/auth-separation_session-notes_v7_20260817T1817Z.md`**
> (handover **v7 — FINAL**) at the portfolio root (with paired post-maintenance handover **v8** following
> `AS-11`). The gates and the norms that must hold are pinned in [`project-contract.md`](project-contract.md),
> which is the file to read before changing anything here.
>
> **Reopened for bounded maintenance, recorded rather than done quietly.** On 2026-08-18, `AS-09` published the
> implementation Kanban to GitHub Pages and gave it a Parked column, and `AS-10` closed the actionable findings
> of the v1 code review. On 2026-12-21, `AS-11` (under portfolio umbrella `XPS-01` and owner-approved plan
> [`docs/implementation-plans/2026-12-21_as-11-tranche-2-remediation-and-hardening.md`](implementation-plans/2026-12-21_as-11-tranche-2-remediation-and-hardening.md))
> closed `AS-C1` and remediated the actionable findings of the `Antigravity_Gemini_4_v1` review (`R-01`..`R-05`,
> `R-07`..`R-09`) plus weekly dependency-audit automation (`D6`). None of these reopen the `AUTH-nnn`
> programme: all 36 endpoints still return 501, the `AUTH-nnn` boundary stays at **5 Done / 0 Ready / 46
> Parked**, and the repository returns to its closed state upon delivery.
>
> **One thing a successor must not misread.** `AUTH-020` criterion 4 - generated files are never hand-edited -
> is enforced by convention and *reported* by CI, not enforced at the merge boundary. `AS-10` records the
> owner's decision to correct the documentation rather than promote the check.
>
> **No successor session is expected.** Reopening the *programme* still requires an explicit decision
> superseding `ADR-0005`; a dependency resolving is not such a decision, and since `ADR-0007` no
> status is derived from dependencies at all.

**Version:** 26 · **The backlog moved to the shared `risk-block` board format on 26 December 2026** ([`ADR-0007`](adr/0007-shared-kanban-format.md), portfolio [P-13 stage 5 plan](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/docs/implementation-plans/2026-12-26_p-13-stage-5-boards.md)). No ticket changed status: the programme is still **5 Done / 0 Ready / 46 Parked**. The board also shows the ten resolved `AS-nn` items, so it has 61 cards. Version 25 — **AS-12 delivered on 23 December 2026.** `YamlDotNet` `18.1.0 -> 18.1.2` clears GHSA-r5w3-c3gf-w53h and the failing dependency audit ([plan](implementation-plans/2026-12-23_as-12-yamldotnet-advisory.md)). [#30](https://github.com/GBrooks1970/auth-separation/pull/30) merged at `aff8ae0`. [Main CI and the manual audit passed](implementation-plans/2026-12-23_as-12-yamldotnet-advisory.md#outcome). The programme is unchanged at **5 Done / 0 Ready / 46 Parked**. Version 23 — **`AS-11` merged & verified on `main` (2026-12-23):** [PR #27](https://github.com/GBrooks1970/auth-separation/pull/27) merged at `61e7e6e`; exact-head `main` [CI run `51292200235`](https://github.com/GBrooks1970/auth-separation/actions/runs/51292200235) and [Pages run `51292200387`](https://github.com/GBrooks1970/auth-separation/actions/runs/51292200387) passed, live Kanban returned HTTP `200` (`52,127` B), and the repository returned to its closed state (**5 Done / 0 Ready / 46 Parked** unchanged per `ADR-0005`). Version 22 — **`AS-11` (bounded post-closure maintenance reopening, 2026-12-21; closes `AS-C1`):** remediated all actionable findings from `Antigravity_Gemini_4_v1` (`R-01`..`R-05`, `R-07`..`R-09`) and added portfolio weekly dependency-audit automation (`XPS-01` D6). Cleared all three high dev-only npm advisories (`npm audit` 3 high -> 0, 0 `semver`), pinned exact `"portfolio-kanban-generator": "1.0.0"` in `devDependencies` (removing runtime `npx --yes` so `npm run verify` runs offline), added fail-closed `scripts/check-dotnet-audit.mjs`, `npm run audit:deps`, `docs/dependency-audit-policy.md`, and `.github/workflows/dependency-audit.yml`; hardened all six scripts in `scripts/` and added the 17-test zero-dependency negative-control suite (`npm run test:scripts`, 7th leg of `npm run verify`, closing `AS-C1`); enabled `generateOptionalPropertiesAsNullable: true` in all three `nswag.json` files and refined `PolicyDefinition.subjects.items` in `specs/auth-separation_authz-api_v1.yaml` (`info.version` `1.0.0 -> 1.1.0`), regenerating all three stubs and expanding `.NET` contract/DTO tests from 101 to 112 (including an `IActionFilter` routing proof for `GET /v1/users/me` -> `GetOwnProfile` vs `/v1/users/not-a-guid` -> `GetProfile`); hardened `.github/workflows/ci.yml` and `pages.yml` with 40-character SHA pins, timeouts, concurrency, deduplicated `dotnet tool restore`, and upload of all three stubs (`authn-stub`, `authz-stub`, `userinfo-stub`); reconciled all internal backlog and companion-doc contradictions. The `ADR-0005` boundary is unchanged (**5 Done / 0 Ready / 46 Parked**; Kanban HTML byte-identical), and the repository returns to closed upon delivery. Version 21 — **one unauthorised candidate, AS-C1, recorded under Potential Next Steps from the portfolio verdict-script survey (P-15) on 2026-12-13; the project stays closed and nothing else changed.** Version 20 — **the implementation Kanban migrated to the shared `portfolio-kanban-generator`** (`ADR-0004` amended). The board is now built by the pinned public npm package (originally via `npx portfolio-kanban-generator@1.0.0`; pinned as an exact `devDependency` in `AS-11`) rather than the retired in-repo `scripts/sync-kanban-status.mjs`; ticket **content** moved out of the board payload into **`docs/kanban-content.json`** (headers — including `phase`, now derived from the `Phase N` section headings, and blocked-by — are read from this file); the board is now a single self-contained file, so the ~2.9 MB vendored React/Babel runtime and `vendor/` are removed and the `AS-02` offline guarantee holds with zero dependencies. `npm run lint:kanban` is the generator's `--check` drift-gate; `npm run lint:kanban-content` is unchanged. Every card, column and summary count is identical to v19 — **5 Done / 46 Parked**, same phase/priority/type distribution — a mechanism change; no contract, stub, test, ADR posture or ticket scope changed. v19 — **`AS-10`: the v1 code review's actionable findings are closed.** The project's first formal review is in [`.review/`](../.review/CODE_REVIEW_CLAUDE_Opus_5_v1_20260818T1017Z/00_CODE_REVIEW_CLAUDE_Opus_5_v1_20260818T1017Z.md). Its **HIGH** finding was that the drift gate does not block merges while three service READMEs claimed it did; the owner chose to **correct the documentation rather than promote the check**, so the mechanical gap stays open by decision and is recorded as such. Also: the 21 Gherkin scenarios are now described as validated-but-not-executed, and the gherkin toolchain is bumped two majors — **at the time of `AS-10` (2026-08-18), `npm audit` moved from 3 moderate to 0**. Documentation and a dev-only dependency bump; no contract, stub, test assertion, ADR or ticket scope changed. v18 — **`AS-09`: the implementation Kanban is published** at https://gbrooks1970.github.io/auth-separation/, and the board gained a **`Parked` column** so that 46 out-of-scope tickets no longer render inside Backlog and read as an unfinished project. Runtime files only; the `AS-02` offline guarantee is intact in the published copy (51 cards, zero console errors, zero external requests). Raised and resolved **after** closure and recorded as a reopening rather than done quietly — portfolio presentation, not programme work: no contract, stub, test or ticket scope changed. v17 — **`AUTH-022` is Done and the bounded slice is COMPLETE.** All three server stubs are generated, built, tested and served: **36 operations across three services, every one returning 501**, from three OpenAPI contracts that named no language, framework or generator. `ADR-0005`'s posture is **fulfilled** — the specifications are demonstrably complete and coherent enough to generate a compiling service skeleton, which is the one piece of evidence a contracts-only repository cannot show. **101 tests across three suites** (expanded to 112 in `AS-11`). The remaining **46 tickets stay Parked**; unparking needs an explicit decision superseding `ADR-0005`, and a dependency resolving is not one. Programme now reads **5 Done / 0 Ready / 46 Parked** — **no ticket is startable, by design, and the project is at a natural resting point.** v16 — **`AUTH-021` is Done: the AuthZ server stub is generated, built, tested and served.** Fourteen operations, all returning 501. The generator configuration, the implementation generator and the CI lane were reused unchanged from `AUTH-020`. Two contract shapes AuthN did not have were resolved in generator **configuration**, never in generated output: optional query parameters ordered before required ones (`CS1737`, fixed by `generateOptionalParameters`), and templated paths whose parameters are declared at path-item level. The contract reader moved to a shared `services/testing` project rather than being copied a second time. **75 tests across two suites.** Programme now reads **4 Done / 1 Ready / 46 Parked** — only `AUTH-022` remains before the slice closes. v15 — **`AUTH-020` is Done: the AuthN server stub is generated, built, tested and served.** The first code in the repository, and it is generated — twelve operations routed, every one returning 501, with `npm run generate` as the single regeneration command. `AUTH-001`'s inherited criterion 2 is discharged with it: a second CI lane (`Build and test services`) runs `dotnet test` and publishes a build artefact. Criterion 4 (no hand-edits to generated files) is now checked in CI — CI regenerates and reports any difference (CI-reported, not merge-blocking per `AS-10`). The tests read the contract rather than a copied list, so a specification change that is not regenerated fails the suite, and the spike's DTO-fidelity measurement is permanent. Programme now reads **3 Done / 2 Ready / 46 Parked**. v14 — **the Kanban's ticket content is now gated too.** `npm run lint:kanban-content` is a sixth `verify` leg: a decision that changes a ticket's criteria declares `**Amends tickets:**` in its ADR, and every ticket it names must cite that ADR; every ADR a ticket cites must exist. Closes the gap that let `AUTH-020` sit with four acceptance criteria while this file said five. v13 — **`AUTH-020`'s DTO-fidelity spike PASSED**, so `ADR-0006` is confirmed and no longer provisional: NSwag 14.7.1 parses the 3.1 contracts, generates 18/18 object schemas (21 named minus 3 scalar aliases; recorded as 17/17 in the original spike table and corrected in `AS-11`) with zero property mismatches and 12/12 operations, compiles clean, and serves all 12 endpoints as 501. `AUTH-020` itself is **not started** — no service code exists yet. Four operational findings are recorded in `ADR-0006`. v12 — **implementation stack chosen: C# / .NET 9 + ASP.NET Core** (`ADR-0006`), then provisional until the spike proved it. Chosen because `dotnet build`/`dotnet test` discharge `AUTH-001`'s inherited criterion 2 unambiguously and ASP.NET Core stubs return 501 by default; the OpenAPI 3.1 concern proved illusory (the specs use no 3.1-only constructs) and no JDK is installed. v11 — **implementation posture decided: a bounded slice** (`ADR-0005`). The project implements the three generated server stubs (`AUTH-020`..`AUTH-022`) to prove the specifications produce working code, and **parks the remaining 46 tickets** — including `AUTH-002`, `AUTH-005` and `AUTH-084`. Parked tickets no longer derive to Ready however their dependencies resolve, so the board stops advertising work the project has decided not to do. Programme now reads **2 Done / 3 Ready / 46 Parked**. v10 — **Kanban status is now generated** (`ADR-0004`): `npm run kanban:sync` recomputes every card's column from this file plus the dependency graph, and `npm run lint:kanban` guards it as the fifth `verify` leg. No item changed status; the closure procedure in Maintenance Notes did. v9 — **`AUTH-006` is Done** (`ADR-0003`): closed against the existing `npm run verify` toolchain rather than the specific tools its April criteria named. Four of five criteria met — one, a build-failing house-style ruleset, **deliberately declined** because it contradicts the standing decision that specifications are not reshaped to satisfy a linter. Unblocks `AUTH-020`, `AUTH-021`, `AUTH-022`. v8 — **`AUTH-001` is Done** (PR [#6](https://github.com/GBrooks1970/auth-separation/pull/6), merged `8322ea9`): monorepo layout with the contracts moved into `specs/`, `.github/CODEOWNERS`, a live branch ruleset on `main`, and a CI secrets policy enforced by a fourth `npm run verify` leg. Two decisions recorded as `ADR-0001` and `ADR-0002`; its "test / build artefact" criterion is deferred to `AUTH-020` by owner decision. This unblocks `AUTH-002`, `AUTH-005` and `AUTH-006`. v7 added the landing presence to the AS-04 record. **Zero outstanding `AS-nn` items.**
**Last Updated:** 2026-12-26
**Based on:** `docs/kanban-content.json`, `auth-separation_implementation-kanban_v1.html` (generated by `portfolio-kanban-generator@1.3.0`, 51 programme tickets and 10 `AS-nn` items), and the README production-readiness checklist

This backlog tracks two distinct bodies of work: the **portfolio-integration items** (`AS-nn`) that make this
repository a first-class portfolio project, and the **implementation programme** (`AUTH-nnn`) that builds the
system the spec set describes. Ordering principle: `AS-nn` items are ordered by priority score and are
actionable now; `AUTH-nnn` items are ordered by phase and gated by an explicit dependency chain, so their
sequence is fixed by the graph rather than by score.

**Priority Scoring System:**
- **Score = Security Impact (0–10) + Breakage Probability (0–10) + Maintenance Burden (0–10)**
- **HIGH (20–30):** Critical — immediate action required
- **MEDIUM (10–19):** Important — schedule within current sprint cycle
- **LOW (0–9):** Desirable — schedule when capacity allows

## Status

🟢 **Specification complete and validated; all three stubs are generated from it. The bounded slice is complete.** The 13-artefact SDD
spec set is in place and diff-verified against its canonical source, machine-checked by `npm run verify` in
CI, and `AUTH-001` laid the monorepo skeleton around it (`specs/`, `services/{authn,authz,userinfo}/`,
`infra/`, `docs/`). `AUTH-020`, `AUTH-021` and `AUTH-022` have now produced **all three server stubs — generated, not
written**: 12, 14 and 10 routed operations, every one returning 501, built and tested in CI. There is no
persistence, no business logic and no deployment anywhere, by decision (`ADR-0005`), and **36 endpoints
returning 501 are not a working auth system**. The repository's first commit
(`7d4dbcd`) is the spec set alone — deliberate SDD evidence that the specification preceded the code, and
now protected against force-push and deletion by the `main` ruleset.

Published at **https://github.com/GBrooks1970/auth-separation** (public, MIT), registered in the portfolio
(`presentation_role: methodology`, gates `npm run verify`, `dotnet test AuthSeparation.sln`, CI-reported
`npm run lint:generated`, and `npm run audit:deps`), listed on the public landing page, and with
`WORKLIST_auth-separation.md` retired to `worklist-archive/` at the portfolio root on closure.

**Portfolio integration is complete.** `AS-01`..`AS-06` and `AS-09`..`AS-12` (10 resolved items, excluding
unassigned `AS-07` and `AS-08`) are all closed, and the implementation programme is complete to the boundary
`ADR-0005` set for it. **Nothing is outstanding.**

**Implementation posture — a bounded slice (`ADR-0005`, 2026-08-15).** This project implements
`AUTH-020`, `AUTH-021` and `AUTH-022` — a generated server stub per OpenAPI contract — and **nothing
further**. The remaining **46 tickets are Parked**: out of scope, not merely unstarted. Persistence,
business logic, infrastructure (KMS, PKI, service mesh, message bus, observability), the AsyncAPI event
implementation, compliance controls as running code, and deployment are all explicitly excluded, as is
`AUTH-084` and with it the README's 10-item production-readiness checklist as a pursued goal.

The slice buys the one piece of evidence a contracts-only repository cannot show: that these
specifications are complete and coherent enough to generate a compiling service skeleton. Three stubs
returning 501 are not a working system and must not be described as one.

**Parked tickets return to the graph only on an explicit, recorded decision** to extend the slice or
resume the programme, superseding `ADR-0005`. A parked ticket becoming dependency-unblocked is not such a
trigger — and the status generator enforces this, deriving Parked tickets to Backlog regardless of their
blockers.

**Governance (from `AUTH-001`).** `main` carries an active ruleset — pull request required, the
`Validate specifications` check must pass, force-push and deletion blocked, **zero required approvals and no
bypass list**. An approving-review requirement is not satisfiable on a single-maintainer repository (GitHub
forbids self-approval), so it is deferred against a recorded trigger: a second maintainer gaining write
access. See [`adr/0001-branch-protection-without-required-approvals.md`](adr/0001-branch-protection-without-required-approvals.md).
CI secrets policy and its enforcement live in `infra/README.md` and
[`adr/0002-committed-secret-guard.md`](adr/0002-committed-secret-guard.md).

**Definition of done for the whole project** is the 10-item production-readiness checklist in
`auth-separation_README_v1.md` §"Production-readiness checklist". Do not restate it here; that list is
authoritative and `AUTH-084` is the ticket that asserts it.

## Deviations from the backlog template

Recorded explicitly so a successor does not read these as omissions:

1. **`AUTH-nnn` items carry the spec set's own `P0`/`P1`/`P2` priority, not a three-axis score.** They are
   planned build work, not remediation risks; inventing Security/Breakage/Maintenance numbers for 51
   unbuilt tickets would fabricate precision the source does not have. The HIGH/MEDIUM/LOW column is a
   derived view for portfolio tooling, mapped `P0 → HIGH`, `P1 → MEDIUM`, `P2 → LOW`. Their headings
   say `Score: n/a`. Only `AS-nn` items carry real scores.
2. **`AUTH-nnn` items carry no effort estimates.** The Kanban does not record any. Estimate at the point
   a ticket is picked up, and record the actual in the implementation log.
3. **Full ticket detail lives in `docs/kanban-content.json`, not here.** Each `AUTH-nnn` ticket has a
   description, 3–5 acceptance criteria, a spec rationale, and assignee metadata in
   [`docs/kanban-content.json`](kanban-content.json), while this backlog carries identity, ordering, phase,
   `blockedBy` dependencies and status. **Sync rule:** this file is the source of truth for *status* and
   headers; `docs/kanban-content.json` is the source of truth for *content*; and
   `auth-separation_implementation-kanban_v1.html` is a generated offline view built from both via
   `npm run kanban:sync` (guarded by `npm run lint:kanban`).

---

## Outstanding Risks

### HIGH Priority (Score: 20–30)

None. No implemented surface exists yet, so no live security, breakage, or maintenance exposure — the
risk profile is entirely forward-looking and expressed as the `AUTH-nnn` programme below.

---

### MEDIUM Priority (Score: 10–19)

None outstanding.

---

### LOW Priority (Score: 0–9)

None outstanding.

---

### Resolved Risks

_Resolved items are kept, never deleted._

#### Risk AS-12: Clear the YamlDotNet advisory that fails the dependency audit — Score: n/a

**Status:** COMPLETE — ✅ Resolved 2026-12-23

**Resolution:** `YamlDotNet` `18.1.0 -> 18.1.2`, a test-only change, merged in
[#30](https://github.com/GBrooks1970/auth-separation/pull/30) at `aff8ae0`
([plan](implementation-plans/2026-12-23_as-12-yamldotnet-advisory.md)). It was never scored, and none is added
now. Its known limit is under [Potential Next Steps](#potential-next-steps). This record was added on 2026-12-26 so
that the board shows the item.

#### Risk AS-11: Tranche 2 review remediation, DTO fidelity, negative controls and audit hardening — Score: 14

**Status:** COMPLETE — ✅ Resolved 2026-12-21

**Trigger:** Owner-approved child plan
[`docs/implementation-plans/2026-12-21_as-11-tranche-2-remediation-and-hardening.md`](implementation-plans/2026-12-21_as-11-tranche-2-remediation-and-hardening.md)
(approved 2026-12-21 by Gary Brooks under umbrella `XPS-01 v1`, Decisions `D1`..`D5` option `(a)`),
remediating actionable findings from `Antigravity_Gemini_4_v1` (`R-01`..`R-05`, `R-07` / `AS-C1`, `R-08`, `R-09`)
and rolling out the portfolio weekly dependency-audit standard (`XPS-01` D6) without altering `ADR-0005`.

- **Dependency security & D6 (`R-03`, `D6`):** Non-forcing `npm audit fix` cleared all 3 high dev-only npm
  advisories (`brace-expansion`, `fast-uri`, `js-yaml` -> `0` prod, `0` dev, `0` `semver`). Added fail-closed
  `scripts/check-dotnet-audit.mjs` (verifying all 7 `.NET 9` projects via `--format json`), `npm run audit:deps`,
  [`docs/dependency-audit-policy.md`](dependency-audit-policy.md), and weekly Monday 06:00 UTC
  `.github/workflows/dependency-audit.yml` (SHA-pinned Actions, `contents: read`, 7-day artefacts).
- **Verdict scripts & negative controls (`AS-C1`, `R-07`):** Authorised and closed `AS-C1`. Hardened all six
  scripts in `scripts/` (`git ls-files -z`, fail-closed unreadable tracking, `ENCRYPTED PRIVATE KEY`,
  DocString-aware `Feature:` counting + `Rule:` scenario recursion, attribute-order-independent Kanban payload
  regex + guarded `JSON.parse`, unmatched multi-line `public abstract` detection, `(ADR-0005 bounded slice)`
  summary). Added zero-dependency 17-test suite `scripts/__tests__/lint-scripts.test.mjs` (`npm run test:scripts`,
  7th leg of `npm run verify`).
- **DTO fidelity & routing proof (`R-01`, `R-05`, `R-09`):** Enabled `generateOptionalPropertiesAsNullable: true`
  across all three `services/*/nswag.json` files (16 optional value-type properties); refined
  `PolicyDefinition.subjects.items` in `specs/auth-separation_authz-api_v1.yaml` (`info.version` `1.0.0 -> 1.1.0`)
  using `properties` + `anyOf` + `not` XOR (`0` Redocly errors, `25` warnings unchanged, `17` named AuthZ
  schemas); regenerated all six generated files cleanly; expanded `Contract.cs` and all three
  `DtoFidelityTests.cs` suites (101 -> 112 tests); proved `GET /v1/users/me` dispatches to `GetOwnProfile` and
  `GET /v1/users/not-a-guid` dispatches to `GetProfile` via test-only `IActionFilter` probe (zero `Program.cs`
  edits); fixed contradictory XML comments and added `using` disposal across all `StubServesContractTests.cs`.
- **Supply-chain & CI hardening (`R-02`, `R-08`, `R-09`):** Pinned exact `"portfolio-kanban-generator": "1.0.0"`
  in `devDependencies` (removing runtime `npx --yes` so `npm ci && npm run verify` runs 100% offline);
  deduplicated `dotnet tool restore` across `package.json` and `ci.yml`; pinned all GitHub Actions in `ci.yml`,
  `pages.yml`, and `dependency-audit.yml` to 40-character commit SHAs with `timeout-minutes`,
  `persist-credentials: false`, and safe `ci.yml` `concurrency`; published `authz-stub` and `userinfo-stub`
  alongside `authn-stub`; removed unused `coverlet.collector`; extended `.gitignore` (`artefacts/`, `_site/`,
  `audit-evidence/`). Required check name `Validate specifications` unchanged.
- **Documentation reconciliation (`R-04`):** Reconciled `docs/backlog.md` (v22), `docs/project-contract.md`,
  `auth-separation_README_v1.md`, `services/*/README.md`, `infra/README.md`, `specs/README.md`, and dated
  errata/amendments in `ADR-0003`, `ADR-0004`, and `ADR-0006`.
- **Not changed:** Zero business logic behind the 36 501 endpoints; `ADR-0005` boundary untouched
  (**5 Done / 0 Ready / 46 Parked**); Kanban board HTML byte-identical.

---

#### Risk AS-10: The v1 code review's actionable findings — Score: 6

**Status:** COMPLETE — ✅ Resolved 2026-08-18

**Trigger:** the project's first formal code review
([`.review/CODE_REVIEW_CLAUDE_Opus_5_v1_20260818T1017Z/`](../.review/CODE_REVIEW_CLAUDE_Opus_5_v1_20260818T1017Z/00_CODE_REVIEW_CLAUDE_Opus_5_v1_20260818T1017Z.md)),
which closed the gap the closure record had named. Raised and resolved **after** closure; see the reopening
note at the top of this file. Owner decisions on each finding are recorded below.

**R-01 (HIGH) - the drift gate does not block merges, and three READMEs said it did.**
`npm run lint:generated` runs only in `Build and test services`, which is **not a required status check**
(the `main` ruleset requires exactly `Validate specifications`). A pull request failing the drift check was
therefore still mergeable, while `services/{authn,authz,userinfo}/README.md` each claimed "a hand-edit to a
generated file cannot merge".

The review offered two remediations: **(a)** promote the job to a required check, or **(b)** correct the
documentation. **Owner chose (b).** Promoting the check would make the .NET build toolchain a merge
dependency, so a transient NuGet or `setup-dotnet` outage would block documentation-only pull requests -
a real cost on a closed, single-maintainer repository. The three READMEs now say the check **reports**
drift rather than blocking it, and tell the reader to treat a red drift check as a stop signal rather than
as a guarantee that something else will stop them. `docs/project-contract.md` and the main README already
described the gating correctly and are unchanged; the repository no longer contradicts itself.

**This leaves the mechanical gap open by decision.** `AUTH-020` criterion 4 is enforced by convention and
reported by CI, not enforced at the merge boundary. Anyone reopening the project should read that as a
deliberate trade, not an oversight.

**R-03 (MEDIUM) - 21 scenarios described as executable, and nothing executes them.**
`features/README.md` gains a **Status: validated, not executed** section stating plainly that
`npm run lint:gherkin` checks grammar and count rather than behaviour, that there is no runner, no step
definitions and no service to run them against, and that `AUTH-070` is the parked ticket that would stand
them up. The main README's "The Gherkin files are the executable acceptance layer" is corrected in the same
terms. The quoted header comment inside `features/README.md` is left as it was, with a note that it
describes the intended end state rather than the current one.

**R-04 (MEDIUM) - three moderate advisories in the specification-validation toolchain.**
`@cucumber/gherkin` `^33.1.0` -> `^42.0.1` and `@cucumber/messages` `^28.1.0` -> `^34.2.1`, clearing all
three (`uuid` <11.1.1 reached through the dependency chain). **At the time of `AS-10` (2026-08-18), `npm audit`
reported 0 vulnerabilities**, where it previously reported 3 moderate (later transitive advisories discovered in
December 2026 were cleared under `AS-11`).

The major bump proved mechanical: `scripts/validate-gherkin.mjs` needed **no change**, because its API
surface is four imports (`AstBuilder`, `GherkinClassicTokenMatcher`, `Parser`, `IdGenerator.uuid()`). The
leg was **negative-tested against all three of its guards** after the bump rather than trusted on a green
run: a malformed file produces parser errors, a second `Feature:` block trips the one-Feature-per-file
guard, and a dropped scenario trips the `EXPECTED_SCENARIOS` count. All three fail as intended, and the
restored tree reports 21 scenarios across 7 files.

**Not actioned, and why.** R-02 is resolved by the same owner decision as R-01 - the 101 tests report
rather than gate. R-05/R-06 (triplication across the three services) are explicitly recommended in the
review as *not worth doing at three services*; they become worthwhile only if a fourth contract appears.
R-08 (a scope line on the published board) is presentation polish and was not requested.

**Not changed by this item:** no contract, stub, test assertion, ADR or ticket scope. Documentation and a
dev-only dependency bump.

---

#### Risk AS-09: The project's one showable artefact was not published — Score: 4

**Status:** COMPLETE — ✅ Resolved 2026-08-18

**Trigger:** owner decision on 2026-08-18, after the landing entry was reviewed and found to carry no
evidence link at all. Raised and resolved **after** closure; see the reopening note at the top of this file.

**The gap.** A contracts-only repository has nothing to demo, which is why `presentation_role` is
`methodology` and every `actions` field was `null`. But the implementation Kanban is genuinely
interactive, self-contained and already engineered by `AS-02` to open with no network — it was the one
artefact that could be published, and it was sitting unpublished in the repository.

**Resolution.** Published to **https://gbrooks1970.github.io/auth-separation/** by
`.github/workflows/pages.yml`, deploying **runtime files only** — the board as `index.html` plus
`vendor/`. The specifications, services, tests and tooling are deliberately not published: shipping them
would put a second copy of the contracts at a URL that no gate keeps in step with `specs/`.

**The board gained a `Parked` column first, and that was the point of doing it in this order.** It
previously rendered all 46 parked tickets inside **Backlog** — accurate in the narrow sense that they are
not startable, and badly misleading as a published page, because a visitor reads a 46-card Backlog as an
unfinished project. That is precisely the misreading the closure record works to prevent. `Parked` now sits
**after `Done`**, outside the Backlog → Done flow, because these tickets are out of scope rather than
queued; placing it first would make 46 declined tickets the first thing a reader sees.

The four flow columns now render empty, and that is the honest picture: nothing queued, nothing in flight,
five done, forty-six set aside by decision.

**Verified before and after deploy:** 51 cards, **zero console errors, zero external requests** — the
`AS-02` offline guarantee is intact in the published copy. The workflow asserts the ticket payload and the
vendored runtime are present before deploying, so an empty shell fails the build rather than going live;
that failure mode has occurred elsewhere in this portfolio.

**Not changed by this item:** no contract, stub, test, ADR or ticket scope. The `AUTH-nnn` boundary is
exactly where `ADR-0005` left it.

---

#### Risk AS-06: Only one of the seven feature files declares the service-running Background — Score: 5

**Status:** COMPLETE — ✅ Resolved 2026-08-15

**Decision:** option (a) — environment readiness is the runner's job, asserted once in a `BeforeAll`-style
hook, not repeated as a `Background` in seven files.

**Resolution:** Removed the `Background` from
`features/auth-separation_acceptance-registration-and-first-login_v1.feature`, the only file that carried
it. All seven files are now consistent and no feature file declares one. The four steps are **not lost**:
`features/README.md` states them as the suite-wide precondition that must hold before any scenario runs,
and `AUTH-070`'s acceptance criteria in the Kanban now require the hook that asserts them. The requirement
is unchanged; only its home moved.

Scenario count stays at **21 across 7 files** (a `Background` is not a scenario), `npm run verify` green,
and the Kanban re-rendered offline at 51 cards after the ticket edit.
**See:** PR #4.

#### Risk AS-01: Repository is local-only and unlicensed — Score: 8

**Status:** COMPLETE — ✅ Resolved 2026-08-15

**Resolution:** Added `LICENSE` (MIT, Gary Brooks 2026, matching the portfolio convention) with a licence
pointer in the README, then published the repository publicly as
**https://github.com/GBrooks1970/auth-separation** and pushed `main`. The spec set was checked for
disclosure risk before publishing: no secrets, keys, or real hostnames — every server URL is
`*.example.internal`.
**See:** commit `563dd6a`.

#### Risk AS-02: Kanban board depends on three CDN scripts — Score: 12

**Status:** COMPLETE — ✅ Resolved 2026-08-15

**Resolution:** Vendored React 18.2.0, ReactDOM 18.2.0 and `@babel/standalone` 7.23.9 into `vendor/` at
exactly the versions the board already referenced, obtained via `npm pack` from the npm registry rather
than a CDN mirror, and repointed the three `<script src>` tags at the local copies. Provenance and the
"do not repoint at a CDN" rule are recorded in `vendor/README.md`. The README file index now states the
offline guarantee explicitly instead of merely claiming self-containment.

**Verified** in headless Chromium with every non-`file://` request aborted at the network layer:

| | External requests | Page errors | Ticket cards rendered |
|---|---|---|---|
| Before | 3 (cdnjs) | 3 | **0** |
| After | **0** | **0** | **51** |

Babel is 2.8 MB of the 2.9 MB vendored — larger than the "~1 MB" this item originally estimated. The cost
was accepted rather than pre-compiling the JSX: pre-compiling would add a build step to a file whose value
is that it opens from disk and works, and would replace readable inline JSX with compiled output. That
option remains available if repository weight ever matters; the reasoning is recorded in `vendor/README.md`.

#### Risk AS-05: The acceptance feature bundles seven Features and cannot be run — Score: 11

**Status:** COMPLETE — ✅ Resolved 2026-08-15

**Resolution:** Split into seven files under `features/`, one Feature each, keeping the spec set's
filename versioning convention (`auth-separation_acceptance-<slug>_v1.feature`). A pure restructuring:
**all 21 scenarios preserved verbatim**, confirmed by rebuilding the original body from the seven parts
and comparing byte for byte. `features/README.md` carries the original header comment unchanged plus an
index. The old bundled file is removed; git history retains it.

`scripts/validate-gherkin.mjs` was rewritten to scan `features/`, enforce exactly one `Feature:` per file,
and assert the total scenario count — both guards negative-tested (re-bundling two features fails;
deleting one scenario fails on the count). The `ACCEPT_BUNDLED_FEATURES` allowance is gone, since the
condition it tolerated no longer exists.

Stale references repointed at `features/`: `auth-separation_architecture_v1.md` line 201, the README file
index and prose, and five ticket bodies in the Kanban payload (`AUTH-030`, `AUTH-042`, `AUTH-070` ×2,
`AUTH-072`). The board was re-rendered afterwards to confirm all 51 cards still load.

Left open as `AS-06`: the `Background` sits in one file only, which the split deliberately did not change.
**See:** PR #3.

#### Risk AS-04: Project is absent from the portfolio registry — Score: 7

**Status:** COMPLETE — ✅ Resolved 2026-08-15

**Resolution:** Added the `registry.yml` row and regenerated the README registry table with
`tools/render-registry.py` (12 projects); `python tools/check-library.py` passes. Added the root-tracked
`WORKLIST_auth-separation.md`, derived from this backlog — the two remaining `AS-nn` items plus `AUTH-001`,
with the other 50 `AUTH-nnn` tickets deliberately omitted because every one is gated behind `AUTH-001`.

Recorded as `presentation_role: methodology` rather than `showcase`: a contracts-only SDD exemplar with
nothing implemented sits in the same family as the prompt library, not alongside the test-automation
suites. Flip it if the project should reach the landing page. `orchestration_target: true`, gate
`npm run verify` — Docker-free and fast, so it is safe for the fan-outs. No `deviations:` block: the
backlog is at the default path.
**Update (2026-08-15):** landing presence completed after the item was first written up. Both `showcase`
and `methodology` require a `portfolio-landing/data/presentation.json` entry — only `hidden` is exempt
(ADR-001; `project-layout.md` makes landing presence part of onboarding, not a later step), and the first
pass here missed it. `data/registry-lock.json` was refreshed from the merged canonical commit `7feaefd`
and the methodology entry added; `check_registry_parity.py` reports 10 showcase and 2 methodology projects.
**See:** portfolio-prompts PR #62, test-automation-portfolio PR #76, portfolio (landing) PR #33.

#### Risk AS-03: No gate command, so the project cannot be orchestrated — Score: 10

**Status:** COMPLETE — ✅ Resolved 2026-08-15

**Resolution:** Added `npm run verify`, validating all five machine-readable artefacts — the three
OpenAPI 3.1 contracts via `@redocly/cli` (`recommended` ruleset, `redocly.yaml`), the AsyncAPI 3.0 event
contract via `@asyncapi/parser`, and the Gherkin acceptance criteria via the real `@cucumber/gherkin`
parser. Wired as `.github/workflows/ci.yml` on push, PR and manual dispatch. All three legs were
negative-tested against deliberately broken copies to confirm each fails rather than passing vacuously.
Errors fail the gate; style warnings (25 across the OpenAPI files: `22 operation-4xx-response`,
`2 info-license`, and `1 info-license-strict` — zero description rules) are reported and tolerated, so the
linter does not reshape the deliverable.

Substantially discharges `AUTH-006` ("Wire spec linting and validation into CI"). The remaining `AS-03`
success criterion, naming the gate in the registry row, belongs to `AS-04`.
**See:** PR #1. A fourth leg (`lint:secrets`) was added under `AUTH-001`, and `AUTH-006` was closed on this
toolchain on 2026-08-15 — see its closure record and `ADR-0003`.

---

## Risk Summary

| Priority | Count | Total Effort | Status Distribution |
|---|---|---|---|
| HIGH (20–30) | 0 | — | — |
| MEDIUM (10–19) | 0 | — | — |
| LOW (0–9) | 0 | — | — |
| **Total Outstanding (`AS-nn`)** | **0** | — | — |
| Resolved | 10 | 12–18 hrs before AS-12 | `AS-01`..`AS-06`, `AS-09`..`AS-12` (`AS-07`/`AS-08` unassigned; `AS-C1` closed under `AS-11`) |

Implementation programme (`AUTH-nnn`), counted separately and unestimated:

| Priority | Count | Done | Ready | Parked |
|---|---|---:|---:|---:|
| P0 (HIGH) | 36 | 4 (`AUTH-001`, `AUTH-020`, `AUTH-021`, `AUTH-022`) | 0 | 32 |
| P1 (MEDIUM) | 13 | 1 (`AUTH-006`) | 0 | 12 |
| P2 (LOW) | 2 | 0 | 0 | 2 |
| **Total** | **51** | **5** | **0** | **46** |

Every remaining ticket is **Parked** under `ADR-0005` — out of scope, not merely dependency-blocked. The
distinction matters: dependency-blocked tickets become Ready on their own as blockers close, whereas
parked ones need a decision. Before this, `AUTH-002` and `AUTH-005` were reporting as Ready while being
work the project had decided not to do.

Two rules, both learned the hard way. The generator enforced them until 2026-12-26; since `ADR-0007` they are
followed by hand:

1. **Readiness is a property of the whole dependency graph**, not of the ticket that just closed.
   `AUTH-001`'s `blocks` list names four tickets; only three became Ready, because `AUTH-003` carried a
   second blocker. Check every blocker; never read it off `blocks`.
2. **Scope beats dependency-readiness.** A parked ticket never becomes Ready however its blockers
   resolve.

---

## Implementation programme tickets (`AUTH-nnn`)

All 51 tickets, grouped by priority band. The [migration plan](#migration-plans) lists them by phase.
`Score: n/a` marks them as deliberately unscored (deviation 1). `RECORDED` is the shared board format's word for
Parked and `COMPLETE` for Done. Blockers are recorded here for the reader; the board does not use them
([`ADR-0007`](adr/0007-shared-kanban-format.md)).

### HIGH Priority (P0)

#### Risk AUTH-001: Set up monorepo and CI/CD scaffolding — Score: n/a

**Status:** COMPLETE — Done 2026-08-15
**Phase:** Phase 0 — Foundations · **Type:** Foundation · **Blocked by:** none

#### Risk AUTH-002: Provision KMS and root signing keys — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 0 — Foundations · **Type:** Infrastructure · **Blocked by:** `AUTH-001`

#### Risk AUTH-003: Establish service mesh PKI for mTLS — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 0 — Foundations · **Type:** Infrastructure · **Blocked by:** `AUTH-001`, `AUTH-002`

#### Risk AUTH-004: Stand up message bus — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 0 — Foundations · **Type:** Infrastructure · **Blocked by:** `AUTH-003`

#### Risk AUTH-010: Provision credential database (AuthN) — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Infrastructure · **Blocked by:** `AUTH-002`

#### Risk AUTH-011: Migrate credential schema — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Feature · **Blocked by:** `AUTH-010`

#### Risk AUTH-012: Provision authorisation database (AuthZ) — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Infrastructure · **Blocked by:** `AUTH-002`

#### Risk AUTH-013: Migrate authorisation schema — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Feature · **Blocked by:** `AUTH-012`

#### Risk AUTH-014: Provision decision audit log store — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Infrastructure · **Blocked by:** `AUTH-002`

#### Risk AUTH-015: Provision profile database (User Info) — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Infrastructure · **Blocked by:** `AUTH-002`

#### Risk AUTH-016: Migrate profile schema with column encryption — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 1 — Databases · **Type:** Feature · **Blocked by:** `AUTH-015`

#### Risk AUTH-020: Generate AuthN server stub from OpenAPI — Score: n/a

**Status:** COMPLETE — Done 2026-08-17 — all five criteria, incl. the inherited one (see below)
**Phase:** Phase 2 — Service skeletons · **Type:** Feature · **Blocked by:** `AUTH-006`

#### Risk AUTH-021: Generate AuthZ server stub from OpenAPI — Score: n/a

**Status:** COMPLETE — Done 2026-08-17
**Phase:** Phase 2 — Service skeletons · **Type:** Feature · **Blocked by:** `AUTH-006`

#### Risk AUTH-022: Generate User Info server stub from OpenAPI — Score: n/a

**Status:** COMPLETE — Done 2026-08-17 — **closes the slice**
**Phase:** Phase 2 — Service skeletons · **Type:** Feature · **Blocked by:** `AUTH-006`

#### Risk AUTH-023: Generate event publishers and consumers from AsyncAPI — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 2 — Service skeletons · **Type:** Feature · **Blocked by:** `AUTH-004`, `AUTH-006`

#### Risk AUTH-030: Implement AuthN registration — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-011`, `AUTH-020`, `AUTH-023`

#### Risk AUTH-031: Implement AuthN login and token issuance — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-030`, `AUTH-002`

#### Risk AUTH-032: Implement JWKS endpoint — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-002`, `AUTH-020`

#### Risk AUTH-033: Implement refresh token rotation — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-031`

#### Risk AUTH-036: Implement AuthZ decision check — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-013`, `AUTH-021`

#### Risk AUTH-037: Implement AuthZ role CRUD and assignment — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-013`, `AUTH-021`

#### Risk AUTH-039: Implement decision audit logging with hash chain — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-014`, `AUTH-036`

#### Risk AUTH-040: Implement User Info profile read/write — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-016`, `AUTH-022`

#### Risk AUTH-042: Implement User Info consent CRUD — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-040`

#### Risk AUTH-044: Implement User Info account deletion — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Compliance · **Blocked by:** `AUTH-040`, `AUTH-023`

#### Risk AUTH-050: Implement JWT verification middleware — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 4 — Cross-service integration · **Type:** Feature · **Blocked by:** `AUTH-032`

#### Risk AUTH-051: Wire event bus publishing and consumption — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 4 — Cross-service integration · **Type:** Feature · **Blocked by:** `AUTH-023`, `AUTH-031`, `AUTH-037`, `AUTH-040`

#### Risk AUTH-053: Implement coordinated account deletion — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 4 — Cross-service integration · **Type:** Compliance · **Blocked by:** `AUTH-044`, `AUTH-051`

#### Risk AUTH-062: Implement decision audit log immutable forwarding — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 5 — Compliance hardening · **Type:** Compliance · **Blocked by:** `AUTH-039`

#### Risk AUTH-070: Implement Gherkin acceptance suite — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 6 — Testing & verification · **Type:** Test · **Blocked by:** `AUTH-053`

#### Risk AUTH-071: Wire Schemathesis contract verification — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 6 — Testing & verification · **Type:** Test · **Blocked by:** `AUTH-031`, `AUTH-036`, `AUTH-040`

#### Risk AUTH-074: Load test AuthZ decision endpoint — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 6 — Testing & verification · **Type:** Test · **Blocked by:** `AUTH-052`

#### Risk AUTH-080: Deploy chosen topology — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 7 — Production readiness · **Type:** Infrastructure · **Blocked by:** `AUTH-070`, `AUTH-071`

#### Risk AUTH-081: Multi-zone redundancy — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 7 — Production readiness · **Type:** Infrastructure · **Blocked by:** `AUTH-080`

#### Risk AUTH-083: Security review and sign-off — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 7 — Production readiness · **Type:** Compliance · **Blocked by:** `AUTH-070`, `AUTH-071`, `AUTH-072`, `AUTH-075`, `AUTH-082`

#### Risk AUTH-084: Production launch and smoke tests — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 7 — Production readiness · **Type:** Feature · **Blocked by:** `AUTH-083`

### MEDIUM Priority (P1)

#### Risk AUTH-005: Set up observability stack — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 0 — Foundations · **Type:** Infrastructure · **Blocked by:** `AUTH-001`

#### Risk AUTH-006: Wire spec linting and validation into CI — Score: n/a

**Status:** COMPLETE — Done 2026-08-15 (`ADR-0003`)
**Phase:** Phase 0 — Foundations · **Type:** Foundation · **Blocked by:** `AUTH-001`

#### Risk AUTH-034: Implement password change and reset — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-031`

#### Risk AUTH-035: Implement MFA enrolment and challenge — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-031`

#### Risk AUTH-038: Implement AuthZ policy CRUD and evaluation — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-036`

#### Risk AUTH-043: Implement User Info data export — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Compliance · **Blocked by:** `AUTH-040`

#### Risk AUTH-052: Implement AuthZ cache layer with event-driven invalidation — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 4 — Cross-service integration · **Type:** Feature · **Blocked by:** `AUTH-036`, `AUTH-051`

#### Risk AUTH-060: Implement key rotation procedures — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 5 — Compliance hardening · **Type:** Compliance · **Blocked by:** `AUTH-002`, `AUTH-031`, `AUTH-040`

#### Risk AUTH-061: Author breach response runbooks — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 5 — Compliance hardening · **Type:** Compliance · **Blocked by:** `AUTH-031`, `AUTH-040`, `AUTH-037`

#### Risk AUTH-072: Implement AsyncAPI event payload verification — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 6 — Testing & verification · **Type:** Test · **Blocked by:** `AUTH-051`, `AUTH-070`

#### Risk AUTH-073: Load test AuthN login storm — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 6 — Testing & verification · **Type:** Test · **Blocked by:** `AUTH-031`

#### Risk AUTH-075: External penetration test — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 6 — Testing & verification · **Type:** Test · **Blocked by:** `AUTH-070`

#### Risk AUTH-082: DR runbook and drill — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 7 — Production readiness · **Type:** Compliance · **Blocked by:** `AUTH-081`

### LOW Priority (P2)

#### Risk AUTH-041: Implement User Info preferences — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 3 — Core implementation · **Type:** Feature · **Blocked by:** `AUTH-040`

#### Risk AUTH-063: Implement quarterly access review automation — Score: n/a

**Status:** RECORDED — Parked — out of scope under `ADR-0005`
**Phase:** Phase 5 — Compliance hardening · **Type:** Compliance · **Blocked by:** `AUTH-005`

---

## Migration Plans

### Migration Plan — Implement the spec set (8-phase programme)

**Status:** PLANNED
**Effort Estimate:** not estimated — see deviation 2
**Priority:** HIGH

Build the three services the spec set describes, phase by phase, so that a running stack satisfies the
README's 10-item production-readiness checklist. The phase order is fixed by the dependency graph, not by
preference: `AUTH-001` is the only ticket with no blocker, and it unblocks four others. Every ticket's full
acceptance criteria live in the Kanban.

**Working rules that constrain every ticket below** (from the spec set — do not relitigate per ticket):
generated stubs are never hand-edited; the AsyncAPI events are the only sanctioned cross-service channel;
no shared database; the architecture document is read before the API specs; spec versions stay encoded in
filenames, with `info.version` bumped for backwards-compatible additions.

**Stepwise plan:**

### Phase 0 — Foundations (6 tickets)

Tickets: `AUTH-001`, `AUTH-002`, `AUTH-003`, `AUTH-004`, `AUTH-005`, `AUTH-006`.

### Phase 1 — Databases (7 tickets)

Tickets: `AUTH-010`, `AUTH-011`, `AUTH-012`, `AUTH-013`, `AUTH-014`, `AUTH-015`, `AUTH-016`.

### Phase 2 — Service skeletons (4 tickets)

Tickets: `AUTH-020`, `AUTH-021`, `AUTH-022`, `AUTH-023`.

> **Inherited from `AUTH-001` (owner decision, 2026-08-15):** `AUTH-020` also carries `AUTH-001`'s second
> acceptance criterion — *"CI runs on every PR: lint, **test**, build artefact"*. Only the lint third was
> satisfiable at `AUTH-001`, because nothing existed to test or build. `AUTH-020` produces the first
> generated stub, so it is the first point at which a test lane and a build artefact are real. **Do not
> close `AUTH-020` until CI runs a test step and produces a build artefact for the AuthN stub**, in
> addition to the ticket's own acceptance criteria in the Kanban.
>
> **Discharged 2026-08-17.** The `Build and test services` job runs `dotnet test` and publishes the AuthN
> stub as the `authn-stub` artefact. It is a **second lane**, separate from `Validate specifications`,
> which alone gates merges under the `main` ruleset; promoting the build job to *required* remains a
> repository-administration decision the owner has not taken.

**How `AUTH-020` was closed, criterion by criterion (2026-08-17).**

| Criterion | Evidence |
|---|---|
| 1. Stub compiles and serves all endpoints, 501 at first | `dotnet build` clean; 12/12 operations return 501, asserted per operation from the contract |
| 2. Generated DTOs match `components.schemas` | Asserted by test for all 21 schemas: 18 object schemas property-for-property, three scalar aliases required to inline to primitives, `ValidationError` required to inherit from `Error` (expanded in `AS-11` to nested inline schemas, optional value-type nullability, and JSON round-trip checks) |
| 3. Generator config committed, regeneration one command | `services/authn/nswag.json` + `npm run generate` |
| 4. No hand-edits to generated files | **CI-reported (`AS-10`), not merge-blocking** — `Build and test services` runs `npm run lint:generated`, regenerating and reporting any difference. Review cannot tell a regenerated file from an edited one |
| 5. CI test step and build artefact (inherited) | `Build and test services` job, above |

The stub's 501 implementation is itself generated (`scripts/generate-stub-impl.mjs`) from the abstract
signatures NSwag emits, so criterion 4 is true of the whole stub rather than only its base class. The same
script serves `AUTH-021` and `AUTH-022` unchanged.

**How `AUTH-021` was closed (2026-08-17).** The same four criteria, met the same way, against
`specs/auth-separation_authz-api_v1.yaml`: 14 routed operations returning 501, 17 schemas asserted
property-for-property (2 scalar aliases required to inline, `Role`/`Policy` required to inherit from their
`*Definition` bases), `services/authz/nswag.json` committed with regeneration by the same one command, and
the same CI drift check enforcing no hand-edits. **75 tests across the two suites.** The generator, the
implementation generator and the CI lane were **reused unchanged** — the reuse `AUTH-020` was built for.

Two contract shapes AuthN did not have, both resolved in generator **configuration** and never in generated
output:

| Shape | What happened | Resolution |
|---|---|---|
| Optional query parameters | `page_size` carries a schema `default` and `page_cursor` does not, so NSwag rendered one as a C# optional parameter and the other as required, in spec order — which does not compile (`CS1737`, 8 errors) | `generateOptionalParameters: true`, set in **both** services' configurations so they stay copies of each other. AuthN's generated output is byte-identical either way |
| Templated paths | `/roles/{roleKey}`, `/users/{userId}/roles`, `/users/{userId}/roles/{roleKey}` — 6 of the 14 operations. Generated correctly first time; the difficulty was testing them | The shared contract reader fills templates from the parameter schemas |

**A silent-failure lesson worth keeping.** Path parameters here are declared at **path-item level**, a
sibling of the verbs, not on each operation. A reader that looks only at operations misses them — and the
miss does not fail: a URL containing a literal `{roleKey}` still matches the route template
`roles/{roleKey}`, so all 14 cases passed while 6 of them tested nothing. A guard asserting that no request
path still contains a brace caught it.

**One test pins a surprise rather than an assumption.** `userId` generates as `System.Guid`, so a segment
that is not one looks like it should 404. It does not: NSwag emits no `:guid` route constraint and the
controller carries no `[ApiController]`, so the value binds to `default(Guid)` and the action runs. That is
correct under `ADR-0005` — rejecting it would be request validation, which is out of scope — so the test
asserts 501 and records why.

**How `AUTH-022` was closed, and with it the slice (2026-08-17).** The same four criteria against
`specs/auth-separation_userinfo-api_v1.yaml`: 10 routed operations returning 501, 9 schemas asserted
property-for-property (2 scalar aliases required to inline, `ValidationError` required to inherit from
`Error`), `services/userinfo/nswag.json` committed with regeneration by the same one command, and the same
CI drift check. **It built clean first time** — the `generateOptionalParameters` setting carried across
with the configuration, which is what copying a config is supposed to buy.

One shape neither other contract has: **overlapping routes.** `users/me` and `users/{userId}` both match
`GET /v1/users/me`, and NSwag emits no route constraint that would separate them. ASP.NET Core prefers the
literal segment, so this resolves rather than raising `AmbiguousMatchException`. Nothing in the generated
output states that, and it is decided by routing precedence rather than by anything in the specification,
so a test pins it — otherwise a change in that behaviour would surface, once something is built behind the
stub, as a profile served to the wrong caller.

### The bounded slice is complete — `ADR-0005`'s posture is fulfilled

| Service | Contract | Operations | Tests (slice closure / `AS-11`) |
|---|---|---:|---:|
| AuthN | `specs/auth-separation_authn-api_v1.yaml` | 12 | 37 / 40 |
| AuthZ | `specs/auth-separation_authz-api_v1.yaml` | 14 | 38 / 42 |
| User Info | `specs/auth-separation_userinfo-api_v1.yaml` | 10 | 26 / 30 |
| **Total** | | **36** | **101 / 112** |

**What this evidences, precisely:** three specifications that name no language, framework or generator are
complete and coherent enough to generate a compiling, serving service skeleton, whose DTOs match their
declared schemas exactly, reproducibly from one command, with no hand-edits anywhere in the generated
output. That is the one claim a contracts-only repository cannot make about itself, and it is now
demonstrated rather than asserted.

**What it does not evidence, and must not be described as:** a working authentication system. Thirty-six
endpoints return 501. There is no persistence, no token issuance, no policy evaluation, no consent
handling, no events, no infrastructure and no deployment. Every one of those remains **Parked** under
`ADR-0005`.

**The project is now at a natural resting point.** No ticket is startable — that is the design, not a
stall. Resuming the programme requires an explicit decision superseding `ADR-0005`; a dependency resolving
is not such a decision: statuses are authored, and nothing promotes a ticket when its blockers close (`ADR-0007`).

### Phase 3 — Core implementation (15 tickets)

Tickets: `AUTH-030`, `AUTH-031`, `AUTH-032`, `AUTH-033`, `AUTH-034`, `AUTH-035`, `AUTH-036`, `AUTH-037`, `AUTH-038`, `AUTH-039`, `AUTH-040`, `AUTH-041`, `AUTH-042`, `AUTH-043`, `AUTH-044`.

### Phase 4 — Cross-service integration (4 tickets)

Tickets: `AUTH-050`, `AUTH-051`, `AUTH-052`, `AUTH-053`.

### Phase 5 — Compliance hardening (4 tickets)

Tickets: `AUTH-060`, `AUTH-061`, `AUTH-062`, `AUTH-063`.

### Phase 6 — Testing & verification (6 tickets)

Tickets: `AUTH-070`, `AUTH-071`, `AUTH-072`, `AUTH-073`, `AUTH-074`, `AUTH-075`.

### Phase 7 — Production readiness (5 tickets)

Tickets: `AUTH-080`, `AUTH-081`, `AUTH-082`, `AUTH-083`, `AUTH-084`.

**Success Criteria:**
- [ ] All 51 tickets closed.
- [ ] Every item of the README production-readiness checklist demonstrably satisfied (`AUTH-084`).
- [ ] Contract verification runs in CI and a drift fails the build (`AUTH-071`).

---

## `AUTH-001` closure record — Done 2026-08-15

Delivered on PR [#6](https://github.com/GBrooks1970/auth-separation/pull/6), merged as `8322ea9`.

| # | Acceptance criterion | Outcome |
|---|---|---|
| 1 | Top-level `services/authn`, `services/authz`, `services/userinfo`, `specs/`, `infra/`, `docs/` | ✅ Met by layout. The four contracts genuinely moved out of the repository root into `specs/`; 25 references repointed, including 19 inside the Kanban's own JSON payload. |
| 2 | CI runs on every PR: lint, **test**, build artefact | 🟦 **Deferred to `AUTH-020` by owner decision, 2026-08-15.** Lint runs on every PR and now has four legs. There is no test suite and no build artefact because no service exists — `AUTH-020` (generate the AuthN server stub) is the first ticket that produces something testable and buildable, so the criterion attaches there rather than being met vacuously here. |
| 3 | Branch protection requires PR review and passing CI | ✅ Met in substance; the review half deferred against a recorded trigger. See `ADR-0001`. |
| 4 | Code-owners file maps each service directory to its named owner | ✅ `.github/CODEOWNERS`, covering service directories, specs, and the three compliance documents. |
| 5 | CI secrets via a secrets store, not committed config | ✅ Store named in `infra/README.md`; enforced by `npm run lint:secrets`, the fourth `verify` leg. See `ADR-0002`. |

**Decisions taken:** [`ADR-0001`](adr/0001-branch-protection-without-required-approvals.md) (branch protection
without required approvals) and [`ADR-0002`](adr/0002-committed-secret-guard.md) (a committed-secret guard in
the verify gate). Both exist because the honest answer differed from the obvious one.

**Every new control was negative-tested** before being trusted: removing a spec made `lint:asyncapi` exit 1;
four planted secret fixtures produced four correctly-located findings and failed `verify`; a direct push to
`main` was rejected with `GH013`.

**Unblocked:** `AUTH-002`, `AUTH-005`, `AUTH-006` became Ready. `AUTH-003` did not — see the note under the
risk summary.

---

## `AUTH-006` closure record — Done 2026-08-15

Closed on the toolchain that already existed rather than on the specific tools its April 2026 criteria
named. The reasoning, and one refusal, are in
[`ADR-0003`](adr/0003-spec-linting-toolchain-substitution.md).

| # | Acceptance criterion | Outcome |
|---|---|---|
| 1 | Spectral runs on every PR touching `specs/*.yaml` | ✅ **Met, partly literally.** `@asyncapi/parser@3.6.3` bundles `@stoplight/spectral-core`, so Spectral genuinely runs against the event contract; the OpenAPI files use Redocly's own engine. The gate runs on *every* PR, not only spec-touching ones — stronger than asked. |
| 2 | `openapi-spec-validator` confirms 3.1 conformance | ✅ **Met by substitution** — `redocly lint` performs the 3.1 structural validation. Same assertion, no second language runtime. |
| 3 | AsyncAPI CLI validates the events file | ✅ **Met by substitution** — `@asyncapi/parser` is the library the CLI wraps; calling it directly also lets the script assert channel and operation counts. |
| 4 | House style ruleset catches missing examples and vague descriptions | 🚫 **Declined, deliberately.** It contradicts the standing decision, in force since `AS-03`, that structural errors fail the gate while style warnings are reported and tolerated — specifications are the reviewed deliverable and are not reshaped to satisfy a linter. All 25 warnings are printed on every run, not suppressed. |
| 5 | Broken specs block merge | ✅ **Met — and only since `AUTH-001`.** Before the `main` ruleset, CI ran on pull requests but nothing prevented merging over a red check. The required status check from `ADR-0001` is what made this true. |

**Unblocked:** `AUTH-020`, `AUTH-021`, `AUTH-022` are now Ready — the server-stub generation phase.
`AUTH-023` is not: it also depends on `AUTH-004` (message bus). The same graph rule as before applies.

**Phase 0 is now half closed** — `AUTH-001` and `AUTH-006` done, `AUTH-002` and `AUTH-005` Ready,
`AUTH-003` and `AUTH-004` still chained behind `AUTH-002`.

---

## Potential Next Steps

### HIGH Priority

None. Every `AUTH-nnn` ticket is either **Done** (`5`: `AUTH-001`, `AUTH-006`, `AUTH-020`, `AUTH-021`, `AUTH-022`)
or **Parked** (`46`) under [`adr/0005-bounded-implementation-slice.md`](adr/0005-bounded-implementation-slice.md).

### Parked

Everything else. `AUTH-002`, `AUTH-005`, `AUTH-023` and the remaining 43 tickets are out of scope under
`ADR-0005` and will not appear here as next steps until that decision is superseded.

### LOW Priority

**`AS-12`: clear the YamlDotNet advisory. Merged and verified on 2026-12-23.** One test-only version change
([plan](implementation-plans/2026-12-23_as-12-yamldotnet-advisory.md), [log](implementation-logs/2026-12-23_as-12-yamldotnet-advisory.md)). The project stays closed.

**Known limit, recorded under `AS-12` (D2 (a)).** The pinned `nswag.consolecore` `14.7.1` tool bundles
`YamlDotNet` `16.3.0`, which is in the range affected by GHSA-r5w3-c3gf-w53h. The dependency audit cannot see
it. The tool reads only the committed specifications. Revisit at the next NSwag update.

Nothing else is authorised. Portfolio integration and Tranche 2 maintenance (`AS-11`, which authorised and closed `AS-C1`
on 2026-12-21) are complete; everything remaining in the `AUTH-nnn` programme is Parked under `ADR-0005`.

**Candidate, not authorised — `AS-C2` (`R-06`): normative specification-pack contradictions outside `R-01`
and pre-v14 ADR amendment headers.** Recorded on 2026-12-21 per `AS-11` Decision `D4` option `(a)` from the
`Antigravity_Gemini_4_v1` code review (keeping `AS-11` narrowly bounded). Scope if ever authorised: align
token-lifecycle Gherkin wording, architecture diagram event name (`UserCreated` -> `UserRegistered`),
`POST /roles` -> `POST /users/{userId}/roles` prose references, AuthN `license` field, missing `specs/`
prefixes in compliance docs, and optional `**Amends tickets:**` headers on historical `ADR-0001`..`ADR-0003`.
This is specification hygiene, not programme work, and requires explicit owner approval before opening a PR.

---

## Sprint Planning Summary

| Sprint | Priority | Items | Total Effort | Start | End |
|---|---|---|---|---|---|
| Sprint 1 — portfolio integration | MEDIUM/LOW | ~~`AS-01`~~..~~`AS-06`~~ (all closed) | 0 hrs remaining | 2026-08-14 | 2026-08-15 |
| Bounded slice (`ADR-0005`) | HIGH | ~~`AUTH-001`~~, ~~`AUTH-006`~~, ~~`AUTH-020`~~, ~~`AUTH-021`~~, ~~`AUTH-022`~~ (all Done) | complete | 2026-08-15 | 2026-08-17 |
| Post-closure maintenance: `AS-12` | LOW | YamlDotNet advisory | Complete | 2026-12-23 | 2026-12-23 |
| Post-closure maintenance | MEDIUM/LOW | ~~`AS-09`~~, ~~`AS-10`~~, ~~`AS-11`~~ (incl. ~~`AS-C1`~~) (all closed) | 0 hrs remaining | 2026-08-18 | 2026-12-21 |
| Remaining programme (`ADR-0005` Parked) | HIGH/MED/LOW | 46 `AUTH-nnn` tickets (`AUTH-002`..`AUTH-005`, `AUTH-010`..`AUTH-016`, `AUTH-023`, `AUTH-030`..`AUTH-084`) | Parked (out of scope) | — | — |

---

## Maintenance Notes

- Include links/paths to affected files when adding new items.
- Update the version number at the top when items change status.
- This file is the source of truth for **status** and ticket headers; **`docs/kanban-content.json`** is
  the source of truth for **ticket content** (description, acceptance criteria, spec rationale, assignee).
  The Kanban HTML is generated from both. Keep the split — do not fork the detail.
- **Closing an `AUTH-nnn` ticket is a two-step edit.** Set its status to `COMPLETE` in its record here, then run
  `npm run kanban:sync` from the repository root. The whole board — card columns, summary counts, and
  ticket content — is **generated** from this file plus `docs/kanban-content.json`
  (`ADR-0004`, `ADR-0007`); it is not hand-edited. `npm run verify` fails (via the `npm run lint:kanban`
  drift-gate) while the committed board disagrees with a fresh generation.
- **Changing a ticket's criteria is a different job from changing its status.** So when a decision changes
  a ticket's **acceptance criteria or spec note**: record the decision as an **ADR** (only ADRs are
  gate-visible), give it an `**Amends tickets:**` line, edit the ticket's entry in
  `docs/kanban-content.json`, and run `npm run kanban:sync` in the same PR. `npm run lint:kanban-content`
  then enforces that the amended ticket cites the ADR. Full convention in [`adr/README.md`](adr/README.md).
  This is not hypothetical: `AUTH-020` sat with four acceptance criteria while this file said five,
  because `AUTH-001`'s deferred criterion 2 was recorded here and never carried into the board.
- **Never promote tickets by reading the closed ticket's `blocks` list.** A ticket becomes Ready only
  when *every* entry in its `blockedBy` is Done, and the two differ often: closing `AUTH-001` promoted
  three of the four it lists, and closing `AUTH-002` would promote five tickets across two phases.
  Nothing derives this since `ADR-0007`, so check the **Blocked by** line of every ticket.
- Cross-reference code review findings in `.review/` once reviews begin.
- Mark completion dates when items move to ✅ Resolved, and record effort actuals against the
  `AUTH-nnn` tickets as they close, since the source carries no estimates.
