---
version: 1
created: 2026-12-21T15:45Z
updated: 2026-12-21T16:03Z
local-edition-created: 2026-12-21T15:57Z
project: auth-separation
type: implementation-plan
item: LIFECYCLE-P7-B4
status: in-progress
approved: "2026-12-21"
approved-by: project owner
merge-authority: owner
delivered: in-progress
language: en-GB
---

# Auth Separation development workflow · LIFECYCLE-P7-B4 v1

**Goal.** An engineer or agent using this checkout alone can find the
current decision, seek approval and verify delivery. This local edition
records the approved design for this project. The owner retains the original
decision privately.

## Evidence gathered before planning

Read-only inspection and planning are routine exemptions. Main at
`040d60a` was the reference for this review. The closed project has a
[versioned overview](../../auth-separation_README_v1.md), a
[contract](../project-contract.md) and no plan index or template.
[ADR 0005](../adr/0005-bounded-implementation-slice.md) preserves the
bounded scope. [ADR 0006](../adr/0006-implementation-stack-dotnet.md)
governs the generated stubs.

## Proposed design

Add a short `README.md` for discovery and a link back from
`auth-separation_README_v1.md`. Keep the existing overview authoritative
and read the architecture before the specifications. Add
`docs/templates/implementation-plan.template.md` alongside the new index.
A second copy of the specification would risk drift. Leave specifications,
generated services, backlog, board, dependencies and CI unchanged.

## Steps

1. Check the current decision, local contract, [backlog](../backlog.md)
   and open work. Commit this scoped decision and [index](_index.md)
   before editing guidance.
2. Apply the project-specific changes above. Keep one workflow section.
   Preserve earlier rows and decisions. Use project-relative paths with
   exact case and no dependency on an adjacent repository.
3. Verify the final tree and open a scoped draft. Repeat acceptance on
   the integrated revision before recording delivery in this plan and index.

## Verification

Use Node 24 and `npm ci`. Respect `global.json` and the tool manifest.
Run `dotnet tool restore`, `npm run verify`, `dotnet test AuthSeparation.sln`
and `npm run lint:generated`. Require both CI lanes and an unchanged
generated tree. The board-only Pages workflow should skip these paths.

In disposable copies check every new local link, case and heading.
Remove the workflow heading and break the index link separately.
Both checks must fail, then pass after restoration. Exercise a proposal,
approval, a replacement and a broken reverse link. Simulate missing,
withdrawn and superseded authority at start, resume, each iteration and
delegation. Require all 12 holds and the four approved controls. Record
which results were simulated.

## Delivery and rollback

Use `codex/lifecycle-p7-b4`. The owner decides each merge and any
material scope change. Withdraw the draft if verification fails. After
integration preserve the evidence, propose a reviewed correction or revert,
repeat the affected checks and hold dependent registration until recovery.

## Decisions put to the owner

  - **Scope.** Adopt the local workflow without changing project status.
  - **Design.** Provide a discoverable root entry without renaming the
    authoritative versioned document or reopening the project.
  - **Publication.** Submit a project-only draft with role-based approval.
    Keep original decision wording private.

## Owner authorisation

> The project owner approved LIFECYCLE-P7-B4 v1 on 21 December 2026,
> including the design above, verification and draft publication.
> The owner retains each merge decision.

## Outcome

### Local checks on 21 December 2026

Approval record `de1df5d` preceded guidance in `746abf1`. A clean checkout
on Windows used Node 24.22.3, .NET SDK 9.0.321 and NSwag 14.7.1.

  - All six verification steps passed. OpenAPI reported 25 warnings.
    The solution passed 101 tests with none skipped. All six generated
    C# files matched Git after the repository's LF normalisation.
  - A separate npm audit reported three high-severity transitive development
    entries. The production-only audit returned zero. Dependency changes
    are outside this documentation review.
  - The standalone export passed 22 local links and anchors. The heading,
    path and reverse-link controls failed as expected and recovered.
    The approval rehearsal simulated 12 holds and four permitted controls.

Delivery remains in progress until the owner decides on integration and
the merged revision passes verification.
