# Implementation log: AS-12, clear the YamlDotNet advisory

**Date:** 2026-12-23
**Backlog item:** AS-12
**Plan:** [approved version 1](../implementation-plans/2026-12-23_as-12-yamldotnet-advisory.md)
**Branch:** `maint/yamldotnet-advisory`, rebased onto `main` at `4daffe8`

## What was built

`YamlDotNet` moved from `18.1.0` to `18.1.2` in `AuthSeparation.Testing.csproj`. This clears GHSA-r5w3-c3gf-w53h, which failed the dependency audit in one direct and three transitive places. The project stays closed.

## What was learned

  - **The flaw was never reachable here.** The tests use `Deserialize`, not the affected `YamlStream.Load`, and read only committed specifications.
  - **The NSwag tool carries its own copy.** `nswag.consolecore` `14.7.1` bundles `YamlDotNet` `16.3.0`, which the audit cannot see. The owner chose to record it as a known limit (D2 (a)).
  - **A new worktree needs a restore first.** Without one, the audit script fails with `dotnet list exited with status 1`, before it can check any package.

## Verification (local, Windows)

| Check | Result |
|---|---|
| `npm run verify` | Exit 0, seven legs, 17 of 17 script tests |
| `dotnet test AuthSeparation.sln` | 112 of 112 passed (AuthN 40, AuthZ 42, UserInfo 30) |
| `npm run audit:deps` | Exit 0, seven .NET projects clean, 0 npm vulnerabilities |
| `npm run lint:generated` | Exit 0, no content change in generated files |
| Negative control: `18.1.0` in a scratch copy | Audit exit 1, naming the advisory in all four projects |

Hosted checks and the merge are recorded in the plan's Outcome.
