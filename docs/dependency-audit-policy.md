# Dependency Audit Policy

This repository has two dependency ecosystems:

1. **Node.js (dev-only specification and board tooling)** pinned in `package.json` and `package-lock.json`. Zero production npm dependencies exist.
2. **.NET 9 (generated ASP.NET Core stubs and xUnit test suites)** across all seven projects in `AuthSeparation.sln`, pinned via `global.json` and `.config/dotnet-tools.json`.

## Severity thresholds and fail-closed guarantees

| Ecosystem | Command | Failure threshold | Fail-closed guarantee |
|---|---|---|---|
| npm (production) | `npm audit --package-lock-only --omit=dev` | Any advisory (`low` and above) | Uses lockfile directly without executing install scripts; exits non-zero on any finding or registry error. |
| npm (development) | `npm audit --package-lock-only --audit-level=high` | `high` and `critical` | Moderate and low dev-only advisories are captured in `audit-evidence/npm-audit.json` for triage without breaking unrelated PRs; high and critical fail the audit. |
| .NET 9 NuGet (all 7 projects) | `node scripts/check-dotnet-audit.mjs` | Any advisory (`low` and above, top-level or transitive) | `dotnet list package --vulnerable` exits `0` even when advisories exist. `scripts/check-dotnet-audit.mjs` parses `--format json` and fails closed on non-zero CLI exit, empty or malformed JSON, missing expected projects, restore/audit errors, or any reported vulnerability. |

Run the combined local check at any time with:

```bash
npm run audit:deps
```

## Automation cadence and separation from required checks

`.github/workflows/dependency-audit.yml` runs:

- **Weekly on schedule:** every Monday at `06:00 UTC` (`cron: '0 6 * * 1'`).
- **On demand:** via `workflow_dispatch`.
- **On dependency pull requests:** whenever a PR changes `.github/workflows/dependency-audit.yml`, `package.json`, `package-lock.json`, any `*.csproj`, `global.json`, `.config/dotnet-tools.json`, or `scripts/check-dotnet-audit.mjs`.

Every run uses least-privilege `contents: read`, `persist-credentials: false`, `SCARF_ANALYTICS: "false"`, and 40-character SHA-pinned GitHub Actions, and uploads `audit-evidence/` (`npm-audit.json` and `nuget-audit.json`) for 7 days (`if: always()`).

This workflow is deliberately separate from the required `Validate specifications` check so an external advisory published upstream never blocks an unrelated documentation or handover PR on a closed repository.

## Remediation and waiver rules

- **Default action:** remediate promptly via non-forcing lockfile refresh (`SCARF_ANALYTICS=false npm audit fix`) or targeted NuGet package update, followed by `npm run verify`, `dotnet test AuthSeparation.sln`, `npm run lint:generated`, and `npm run audit:deps`.
- **No silent waivers:** advisories must never be suppressed in workflow scripts or ignored via `.nswag` / audit flags without owner authority.
- **Exception path:** if a transitive dev-only advisory has no upstream fix, record an explicit, time-bounded owner decision in `docs/backlog.md` (naming the GHSA ID, affected package, blast radius, and review date) rather than muting the check.
