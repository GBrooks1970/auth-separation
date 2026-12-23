---
version: 1
created: YYYY-MM-DDTHH:MMZ
updated: YYYY-MM-DDTHH:MMZ
project: auth-separation
type: implementation-plan
item: item-reference
status: proposed
approved: in-progress
delivered: pending
language: en-GB
---

<!--
Copy to docs/implementation-plans/YYYY-MM-DD_<item>-<slug>.md. Use UTC,
replace the prompts and add a relative link to the adjacent _index.md.
Keep earlier rows. Update the index and updated time at every transition.

Before presentation use draft with both milestones pending. The header
above is for presentation. Stop until the owner explicitly approves this
version. Then set status to approved, quote the approval date as "YYYY-MM-DD"
and add approved-by and merge-authority. Commit the decision and index first.
Use in-progress for status and delivered when work starts. After acceptance,
set status to implemented and quote the delivery date. Add delivered-by,
pull-request and merge-commit when applicable. Explain any missing
integration in Outcome. Keep language last.

Recheck on start, resume, each iteration and before delegation. Hold work
if approval is missing, withdrawn or superseded. For a material change
retain this file and write a new _v2.md version (then _v3.md, and so on).
Increment version and explain the changes. Use adjacent filenames in
supersedes on the new plan and superseded-by on the superseded plan.
Explain the stop and its reason in the body. Keep earned dates and seek
fresh approval. Never transfer approval.
-->

# [Item and intended result]

**Goal.** [State who benefits and how to recognise success.]

  - **Scope.** [What changes? What stays outside this decision?]
  - **Acceptance.** [Which observable results are required?]

## Evidence gathered before planning

[Record the inspected revision, decisions, current behaviour, read-only
checks, exemptions, competing work and unresolved gaps.]

## Proposed design

[Describe the change, interfaces, alternatives, risks and mitigations.]

## Steps

1. [Identify the governing records and review any specification change first.]
2. [List files, dependencies, versions and ordered edits.]
3. [State the conditions that require a pause or a new decision.]

## Verification

From the repository root, prepare a clean checkout with Node 24 and the
.NET 9 SDK selected by `global.json`. Restore the solution before auditing.

```sh
npm ci
dotnet tool restore
dotnet restore AuthSeparation.sln
```

Run all four [contract checks](../project-contract.md#gates).

```sh
npm run verify
dotnet test AuthSeparation.sln
npm run lint:generated
npm run audit:deps
```

  - Record each result, any warnings or skips, both CI jobs and the tested
    commit. Confirm regeneration leaves all generated files unchanged.
  - Check npm and all seven .NET projects against the
    [audit policy](../dependency-audit-policy.md). The separate hosted audit
    runs weekly, on relevant dependency PRs and on manual dispatch. A push
    to `main` does not trigger it. Match hosted evidence to the tested commit.

[Include a negative control that must fail and recover. Repeat the checks
on the merged revision and any published output.]

## Delivery

[Name the branch, review boundaries, evidence and handover. Each merge
requires its own owner decision.]

## Rollback

[Describe reversal, retained history and checks for recovery.]

## Decisions put to the owner

  - **[Question?]** [Options, recommendation, decision and date.]

## Owner authorisation

[Stop here until approval. Record the owner role, date, version, scope and
merge limits. Keep the original decision privately and use a quoted role
summary in a public record.]

## Outcome

[Append dated results, commits, PRs, evidence links, deviations, skipped
checks and outstanding actions. Preserve the original design.]
