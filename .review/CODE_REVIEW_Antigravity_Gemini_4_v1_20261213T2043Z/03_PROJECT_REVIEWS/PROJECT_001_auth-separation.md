# Project Review: auth-separation

[<- Previous: Risks and Issues](../02_RISKS_AND_ISSUES.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Cross-Project Analysis ->](../04_CROSS_PROJECT_ANALYSIS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z

---

**Stack:** Three OpenAPI 3.1 contracts, one AsyncAPI 3.0 event contract, seven Gherkin feature files (21 scenarios), five compliance/database/topology Markdown specs, C# / .NET 9 ASP.NET Core generated 501 server stubs (NSwag 14.7.1 + custom Node subclass generator), xUnit + `WebApplicationFactory` test projects, and a Node 24 verification toolchain (`@redocly/cli`, `@asyncapi/parser`, `@cucumber/gherkin`, `portfolio-kanban-generator`).

**Intent:** Establish a technology-agnostic Specification Driven Development reference pack for separating AuthN (PCI scope), AuthZ (SOC 2 scope), and User Info (GDPR scope), proving via a bounded implementation slice (`ADR-0005`) that the contracts precede code and generate compiling, serving skeletons.

---

## 1. Architecture and Design Patterns

- **Clear bounded-context separation by regulatory risk:** AuthN isolates credentials and token issuance (PCI-style boundary), AuthZ isolates roles, permissions, policy evaluation, and a separated append-only decision audit store (SOC 2 boundary), and User Info isolates encrypted PII, preferences, and GDPR consent records. Access tokens deliberately carry no role or permission claims so permission changes take effect immediately via AuthZ.
- **Faithful contract-first stub boundary:** Each service (`services/{authn,authz,userinfo}/`) consists of a 24-line hand-written `Program.cs` wiring `AddControllers().AddNewtonsoftJson()` and `MapControllers()`, paired with two generated files under `Generated/`: the NSwag abstract base (`*Controller.g.cs`) and the concrete 501 implementation derived mechanically by [generate-stub-impl.mjs](scripts/generate-stub-impl.mjs).
- **Mechanical generation gap exposed (`R-01`):** Relying on NSwag's default schema generation without custom `oneOf` handling or nullable optional value-type configuration silently dropped the `role_key` branch of `PolicyDefinition.subjects` in [AuthZController.g.cs](services/authz/src/AuthSeparation.AuthZ/Generated/AuthZController.g.cs) (lines 622-638) and turned optional structs (`expires_at`, `withdrawn_at`, `updated_at`, `IntrospectionResponse.*`) into non-nullable value types across all three services.
- **Clean separation of planning authority:** `docs/backlog.md` owns ticket status and dependency headers, `docs/kanban-content.json` owns descriptions and acceptance criteria, and [auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html) is a pure zero-dependency generated artefact (`ADR-0004` amendment).

## 2. Code Quality and Maintainability

- **Readable, well-motivated tooling:** The five scripts in `scripts/` and [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) carry clear rationale comments explaining non-obvious design choices (for example why `check-generated.mjs` uses `git diff` instead of `git status` for `.gitattributes` CRLF/LF normalisation, and why `Contract.PathParameters` inspects both path-item and operation levels).
- **Untested lint scripts with subtle defects (`R-07`):** None of the five Node scripts has automated negative-control tests (`AS-C1`). [validate-secrets.mjs](scripts/validate-secrets.mjs) (lines 65, 80-82) silently skips unreadable files and omits `-z` on `git ls-files`; [validate-kanban-content.mjs](scripts/validate-kanban-content.mjs) (line 46) imports unused `existsSync`; [generate-stub-impl.mjs](scripts/generate-stub-impl.mjs) (line 79) stamps `(AUTH-020)` on AuthZ and User Info generated overrides.
- **Controlled triplication across services:** `Program.cs`, `nswag.json`, `appsettings.json`, `DtoFidelityTests.cs`, and `StubServesContractTests.cs` are near-identical across the three services. While `AuthSeparation.Testing` extracted [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs), assertion boilerplate remains repeated across 574 lines of C# test code (accepted by the owner in `AS-10` while bounded to three services).
- **Unlocked verification tool (`R-02`):** `package.json` invokes `npx --yes portfolio-kanban-generator@1.0.0` outside `devDependencies` and `package-lock.json`, creating a network and supply-chain dependency inside `npm run verify`.

## 3. Test Coverage, Runtime Lifecycle, Data Setup, and Deferred Scope

- **Implemented suite health (101/101 passing):** `dotnet test AuthSeparation.sln` passes cleanly in ~5 seconds (AuthN: 37, AuthZ: 38, User Info: 26). Every operation declared in the three OpenAPI files (12 + 14 + 10 = 36) is derived dynamically via [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) and exercised over in-process HTTP via `WebApplicationFactory<Program>`, alongside 47 per-schema reflection tests and 18 guard/negative tests.
- **Runtime lifecycle, isolation, waits, and suite stability:** All 101 tests run in-process against ASP.NET Core `TestServer` using `IClassFixture<WebApplicationFactory<Program>>`. Because the stubs are stateless and perform no I/O, DB access, or background work, there are zero flaky sleeps, zero race conditions, zero Docker dependencies, and deterministic execution. Minor lifecycle hygiene gap: `HttpClient`, `HttpRequestMessage`, and `HttpResponseMessage` instances are created without `using` disposal (`R-09`).
- **Data setup and API/token/auth assumptions:**
  - `StubServesContractTests` sends an empty JSON body `"{}"` with `application/json` on `POST`/`PUT`/`PATCH` and fills path templates with `00000000-0000-0000-0000-000000000000` (for `uuid`) or `"sample"` (for strings).
  - **No auth/token enforcement exists in the stubs:** Although 27 of 36 operations declare `bearerAuth` or `serviceAuth` security schemes in OpenAPI, `Program.cs` wires no authentication/authorisation middleware (deliberately out of scope under `ADR-0005` / `AUTH-050`).
  - **No request validation exists in the stubs:** Generated controllers omit `[ApiController]` and `:guid` route constraints, so invalid bodies and non-GUID segments bind to defaults and return 501.
- **Two assertion blind spots (`R-01`, `R-05`):** `DtoFidelityTests` checks only top-level property names of named schemas (missing `Subjects` `oneOf` collapse and optional struct nullability), and User Info's `The_literal_users_me_route_wins_over_the_templated_one` asserts only HTTP 501, which does not distinguish `GetOwnProfile` from `GetProfile`.
- **Deferred / parked coverage vs implemented:** All 46 remaining `AUTH-nnn` tickets are explicitly **Parked** under `ADR-0005` - including persistence (`AUTH-010`..`016`), AsyncAPI codegen (`AUTH-023`), all business logic (`AUTH-030`..`044`), JWT/event/cache integration (`AUTH-050`..`053`), compliance hardening (`AUTH-060`..`063`), and the entire Phase 6 verification suite (`AUTH-070` Gherkin execution for 21 scenarios, `AUTH-071` Schemathesis contract fuzzing, `AUTH-072` AsyncAPI payload verification, `AUTH-073`/`074` load testing, `AUTH-075` penetration test). Only grammar/count parsing of the 21 Gherkin scenarios runs today (`npm run lint:gherkin`).

## 4. Documentation Quality and Backlog Alignment

- **Strong architectural and decision records:** The six ADRs in `docs/adr/` and [docs/project-contract.md](docs/project-contract.md) are unusually lucid, honest about trade-offs, and capture real engineering traps.
- **Internal backlog drift (`R-04`):** [docs/backlog.md](docs/backlog.md) v21 contradicts its own closure banner: `Potential Next Steps` (lines 625-650) still lists `AUTH-002` as "the only Ready P0" and `AUTH-020` as unstarted; `Risk Summary` (line 343) counts 6 resolved `AS-nn` items instead of 8; `npm audit` (lines 36, 179) is claimed to report 0 vulnerabilities when it currently fails with 3 HIGH advisories (`R-03`); and `Based on` (line 38) cites an April 2026 payload timestamp rather than September 2026.
- **Cross-doc staleness (`R-04`, `R-06`):** Six files still state `auth-separation_implementation-kanban_v1.html` owns ticket content instead of `docs/kanban-content.json`; several files still describe `npm run lint:generated` as "enforced" after `AS-10` explicitly settled on "reported"; and the normative specs themselves contain cross-document mismatches (`UserCreated` vs `UserRegistered`, password-change Gherkin contradiction, missing `UserDeleted` AsyncAPI operation, MIT vs "Internal use only" licence in AuthN OpenAPI).

## 5. Strengths

- **Honest scope bounding (`ADR-0005`):** Proves the hardest claim a spec-only repo leaves unproven without sliding into an unmaintained half-built auth system.
- **Contract-derived testing with anti-vacuity guards:** Reading OpenAPI YAML directly in `Contract.cs` and asserting operation counts and brace-free paths protects against silent test shrinkage.
- **Tamper-evident SDD history:** First commit `7d4dbcd` is the spec set alone, protected by an active GitHub branch ruleset blocking force-push and deletion.
- **Clean offline Kanban architecture:** PR #22 eliminated ~2.9 MB of vendored JS and delivers a self-contained zero-network board published cleanly on GitHub Pages.
- **Recorded operational pins:** `docs/project-contract.md` documents the exact toolchain pitfalls (`.NET 10` shadowing `9.x`, `NewtonsoftJson` `9.0.*`, `generateOptionalParameters`, CRLF/LF normalisation, NSwag path asymmetry).

## 6. Weaknesses

- **R-01 (HIGH):** Undetected NSwag DTO fidelity bugs (`Subjects` `oneOf` collapse dropping `role_key`, and non-nullable optional value types across all three services).
- **R-02 (HIGH):** Unlocked, unaudited `npx --yes portfolio-kanban-generator@1.0.0` inside the sole required merge check (`npm run verify`).
- **R-03 (HIGH):** Three high-severity vulnerabilities in transitive dev dependencies (`npm audit` exits 1), contradicting `docs/backlog.md`.
- **R-04 (MEDIUM):** Stale, self-contradicting sections in `docs/backlog.md` and outdated content-ownership / enforcement claims across companion docs.
- **R-05 / R-06 / R-07 (MEDIUM):** Weak User Info route-precedence assertion, specification-internal contradictions (notably the token-lifecycle Gherkin scenario and AsyncAPI `UserDeleted`), and untested Node lint scripts with edge-case bugs.
- **R-08 / R-09 (LOW):** Only `authn-stub` uploaded in CI, mutable GitHub Action tags, floating NuGet pins, and no root `README.md` for GitHub rendering.

---

[<- Previous: Risks and Issues](../02_RISKS_AND_ISSUES.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Cross-Project Analysis ->](../04_CROSS_PROJECT_ANALYSIS.md)
