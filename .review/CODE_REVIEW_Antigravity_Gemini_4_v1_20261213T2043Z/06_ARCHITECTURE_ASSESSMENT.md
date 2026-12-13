# Architecture Assessment

[<- Previous: Recommendations](05_RECOMMENDATIONS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z

---

## 1. Test Pyramid

**Assessment: deliberately stub-shaped (in-process HTTP + schema reflection), with an empty executable E2E apex by design and a missing unit layer for JS governance tooling.**

```text
  E2E / Acceptance (Gherkin)   21 scenarios in features/ -- PARSED ONLY, NOT EXECUTED (AUTH-070 parked)
  In-Process HTTP Integration  36 contract-derived route tests + negative/guard cases (WebApplicationFactory)
  Build-Artefact Verification  47 DTO reflection tests + count guards (101 xUnit tests total)
  Tooling Unit / Negative      0 automated tests for 5 scripts in scripts/ (AS-C1 candidate / R-07)
```

- **Appropriateness for the bounded slice:** Because there is no domain logic, database, or message bus under `ADR-0005`, running in-process ASP.NET Core `TestServer` route tests plus generated-DTO checks is the right shape for the C# services.
- **Concrete gaps inside the existing layers:**
  - The reflection layer verifies top-level schema property names only, missing nested `oneOf` collapse (`Subjects`) and optional struct nullability (`R-01`).
  - The in-process HTTP layer's route-precedence test (`The_literal_users_me_route_wins_over_the_templated_one`) asserts only status `501` rather than the resolved endpoint action (`R-05`).
  - The five JavaScript validation/generation scripts represent real executable logic with **zero** unit tests (`R-07`, `AS-C1`).

## 2. SOLID Principles

- **Single Responsibility Principle (SRP) - Strong:** Every script in `scripts/` has one crisp responsibility (AsyncAPI validation, Gherkin validation, committed-secret scanning, Kanban amendment checking, stub implementation generation, drift detection). Each service's `Program.cs` wires only the ASP.NET Core host; `Contract.cs` handles only OpenAPI YAML reading and path substitution.
- **Open/Closed Principle (OCP) - Strong at the contract boundary, fragile in regex parsing:** Adding an endpoint to an OpenAPI spec requires zero edits to hand-written C#; `npm run generate` regenerates both controller base and 501 subclass, and `Contract.Operations()` automatically generates new test cases. One caveat: [generate-stub-impl.mjs](scripts/generate-stub-impl.mjs) (lines 50, 57) uses single-line regexes over NSwag output, so generator formatting changes can break extension.
- **Liskov Substitution Principle (LSP) - Holds on generated controllers:** `AuthNController`, `AuthZController`, and `UserInfoController` faithfully implement every abstract signature of their NSwag `*ControllerBase` parents, returning `Task.FromResult<ActionResult<T>>(StatusCode(501))` or `Task.FromResult<IActionResult>(StatusCode(501))` without altering preconditions or postconditions.
- **Interface Segregation Principle (ISP) - Strong at the service-contract level:** AuthN, AuthZ, and User Info own completely disjoint OpenAPI contracts with zero shared DTO assemblies or cross-service coupling; each service consumes only its own schema vocabulary. No unnecessary C# interfaces are invented for the 501 stubs.
- **Dependency Inversion Principle (DIP) - Proportionate:** The three test assemblies depend directly on the concrete `AuthSeparation.Testing.Contract` helper rather than an `IContractReader` abstraction. That is the right trade-off for a single-implementation test utility.

## 3. KISS (Keep It Simple, Stupid)

- **Strong across C# and hosting:** Three 24-line `Program.cs` hosts, zero DI containers beyond default ASP.NET Core MVC, zero artificial repository layers, and zero Docker/orchestration scaffolding.
- **Pragmatic Kanban simplification (PR #22):** Replacing the custom `sync-kanban-status.mjs` + 2.9 MB vendored React/Babel stack with `portfolio-kanban-generator` producing a single vanilla-JS HTML file dramatically reduced repository weight and cognitive load (though the `npx --yes` invocation should be pinned in `devDependencies`; `R-02`).
- **Clear justification where complexity is needed:** Graph-based ticket readiness derivation (`ADR-0004`) and JavaScript path filtering in [check-generated.mjs](scripts/check-generated.mjs) (lines 41-46) are documented with concrete counter-examples showing why simpler approaches silently failed.

## 4. YAGNI (You Aren't Gonna Need It)

- **Exemplary strategic YAGNI (`ADR-0005`):** Explicitly parking 46 tickets (KMS, mTLS mesh, Kafka, four databases, observability, business logic, deployment) with a documented reopening trigger prevents speculative half-finished infrastructure.
- **Disciplined test abstraction:** Leaving test boilerplate across three services rather than over-engineering a generic reflection framework was a defensible choice at three copies (revisit only if a fourth service is added or when upgrading `DtoFidelityTests` for `R-01`).
- **Minor YAGNI leftovers:**
  - `coverlet.collector` (`6.0.2`) is installed in all three test `.csproj` files without any coverage collection (`R-09`).
  - `existsSync` is imported unused in [validate-kanban-content.mjs](scripts/validate-kanban-content.mjs) (line 46), and `/^vendor\//` remains in [validate-secrets.mjs](scripts/validate-secrets.mjs) (line 29) after `vendor/` was deleted (`R-07`).

## 5. REST + OpenAPI (and AsyncAPI)

- **Well-designed resource-oriented REST contracts:** Endpoints use nouns and proper HTTP verbs consistently (`POST /users`, `POST /sessions`, `DELETE /sessions`, `PUT /credentials/password`, `PATCH /users/me`, `DELETE /users/me/consents/{consentKey}`), cursor-based pagination (`page_size`, `page_cursor`), explicit `Idempotency-Key` on `POST /users/{userId}/roles`, and `allOf` inheritance for `ValidationError : Error`, `Role : RoleDefinition`, and `Policy : PolicyDefinition`.
- **Concrete OpenAPI/code-generation friction uncovered (`R-01`, `R-06`):**
  - Inline anonymous request/response objects (`checkDecisionsBatch`, `listUserRoles`, `requestAccountDeletion`, `listOwnConsents`, `requestDataExport`) force NSwag to emit generic names (`Body`, `Response`, `Response2`, `Response3`).
  - Inline `oneOf` without a `discriminator` in `PolicyDefinition.subjects` caused NSwag 14.7.1 to drop the `role_key` branch silently (`R-01`).
  - Twenty-two of 36 operations omit any `4XX` response (producing 22 Redocly `operation-4xx-response` warnings, including `POST /decisions/check` where SOC 2 `PI1` requires `400` on schema failure; `R-06`).
  - `GET /.well-known/jwks.json` is mounted under the server base path `/v1` (`/v1/.well-known/jwks.json`), whereas RFC 8615 places `.well-known` at origin root and [auth-separation_authn-api_v1.yaml](specs/auth-separation_authn-api_v1.yaml) (line 12) and the Gherkin feature refer to `/.well-known/jwks.json`.
  - AuthZ exposes `GET/POST /policies` without `PUT/DELETE /policies/{policyKey}` despite SOC 2 `AZ-POL-01` requiring policy replacement and deletion (`R-06`).
- **AsyncAPI 3.0 contract gaps (`R-06`):** Clean CloudEvents `EventEnvelope` and four disjoint channels (`user.lifecycle`, `authn.events`, `authz.events`, `userinfo.events`), but `operations:` omits `UserDeleted` and all `action: receive` consumer definitions, and `EventEnvelope` omits the mandated event signature field/header.

## 6. ISTQB Strategies

- **Specification-based (black-box) test design:** The test suite treats the OpenAPI YAML literally as its test basis (`Contract.Operations()`, `Contract.Schemas()`), eliminating manual test-case transcription drift.
- **Equivalence partitioning:** `DtoFidelityTests` partitions schemas into object types (must generate matching type), scalar aliases (must inline to primitives with no generated class), and `allOf` compositions (must inherit from base class). However, it omits the `oneOf` partition and the optional-vs-required value-type partition, letting `R-01` slip through.
- **Boundary value analysis and negative testing:** Thin and appropriate for stubs, with a few targeted negative cases (unmapped paths return 404, unsupported `DELETE /v1/users/{id}` returns 405, non-GUID path segment reaches 501). Missing: negative-control tests for the five Node lint scripts (`R-07` / `AS-C1`), and malformed/empty-body deserialisation tests for DTOs (`R-01`).
- **Decision table, state transition, and use case testing:** Captured declaratively in the 21 Gherkin scenarios across 7 files (login/MFA challenge, refresh-token rotation and replay rejection, role assignment/revocation, GDPR consent grant/withdrawal and coordinated account deletion) - all validated syntactically only, with one state-transition self-contradiction in password-change session revocation (`R-06`).

## 7. Pedagogical Comments

- **Exceptionally strong rationale comments:** Scripts, ADRs, and `docs/project-contract.md` consistently explain *why* decisions were made, what alternatives were rejected, and what failure modes occurred in practice (for example path-item parameters matching literal `{roleKey}`, NSwag's asymmetric working-directory vs config-directory path resolution, and `.NET 10` shadowing `9.x`).
- **Two places where comments mislead rather than teach (`R-05`, `R-07`):**
  - XML comments in [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) (lines 107-108) and AuthZ's [StubServesContractTests.cs](services/authz/tests/AuthSeparation.AuthZ.Tests/StubServesContractTests.cs) (lines 18-19) falsely assert that a non-GUID segment never reaches the action, directly contradicting lines 94-114 of the same file.
  - [generate-stub-impl.mjs](scripts/generate-stub-impl.mjs) (line 79) generates `(AUTH-020)` on every AuthZ and User Info controller method, and [validate-gherkin.mjs](scripts/validate-gherkin.mjs) (line 5) still calls the unexecuted features "the executable acceptance layer".

---

[<- Previous: Recommendations](05_RECOMMENDATIONS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)
