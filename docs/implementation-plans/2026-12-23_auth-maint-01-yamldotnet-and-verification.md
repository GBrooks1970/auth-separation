---
version: 1
created: 2026-12-23T18:48Z
updated: 2026-12-23T19:26Z
project: auth-separation
type: implementation-plan
item: AUTH-MAINT-01
status: in-progress
approved: "2026-12-23"
approved-by: project owner
merge-authority: owner
delivered: in-progress
language: en-GB
---

# AUTH-MAINT-01 v1 · Verify the YamlDotNet repair and align Auth checks

**Goal.** Prove the fix on Auth main and give engineers the same four checks in the [contract](../project-contract.md#gates), README, plan template and prompt registry.

## Evidence gathered before planning

  - On 23 December 2026, Auth main `4daffe8` pinned YamlDotNet `18.1.0` in `services/testing/AuthSeparation.Testing/AuthSeparation.Testing.csproj`. One [high-severity advisory](https://github.com/advisories/GHSA-r5w3-c3gf-w53h) affects the shared test project and three dependent suites. The first patched version is `18.1.2`.
  - [AS-12 PR #30](https://github.com/GBrooks1970/auth-separation/pull/30) already proposes that pin. At `9942a8b`, [CI](https://github.com/GBrooks1970/auth-separation/actions/runs/51401425692) passed 112 .NET and 17 script tests. The [audit](https://github.com/GBrooks1970/auth-separation/actions/runs/51401426010) cleared both npm checks and all seven .NET projects. Merge and main verification were pending at review.
  - The root README, planning template and Library registry at `c74535b` omit the fourth check. The versioned overview already mentions it. The solution audit needs restored project assets.

## Proposed design

Reuse AS-12 to avoid competing dependency changes. Preserve the [audit policy](../dependency-audit-policy.md), CI triggers, specifications, generated stubs, lockfiles and 46 parked tickets. NSwag 14.7.1 bundles a separate YamlDotNet copy outside the solution audit. Retain the AS-12 follow-up. No waiver, release or portfolio registration is in scope.

## Steps after explicit approval

1. Recheck owner authority, remote heads and concurrent plans. Local Auth `61e7e6e` and Library `a844f12` lag main. Preserve this proposal and reconcile its row with the latest indexes, including AS-12. Commit the approved plan and index before edits in each repository. Keep original decisions private and publish role summaries only.
2. Await separate owner approval and integration of #30. Verify the reviewed pin, merged CI and a manually dispatched dependency audit on that exact main SHA. The audit has no push trigger. Reuse matching evidence. Stop if the repair changes materially, closes unmerged or fails.
3. Update Auth `README.md` and `docs/templates/implementation-plan.template.md` to distinguish setup from the four required checks. Link the policy and explain the separate hosted audit.
4. In the Library, append `npm run audit:deps` only to the `auth-separation` gates in `registry.yml`. Regenerate `README.md` with `python tools/render-registry.py`. Add a standalone assertion for all four ordered commands in `tools/tests/test_registry_semantics.py`. Preserve the other 18 rows.

## Verification

Use Node 24 and the .NET 9 SDK selected by `global.json`. Run in a clean Auth checkout.

```sh
npm ci
dotnet tool restore
dotnet restore AuthSeparation.sln
npm run verify
dotnet test AuthSeparation.sln
npm run lint:generated
npm run audit:deps
```

  - Require the test counts above, unchanged generated Git blobs and clean audits. In a disposable copy restore `18.1.0`, restore the solution and require exit 1 naming the advisory. Repeat with `18.1.2` and require exit 0. A tooling error fails this control.
  - With Python 3.13 and pinned Library requirements, run `python tools/render-registry.py --check`, `python tools/check-library.py` and `python -m unittest discover -s tools/tests` standalone and in the workspace. Remove the audit gate in a copy, confirm the assertion fails, then restore and pass. Compare all four sources against the contract.

## Delivery and rollback

Use separate `codex/auth-maint-01` branches and draft PRs, Auth first. Each merge needs owner approval. Repeat applicable checks on each merged revision. Record SHAs, results, skips and remaining risks in the plans and indexes. Hold on failure. Withdraw drafts or seek a scoped revert of the affected guidance and test. Retain the patched dependency.

## Decisions put to the owner

  - **D1.** Use #30 as the sole dependency repair and require verified main evidence? Recommended.
  - **D2.** Align the README, template and registry with the existing contract? Recommended.
  - **D3.** Add the permanent registry check and run both disposable controls? Recommended.

## Owner authorisation

> The project owner approved AUTH-MAINT-01 v1 on 23 December 2026 with D1,
> D2 and D3, including both verification controls and scoped draft PRs.
> The owner retains every merge decision. Auth #30 was authorised separately.

## Outcome

### 23 December 2026 · Review in progress

  - Approval commit `333112a` preceded the changes in this repository.
  - The owner separately authorised [Auth #30](https://github.com/GBrooks1970/auth-separation/pull/30).
    Its merged tree at `aff8ae0` matched the reviewed `9942a8b`.
    [Main CI](https://github.com/GBrooks1970/auth-separation/actions/runs/51417751509)
    passed 112 .NET and 17 script tests with 25 OpenAPI warnings.
    The [manual audit](https://github.com/GBrooks1970/auth-separation/actions/runs/51417815238)
    passed both npm checks and all seven .NET projects on that revision.
  - In an isolated copy of the merge, `18.1.0` reproduced the advisory
    in four test projects (exit 1, zero tooling errors). After restoring
    `18.1.2` and the solution, the same audit passed (exit 0).
  - The README and template now distinguish the three setup commands
    from the four checks. The separate Library change tracks the same
    commands. The NSwag follow-up remains in the [backlog](../backlog.md).
  - Owner merge approval and verification on the integrated revision remain pending.
