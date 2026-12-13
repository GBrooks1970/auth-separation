# Recommendations

[<- Previous: Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z

---

Recommendations are calibrated to the repository's closed, bounded-slice posture (`ADR-0005`): none requires unparking the 46 implementation tickets, and all focus on making the repository's existing evidentiary claims, supply-chain pinning, and documentation airtight. Effort figures are reviewer inferences, not measured benchmarks.

---

## 1. Recommended Refactors

- **Fix DTO generation fidelity and strengthen `DtoFidelityTests` (`R-01`, Priority 1, ~2-3 hours):** Configure NSwag in `services/*/nswag.json` so optional value-type properties emit `Nullable<T>` (`DateTimeOffset?`, `Guid?`, `int?`, `bool?`) rather than non-nullable structs that serialise year-1 defaults; resolve the `PolicyDefinition.subjects` `oneOf` collapse in `AuthZController.g.cs` (either via NSwag template/converter customisation or a minor schema refinement per Q-02); and extend `DtoFidelityTests` to walk nested inline DTO types and assert JSON round-trip serialisation/deserialisation for both `user_id` and `role_key` subjects plus omitted optional fields.
- **Pin `portfolio-kanban-generator@1.0.0` in `devDependencies` and resolve the 3 HIGH npm advisories (`R-02` + `R-03`, Priority 2, ~30 minutes):** Replace `npx --yes portfolio-kanban-generator@1.0.0` in [package.json](package.json) (lines 16, 18) with an exact `devDependencies` pin (`"portfolio-kanban-generator": "1.0.0"`) so `package-lock.json` captures its integrity hash and `npm run verify` runs offline after `npm ci`. Run `npm audit fix` to clear `brace-expansion`, `fast-uri`, and `js-yaml` (all non-breaking dev updates) and verify `npm audit` returns 0 vulnerabilities.
- **Reconcile `docs/backlog.md` and companion documentation (`R-04`, Priority 3, ~45 minutes):** Remove the stale `AUTH-002`/`AUTH-020` items from `Potential Next Steps` (lines 625-650), fix `Risk Summary` (8 resolved `AS-nn` items), `Sprint Planning Summary`, gate list (add `npm run lint:generated`), board `generatedAt` timestamp, AuthN schema count (18), and Redocly warning categories (`info-license*`, not description). Update the six files still naming the HTML board instead of `docs/kanban-content.json` as content owner, and align remaining "enforced" wording with `AS-10`'s "reported by CI" decision.
- **Harden the User Info route-precedence test and fix contradictory docstrings (`R-05`, Priority 4, ~30 minutes):** Assert the matched `ControllerActionDescriptor.ActionName == "GetOwnProfile"` in `The_literal_users_me_route_wins_over_the_templated_one` so the test genuinely fails if `users/{userId}` matches `/v1/users/me`, and correct the misleading GUID-binding XML comments in [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) (lines 107-108) and AuthZ's [StubServesContractTests.cs](services/authz/tests/AuthSeparation.AuthZ.Tests/StubServesContractTests.cs) (lines 18-19).
- **Authorise `AS-C1` and fix static edge cases in `scripts/` (`R-07`, Priority 5, ~1-2 hours):** Add a zero-dependency `node --test` suite exercising bad-input fixtures against all five lint scripts; switch [validate-secrets.mjs](scripts/validate-secrets.mjs) to `git ls-files -z` with explicit error reporting and PKCS#8 encrypted-key detection; update [validate-gherkin.mjs](scripts/validate-gherkin.mjs) for `Rule:` blocks and indented `Feature:`; remove unused `existsSync` from [validate-kanban-content.mjs](scripts/validate-kanban-content.mjs); and replace the hardcoded `(AUTH-020)` summary in [generate-stub-impl.mjs](scripts/generate-stub-impl.mjs).

## 2. Next Steps

Immediate, sequenced actions for the owner:

- **Decide the four recorded owner questions (`Q-01`..`Q-04`):** Specifically whether to open a targeted maintenance item (`AS-11`) for `R-01`..`R-05`, whether `PolicyDefinition.subjects` is fixed in NSwag config or the OpenAPI contract, whether to authorise `AS-C1` (`R-07`), and whether to add a root `README.md` (`R-09`).
- **Land the zero-risk dependency and lockfile hardening PR first (`R-02` + `R-03`):** Move `portfolio-kanban-generator@1.0.0` into `devDependencies`, run `npm audit fix`, confirm `npm ci && npm run verify && npm audit` all exit 0 cleanly offline, and check that `auth-separation_implementation-kanban_v1.html` remains byte-identical.
- **Land the backlog and documentation reconciliation PR (`R-04` + `R-09`):** Clean up the contradictory sections of `docs/backlog.md`, align content-ownership and drift-reporting prose across READMEs and `docs/project-contract.md`, add `artefacts/` and `_site/` to `.gitignore`, and optionally add a concise root `README.md` pointer.
- **Land the DTO fidelity and route-precedence test fix PR (`R-01` + `R-05`):** Update `services/*/nswag.json` (and schema/template per `Q-02`), regenerate stubs with `npm run generate`, strengthen `DtoFidelityTests` and `StubServesContractTests`, and verify all three gates (`npm run verify`, `dotnet test AuthSeparation.sln`, `npm run lint:generated`) pass green on both Windows and Linux CI.
- **Schedule a targeted spec-hygiene review (`R-06`):** If the specification pack will be reused by future showcases or readers, fix the unambiguous contradictions (token-lifecycle password-change scenario, AsyncAPI `UserDeleted` publish operation and signature envelope, `UserCreated` diagram typo, AuthN `license: MIT`).

## 3. Future Project Ideas

Long-term enhancements framed outside the closed bounded slice (suited to a future reopening or sibling showcase):

- **Executable contract-fidelity benchmark across two generators/languages:** Generate a second server stub set (for example TypeScript or Go) from the exact same `specs/*.yaml` contracts alongside the .NET 9 stubs and compare how each generator handles `allOf`, `oneOf`, optional structs, and path-item parameters - turning `R-01` into an explicit cross-stack SDD comparison.
- **Wire a dry-run Gherkin binding check without implementing services:** Add a lightweight Cucumber/Reqnroll parse-and-tag lint step (or `@authn`/`@authz`/`@userinfo`/`@compliance` tagging convention) plus automated cross-checking that every HTTP path and event name cited in `features/*.feature` exists in `specs/*.yaml`, preventing spec-to-Gherkin drift (`R-06`) while `AUTH-070` stays parked.
- **Add a Schemathesis 501 conformance smoke check against the generated stubs:** Run Schemathesis in a stub-aware mode (or verify `501` and `404`/`405` routing boundaries across generated parameter fuzzing) to exercise path-parameter binding and content-type handling beyond empty `"{}"` payloads.
- **Promote `portfolio-kanban-generator` and `generate-stub-impl.mjs` hygiene patterns portfolio-wide:** Standardise exact `devDependencies` pinning (no runtime `npx --yes` in required CI gates) and automated negative-control tests (`AS-C1`) across all portfolio projects that share the Kanban generator and custom verdict scripts.

---

[<- Previous: Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)
