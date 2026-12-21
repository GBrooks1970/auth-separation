# Auth Separation

The [versioned specification overview](auth-separation_README_v1.md) explains
how authentication, authorisation and user information are separated. Read
the [architecture](auth-separation_architecture_v1.md) before the
[API and event contracts](specs/README.md). The machine-readable contracts
govern the generated services.

## Development Workflow

  - **What governs this change?** Start with the [backlog](docs/backlog.md),
    [project contract](docs/project-contract.md) and
    [plan index](docs/implementation-plans/_index.md). The project is closed.
    [ADR 0005](docs/adr/0005-bounded-implementation-slice.md) keeps the
    remaining tickets parked. [ADR 0006](docs/adr/0006-implementation-stack-dotnet.md)
    defines the .NET implementation. A documentation change does not reopen a ticket.
  - **Does it need a plan?** Record the reason for exempt work such as
    read-only investigation, planning, routine factual corrections or logs.
    For a substantive change, first review the affected specifications.
    Copy the [template](docs/templates/implementation-plan.template.md) into
    `docs/implementation-plans/`, index the proposal and present it in full.
    Stop for explicit owner approval of that version.
  - **May work proceed?** Commit the approved plan and index before editing.
    Record the owner role, date, scope and merge authority. Check again on
    start, resume, each iteration and before delegation. Missing, withdrawn
    or superseded approval stops work. For a material change retain the old
    plan, link a replacement in both directions and seek fresh approval.
  - **What proves delivery?** Run all three checks below. Keep the evidence
    in the plan, including failures and skips. Submit a scoped draft and
    seek a separate owner decision for each merge. Check the merged revision
    before recording delivery in the plan and index. Update the backlog and
    handover as applicable without changing parked scope.

## Verification

Use Node 24, the SDK selected by [global.json](global.json) and the
[pinned tool manifest](.config/dotnet-tools.json). In a clean checkout run

```sh
npm ci
dotnet tool restore
npm run verify
dotnet test AuthSeparation.sln
npm run lint:generated
```

The specification and board checks, service tests and generated-file check
are separate. Inspect both CI lanes. Regeneration must leave the working
tree clean. Change the specification first and never hand-edit generated
stubs. The [project contract](docs/project-contract.md) explains the gates
and the evidence to retain.
