---
version: 1
created: 2026-12-23T17:51Z
updated: 2026-12-23T19:29Z
project: auth-separation
type: implementation-plan
item: AS-12
status: implemented
approved: "2026-12-23"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-23"
delivered-by: Codex under separate owner merge authority
pull-request: https://github.com/GBrooks1970/auth-separation/pull/30
merge-commit: aff8ae0c73344bc39bd6fee2254a222a4b182e16
language: en-GB
---

# AS-12: clear the YamlDotNet advisory that fails the dependency audit

**Goal.** Return the `Dependency audit` workflow to green with a real fix, so that maintenance pull requests on this closed project show a truthful result.

  - **Scope.** One version change: `YamlDotNet` `18.1.0` to `18.1.2` in `services/testing/AuthSeparation.Testing/AuthSeparation.Testing.csproj`, with the matching records.
  - **Out of scope.** Specifications, generated stubs, npm packages, the NSwag tool, the audit policy, the `main` ruleset and all 46 parked `AUTH-nnn` tickets.
  - **Acceptance.** `npm run audit:deps` exits 0 across all seven .NET projects, all 112 tests pass, and no generated file changes.

## Evidence gathered before planning

Inspected on 2026-12-23 at `origin/main` `29e77d4`, in a separate worktree. Trials used scratch copies outside the repository.

### Finding

| Field | Evidence |
|---|---|
| Advisory | [GHSA-r5w3-c3gf-w53h](https://github.com/advisories/GHSA-r5w3-c3gf-w53h), CVE-2026-142212, High, CVSS 7.5 (availability only) |
| Affected and fixed | Below `18.1.2`. First fixed version `18.1.2`, which is also the latest stable release |
| Defect | `YamlStream.Load` overflows the stack when a mapping key is a sequence that aliases itself. The process ends and the error cannot be caught |
| Why it appeared now | GitHub reviewed the advisory at 2026-12-21T23:22Z. The last green audit (run 50923472219) started at 23:17Z, five minutes earlier |
| Where installed | Direct in `AuthSeparation.Testing`. Transitive in the AuthN, AuthZ and UserInfo test projects through their project references |

  - **Audit re-run.** Unchanged from failing run [51395211097](https://github.com/GBrooks1970/auth-separation/actions/runs/51395211097): four entries, one package, one advisory. The npm audit reports 0 vulnerabilities.
  - **Cause.** No repository change caused the failure. Pull request #29 changes npm files and documents only.

### Reachability: not reachable

  - **The vulnerable API is not called.** The only use is `Contract.cs`, which calls `Deserialize<Dictionary<object, object>>`. No source file uses `YamlStream` or the representation model.
  - **The call that is made is unaffected.** A probe passed the same self-aliasing document to both entry points:

| Version | `YamlStream.Load` | `Deserialize` as used here |
|---|---|---|
| `18.1.0` | Process ended with a stack overflow | Completed, exit 0 |
| `18.1.2` | Completed, exit 0 | Completed, exit 0 |

  - **The input is trusted.** The tests read only the three OpenAPI files committed in `specs/`.
  - **The published stubs do not contain it.** No project under `services/*/src` references `AuthSeparation.Testing`.

### Trial of the fix

With only the version changed: the audit script reported `no vulnerable packages -- 7 project(s) verified clean` and exited 0, and `dotnet test` passed 112 of 112 (AuthN 40, AuthZ 42, UserInfo 30).

### Related observation

The pinned `nswag.consolecore` `14.7.1` tool bundles its own `YamlDotNet.dll`, version `16.3.0`, which is in the affected range. The audit cannot see it because it is inside a tool package. The tool runs only during generation and reads the same committed specifications. Whether NSwag calls `YamlStream.Load` was not tested. This plan does not change it (decision D2).

## Proposed design

Change the one direct reference. The three transitive entries follow it. The fix is a patch release within the same minor version.

| Alternative | Reason not chosen |
|---|---|
| Record an exemption | A fix exists, and the policy allows exceptions only when none does |
| Pin the package in each test project | Adds three references to maintain for no gain |
| Replace the YAML library | Out of proportion for a test-only patch |

**Risk.** Low. A parsing difference would show in the contract and DTO tests, which derive their expectations from the parsed specifications.

## Steps

1. After approval, record the decision here and in the index, then commit both on `maint/yamldotnet-advisory` before any other change.
2. Change `18.1.0` to `18.1.2` in `AuthSeparation.Testing.csproj`.
3. Run the verification below.
4. Add `AS-12` to `docs/backlog.md` with its next version number, and write a short implementation log. The project stays closed.
5. Push and open one pull request.

Pause for a new decision if another package must change, a generated file changes, or the audit reports a new finding.

## Verification

  - **Repository gates.** `npm run verify`, `dotnet test AuthSeparation.sln`, `npm run lint:generated` and `npm run audit:deps`.
  - **Negative control.** Run the audit script with `18.1.0` restored: it must exit 1 and name the advisory. Return to `18.1.2`: it must exit 0.
  - **Diff check.** Nothing changes under `services/*/src/*/Generated/`, `specs/` or `package-lock.json`.
  - **Hosted checks.** `Validate specifications`, `Build and test services` and `Dependency audit` pass. The `.csproj` change triggers the audit.

## Delivery

One pull request, merged only on the owner's separate decision. After the merge, check CI on the merged commit and run `Dependency audit` on `main` by manual dispatch, since it does not run on pushes.

**Pull request #29.** The two can merge in either order. Both edit `docs/backlog.md`, so the second needs a small reconciliation. #29 turns green on the audit once it includes this fix. The audit is not a required check, so it does not block #29.

## Rollback

Revert the merge commit. The previous version returns, and with it the audit failure. No data, contract or published output is affected.

## Decisions put to the owner

  - **D1. Reopen the closed project for this one maintenance item?**
      - (a) Yes, as `AS-12` with the scope above. **Recommended.**
      - (b) No. The weekly audit then keeps failing.
  - **D2. What should happen about the YamlDotNet copy inside NSwag?**
      - (a) Record it in the backlog as a known limit, to revisit at the next NSwag update. **Recommended**, because it reads only committed files and changing NSwag could change the generated stubs.
      - (b) Plan an NSwag update separately.

## Owner authorisation

The project owner approved version 1 on 2026-12-23, replying "Approve both" to this plan and its sibling in the other repository, with the recommended options: D1 (a) and D2 (a). The approval covers the scope above, the push and one pull request. The merge needs a separate owner decision.

> On 23 December 2026 the project owner separately authorised the merge
> of Auth #30 only, followed by CI verification and a manual dependency
> audit of the merged revision.

## Outcome

**2026-12-23, implemented and verified locally.** The version change is the only dependency change. All four gates passed, and the negative control failed as intended. Details are in the [implementation log](../implementation-logs/2026-12-23_as-12-yamldotnet-advisory.md).

  - **Difference from the plan.** Pull request #29 merged before this work was pushed, so the branch was rebased onto `4daffe8`. Nothing needed reconciling.
  - **Hosted review.** [CI](https://github.com/GBrooks1970/auth-separation/actions/runs/51401425692)
    and the [dependency audit](https://github.com/GBrooks1970/auth-separation/actions/runs/51401426010)
    passed on `9942a8b`. On 23 December the owner separately authorised
    [#30](https://github.com/GBrooks1970/auth-separation/pull/30). It merged
    at 19:21:51 UTC as [`aff8ae0`](https://github.com/GBrooks1970/auth-separation/commit/aff8ae0c73344bc39bd6fee2254a222a4b182e16).
    Its parents were `4daffe8` and `9942a8b`. Its tree matched the reviewed head.
  - **Main verification.** [Both CI jobs](https://github.com/GBrooks1970/auth-separation/actions/runs/51417751509)
    passed with 17 script tests, 112 .NET tests, no generated drift and
    25 OpenAPI warnings. The [manual audit](https://github.com/GBrooks1970/auth-separation/actions/runs/51417815238)
    on the same SHA found zero npm vulnerabilities and verified seven clean
    .NET projects. Pages did not apply. A disposable copy reproduced all four
    findings with `18.1.0` and passed again with `18.1.2`.
  - **Delivered.** The NSwag tool's bundled copy remains a separate follow-up
    under D2. The project's bounded scope and parked tickets are unchanged.
