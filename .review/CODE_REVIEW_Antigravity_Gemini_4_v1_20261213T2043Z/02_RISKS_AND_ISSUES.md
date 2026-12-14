# Risks and Issues

[<- Previous: Executive Summary](01_EXECUTIVE_SUMMARY.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Project Reviews ->](03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date (UTC):** 2026-12-13T20:43Z

---

Findings are ordered from HIGH to LOW severity. Every finding is grounded in direct inspection of commit `44ae85b` or commands executed on 2026-12-13; any inference is labelled explicitly. Contradictions against `docs/backlog.md` (canonical source of truth, v21) are highlighted explicitly.

---

## R-01 (HIGH) - Generated AuthZ DTO silently drops `oneOf` `role_key` branch and all three stubs emit non-nullable structs for optional value-type fields

### Risk Description / Explanation

The repository's central bounded-slice proof (`ADR-0005`, `ADR-0006`) is that all three OpenAPI 3.1 contracts generate compiling stubs whose DTOs match `components.schemas` exactly. Direct inspection of the generated C# files shows two concrete DTO-fidelity failures that the 47 reflection assertions in `DtoFidelityTests.cs` fail to detect:

1. **Silent collapse of `oneOf` in `PolicyDefinition.subjects` (AuthZ):** The contract declares each item of `subjects` as either `{ user_id }` or `{ role_key }`. NSwag 14.7.1 generated `public partial class Subjects` with only `User_id` (`Required = Required.Always`) and completely discarded the `role_key` branch.
2. **Non-nullable C# value types for optional OpenAPI fields (all three services):** Optional `date-time`, `uuid`, `integer`, and `boolean` properties were generated as non-nullable structs (`System.DateTimeOffset`, `System.Guid`, `int`, `bool`) annotated with `NullValueHandling.Ignore`, which has no effect on non-nullable value types in Newtonsoft.Json. Omitting optional fields deserialises them to CLR defaults and serialises bogus sentinel values (`0001-01-01T00:00:00+00:00`, `00000000-0000-0000-0000-000000000000`, `0`, `false`).

### Evidence Outline

- Contract `oneOf` definition in [auth-separation_authz-api_v1.yaml](specs/auth-separation_authz-api_v1.yaml) (lines 491-505):

```yaml
# specs/auth-separation_authz-api_v1.yaml (lines 491-505)
        subjects:
          type: array
          minItems: 1
          items:
            type: object
            oneOf:
              - required: [user_id]
                properties:
                  user_id:
                    $ref: '#/components/schemas/UserId'
              - required: [role_key]
                properties:
                  role_key:
                    type: string
```

- Generated AuthZ class missing `role_key` in [AuthZController.g.cs](services/authz/src/AuthSeparation.AuthZ/Generated/AuthZController.g.cs) (lines 621-638):

```csharp
// services/authz/src/AuthSeparation.AuthZ/Generated/AuthZController.g.cs (lines 622-628)
    public partial class Subjects
    {

        [Newtonsoft.Json.JsonProperty("user_id", Required = Newtonsoft.Json.Required.Always)]
        [System.ComponentModel.DataAnnotations.Required(AllowEmptyStrings = true)]
        public System.Guid User_id { get; set; }
```

- Optional fields generated as non-nullable structs across all three services:
  - [AuthNController.g.cs](services/authn/src/AuthSeparation.AuthN/Generated/AuthNController.g.cs) (lines 285-301): `IntrospectionResponse.Sub` (`Guid`), `Exp` (`int`), `Iat` (`int`), `Mfa` (`bool`) are all non-nullable despite only `active` being `required` in [auth-separation_authn-api_v1.yaml](specs/auth-separation_authn-api_v1.yaml) (line 417).
  - [AuthZController.g.cs](services/authz/src/AuthSeparation.AuthZ/Generated/AuthZController.g.cs) (lines 216-217, 257-258, 286-287): `Role.Updated_at`, `RoleAssignmentRequest.Expires_at`, and `RoleAssignment.Expires_at` are non-nullable `System.DateTimeOffset`.
  - [UserInfoController.g.cs](services/userinfo/src/AuthSeparation.UserInfo/Generated/UserInfoController.g.cs) (lines 136-140, 266-267, 379-386, 403-410): `Profile.Created_at`, `Profile.Updated_at`, `ConsentGrant.Withdrawn_at`, `Notifications.{Email,Push,Sms}`, and `Accessibility.{High_contrast,Reduced_motion,Larger_text}` are all non-nullable structs.
- Why the test suite missed both defects: [DtoFidelityTests.cs](services/authz/tests/AuthSeparation.AuthZ.Tests/DtoFidelityTests.cs) (lines 53-60), [DtoFidelityTests.cs](services/authn/tests/AuthSeparation.AuthN.Tests/DtoFidelityTests.cs) (lines 60-67), and [DtoFidelityTests.cs](services/userinfo/tests/AuthSeparation.UserInfo.Tests/DtoFidelityTests.cs) (lines 52-59) inspect only top-level `JsonPropertyAttribute` names on named `components.schemas` classes. Inline types (`Subjects`, `Keys`, `Violations`, `Notifications`, `Accessibility`, `Body`, `Response*`), `oneOf` branches, CLR types, and optional-property nullability are never asserted.
- **Direct contradiction with `docs/backlog.md`:** [docs/backlog.md](docs/backlog.md) (lines 448-450, 498-499), [docs/project-contract.md](docs/project-contract.md) (line 72), and [0006-implementation-stack-dotnet.md](docs/adr/0006-implementation-stack-dotnet.md) (line 29) claim that all DTOs match their declared schemas exactly and that the single `oneOf` requires nothing exotic.

### Impact Analysis

- **Contract breakage:** Any `POST /v1/policies` request targeting a role (`{"subjects": [{"role_key": "admin"}]}`) fails Newtonsoft.Json deserialisation because `user_id` is marked `Required.Always` and `role_key` does not exist on `Subjects`.
- **Semantic data corruption once implemented:** A permanent role assignment serialises `expires_at: "0001-01-01T00:00:00+00:00"` (appearing already expired); an active GDPR consent grant serialises `withdrawn_at: "0001-01-01T00:00:00+00:00"` (appearing already withdrawn); an inactive token introspection (`active: false`) leaks default `sub`, `exp: 0`, `iat: 0`, `mfa: false`.
- **Evidentiary credibility:** Because proving exact contract-to-stub fidelity is the project's primary justification for `ADR-0005` and `ADR-0006`, an undetected schema collapse inside the generated stub undermines the central claim.

### Refactor Recommendation and Strategy

1. **Optional value-type nullability (config-only, zero spec changes):** Evaluate NSwag's `requiredPropertiesMustBeDefined` / `generateNullableReferenceTypes` / optional-property nullable settings in `services/*/nswag.json` so non-required value types emit `Nullable<T>` (`DateTimeOffset?`, `Guid?`, `int?`, `bool?`) and omit cleanly under `NullValueHandling.Ignore`.
2. **`PolicyDefinition.subjects` `oneOf` resolution:** Decide (see Q-02) whether to keep `specs/auth-separation_authz-api_v1.yaml` frozen and handle `oneOf` via custom NSwag/NJsonSchema templates or a named converter, OR refine the contract schema (bumping `info.version` per norm 5) to use a named `PolicySubject` schema with an explicit `discriminator` or optional mutually-exclusive properties (`user_id` / `role_key`).
3. **Strengthen `DtoFidelityTests`:** Extend the reflection tests to walk nested inline DTO types and add JSON round-trip serialisation/deserialisation tests proving that optional structs omit when null and both `user_id` and `role_key` policy subjects deserialise cleanly.

---

## R-02 (HIGH) - `npm run verify` executes an unlocked, unaudited npm package via `npx --yes` at verification time

### Risk Description / Explanation

Following PR #22 (`066e883`, 2026-09-07), `lint:kanban` (one of the six legs of `npm run verify`) and `kanban:sync` invoke `npx --yes portfolio-kanban-generator@1.0.0`. The package is not listed in `devDependencies` and is completely absent from `package-lock.json`.

### Evidence Outline

- [package.json](package.json) (lines 16, 18, 24, 26-31):

```json
// package.json (lines 16-18, 24)
    "lint:kanban": "npx --yes portfolio-kanban-generator@1.0.0 --project auth-separation --dialect auth-table --check",
    "lint:kanban-content": "node scripts/validate-kanban-content.mjs",
    "kanban:sync": "npx --yes portfolio-kanban-generator@1.0.0 --project auth-separation --dialect auth-table",
    "verify": "npm run lint:openapi && npm run lint:asyncapi && npm run lint:gherkin && npm run lint:secrets && npm run lint:kanban && npm run lint:kanban-content"
```

- `package-lock.json` contains no `portfolio-kanban-generator` entry and no SHA-512 integrity hash for it or its transitive dependencies.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 25-36): `Validate specifications` runs `npm ci` (which installs only `package-lock.json`) and then `npm run verify` (which triggers `npx --yes` to download and execute `portfolio-kanban-generator@1.0.0` at runtime).
- Live GitHub ruleset `20891102` confirms `Validate specifications` is the **sole required status check** on `main`.

### Impact Analysis

- **Supply-chain and audit blind spot:** Neither `portfolio-kanban-generator@1.0.0` nor its transitive dependency tree is covered by `package-lock.json` SRI integrity checks or by `npm audit`. Even though `1.0.0` is version-pinned, its transitive dependencies (if any) resolve dynamically on a cold cache.
- **Broken offline verification:** Running `npm ci` followed by `npm run verify` without internet access fails on `lint:kanban` whenever `~/.npm/_npx` is empty, contradicting the repository's local reproducibility posture.
- **Required merge-gate fragility:** A transient npmjs.org registry outage during `npm run verify` can fail the sole required PR check even after `npm ci` completes.

### Refactor Recommendation and Strategy

1. Install the exact version as a devDependency: `npm install --save-dev --save-exact portfolio-kanban-generator@1.0.0`.
2. Update [package.json](package.json) (lines 16 and 18) to invoke the local binary directly (`portfolio-kanban-generator --project auth-separation --dialect auth-table --check`) rather than `npx --yes`.
3. Commit the updated `package.json` and `package-lock.json`, run `npm audit` and `npm run verify`, and update the amendment wording in [0004-kanban-status-is-generated.md](docs/adr/0004-kanban-status-is-generated.md) (lines 89-90).

---

## R-03 (HIGH) - Three high-severity vulnerabilities in transitive dev dependencies contradict `docs/backlog.md`

### Risk Description / Explanation

`npm audit` currently fails with exit code 1 and reports **3 high severity vulnerabilities** across transitive dev dependencies pulled in through `@asyncapi/parser@3.6.3`. No production/runtime npm dependencies exist (`npm audit --omit=dev` reports 0 vulnerabilities), and `dotnet list AuthSeparation.sln package --vulnerable --include-transitive` reports 0 vulnerable NuGet packages.

### Evidence Outline

- Observed `npm audit` output on `44ae85b` (2026-12-13):
  - `brace-expansion` (`<=1.1.20`, installed `1.1.18` via `minimatch@3.1.5` -> `@stoplight/spectral-core@1.23.1` -> `@asyncapi/parser@3.6.3`): **high** - GHSA-q2hr-2g5m-vwhr, GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p (ReDoS / stack exhaustion). Fix available via `npm audit fix`.
  - `fast-uri` (`3.0.0 - 3.1.8`, installed `3.1.5` via `ajv@8.20.0` -> `@asyncapi/parser@3.6.3`): **high** - 10 advisories (GHSA-5jgf-p345-68v8, GHSA-f65p-4m7j-42xc, GHSA-fph4-wmhf-6fwf, GHSA-jqff-g426-hqxp, GHSA-qw65-cvwx-89v3, GHSA-hrr3-gc8f-f4qj, GHSA-w74x-v6f9-j3xg, GHSA-xhq7-xmqj-769h, GHSA-wjr9-j795-jxcr, GHSA-333x-w4r6-6crp). Fix available via `npm audit fix`.
  - `js-yaml` (`4.0.0 - 4.3.1`, installed `4.3.1` via `@asyncapi/parser@3.6.3`): **high** - GHSA-2883-xcg3-v3hh (CPU exhaustion on empty merge sources). Fix available via `npm audit fix`.
- `npm outdated` shows all four direct devDependencies are behind: `@asyncapi/parser` `3.6.3 -> 3.6.6`, `@cucumber/gherkin` `42.0.1 -> 43.1.0`, `@cucumber/messages` `34.2.1 -> 35.0.0`, `@redocly/cli` `2.46.1 -> 2.91.0`.
- **Direct contradiction with `docs/backlog.md`:** [docs/backlog.md](docs/backlog.md) (lines 36 and 179) states **`npm audit` now reports 0 vulnerabilities**. That was true at `AS-10` closure on 2026-08-18, but is false on 2026-12-13.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) runs neither `npm audit` nor `dotnet list package --vulnerable`, so lockfile vulnerabilities accumulate silently on a closed repository.

### Impact Analysis

- **Runtime exposure is minimal:** All three affected packages are dev-only specification linters running against trusted in-repo YAML files (`npm audit --omit=dev` is clean).
- **Portfolio credibility impact is material:** The repository positions itself around machine-checked governance and PCI/SOC 2 security rigour (both [auth-separation_pci-compliance_v1.md](auth-separation_pci-compliance_v1.md) line 63 and [auth-separation_soc2-compliance_v1.md](auth-separation_soc2-compliance_v1.md) line 75 specify dependency scanning on every build), yet `npm audit` exits non-zero with 3 high advisories while the backlog claims 0.

### Refactor Recommendation and Strategy

1. Run `npm audit fix` (all three advisories have non-breaking semver fixes) and verify `npm audit` returns 0 vulnerabilities and `npm run verify` stays green.
2. Optionally bump minor/patch devDependencies (`@asyncapi/parser` to `3.6.6`, `@redocly/cli` to `2.91.0`) and confirm Redocly's warning count and `validate-asyncapi.mjs` behaviour remain unchanged.
3. Update [docs/backlog.md](docs/backlog.md) to date-qualify historical `AS-10` audit claims (and consider a monthly scheduled audit workflow or Dependabot alert monitoring if the repo stays public).

---

## R-04 (MEDIUM) - `docs/backlog.md` v21 contradicts itself internally and companion docs carry stale ownership and enforcement claims

### Risk Description / Explanation

`docs/backlog.md` is declared as the canonical source of truth for project state, yet multiple sections were not reconciled when `ADR-0005` parked the programme, when `AUTH-020`..`AUTH-022` closed, when `AS-09`/`AS-10` were resolved, and when PR #22 moved ticket content out of the Kanban HTML into `docs/kanban-content.json`.

### Evidence Outline

- **Self-contradicting `Potential Next Steps` in [docs/backlog.md](docs/backlog.md) (lines 625-650):**
  - Line 629 states: "`AUTH-002` provision KMS and root signing keys - **the only Ready `P0`**". That directly contradicts line 394 (`Parked - out of scope under ADR-0005`) and line 653 (immediately below it!).
  - Lines 634-649 state: "`AUTH-020` generate the AuthN server stub from OpenAPI - **the only startable ticket, and the first that produces *code*... What remains is the build-out, none of which exists yet**". This is leftover v13 prose contradicting lines 14-15, 57-58, and 416-418 (`AUTH-020`, `AUTH-021`, `AUTH-022` are all Done).
- **Stale `Risk Summary`, `AS-nn` numbering, and `Sprint Planning Summary` in [docs/backlog.md](docs/backlog.md):**
  - Line 343 reports `Resolved | 6 | 8-12 hrs completed | AS-01..AS-06`, omitting `AS-09` and `AS-10` (lines 144-230). Meanwhile lines 14 and 68 claim `AS-01..AS-10` are closed, even though `AS-07` and `AS-08` never appear anywhere in the file (8 resolved items exist: `AS-01`..`AS-06`, `AS-09`, `AS-10`).
  - Lines 680-684 (`Sprint Planning Summary`) still show Sprint 2 (`AUTH-002..AUTH-005`) as `End: TBD` and omit Phase 2 (`AUTH-020..AUTH-022`), `AS-09`, `AS-10`, and `ADR-0005` parking.
  - Line 38 (`Based on:`) cites `payload generatedAt 2026-04-26 22:50:00Z, board version 1.0`, whereas [auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html) (line 85) has `generatedAt: "2026-09-07 14:53:06Z", version: "1"`.
  - Line 65 lists gates as `npm run verify and dotnet test AuthSeparation.sln`, omitting `npm run lint:generated` pinned in [docs/project-contract.md](docs/project-contract.md) (lines 20-24).
- **Stale "Kanban HTML owns ticket content" claims after PR #22 (`066e883`):** Six files still claim `auth-separation_implementation-kanban_v1.html` is the source of truth for ticket content instead of `docs/kanban-content.json`:
  - [docs/backlog.md](docs/backlog.md) (lines 110-115) - contradicts lines 36 and 692-694 of the same file.
  - [docs/project-contract.md](docs/project-contract.md) (line 101) - contradicts line 53 of the same file.
  - [auth-separation_README_v1.md](auth-separation_README_v1.md) (lines 189-190) - contradicts line 37 of the same file.
  - [services/authn/README.md](services/authn/README.md) (line 63), [services/authz/README.md](services/authz/README.md) (line 76), [services/userinfo/README.md](services/userinfo/README.md) (line 69), and [infra/README.md](infra/README.md) (line 60).
- **Residual "enforced" wording for `npm run lint:generated` after `AS-10`:** [docs/backlog.md](docs/backlog.md) (lines 28-30, 157-167) explicitly records that `npm run lint:generated` is *reported* by CI, not enforced at merge; yet [auth-separation_README_v1.md](auth-separation_README_v1.md) (lines 154-156), [docs/project-contract.md](docs/project-contract.md) (lines 43-44), [docs/backlog.md](docs/backlog.md) (line 440), and [scripts/check-generated.mjs](scripts/check-generated.mjs) (line 5) still call it "enforced".
- **Minor factual inaccuracies carried across multiple docs:**
  - AuthN object schema count: [0006-implementation-stack-dotnet.md](docs/adr/0006-implementation-stack-dotnet.md) (line 106), [docs/backlog.md](docs/backlog.md) (lines 36, 438, 637), and [DtoFidelityTests.cs](services/authn/tests/AuthSeparation.AuthN.Tests/DtoFidelityTests.cs) (line 10) report `17/17 object schemas`, whereas `specs/auth-separation_authn-api_v1.yaml` has 21 named schemas minus 3 scalar aliases = **18** object schemas (including `ValidationError`, verified by `DtoFidelityTests.cs` lines 92-93).
  - Redocly warning breakdown: [docs/backlog.md](docs/backlog.md) (line 325), [specs/README.md](specs/README.md) (line 23), and [0003-spec-linting-toolchain-substitution.md](docs/adr/0003-spec-linting-toolchain-substitution.md) (line 47) state all 25 warnings are `operation-4xx-response` and `description` rules; actual `npm run lint:openapi` output shows **22 `operation-4xx-response`, 2 `info-license`, and 1 `info-license-strict`** (zero description rules).
  - [services/authz/README.md](services/authz/README.md) (line 43) still states `generateOptionalParameters: true` is set in `"both services' configurations"` rather than all three.

### Impact Analysis

An automated agent or engineer scanning `## Potential Next Steps` in `docs/backlog.md` could be misled into believing `AUTH-002` and `AUTH-020` are Ready and unstarted. Contradictory ownership tables in `docs/project-contract.md` and `auth-separation_README_v1.md` undermine the single-source-of-truth discipline the repository explicitly teaches.

### Refactor Recommendation and Strategy

1. Remove the stale `AUTH-002` and `AUTH-020` entries from `## Potential Next Steps -> ### HIGH Priority` in [docs/backlog.md](docs/backlog.md) (lines 627-650), replacing them with `None (bounded slice complete under ADR-0005)`.
2. Reconcile `Risk Summary` (8 resolved: `AS-01`..`AS-06`, `AS-09`, `AS-10`), `Sprint Planning Summary`, `Based on`, gate list (line 65), and deviation #3 (lines 110-115) in [docs/backlog.md](docs/backlog.md).
3. Update the stale Kanban-content ownership lines in `docs/project-contract.md`, `auth-separation_README_v1.md`, `services/*/README.md`, and `infra/README.md` to reference `docs/kanban-content.json` for authoring and `auth-separation_implementation-kanban_v1.html` as the generated view.
4. Harmonise the "reported by CI (not merge-blocking)" wording in `auth-separation_README_v1.md` and `docs/project-contract.md` to match `AS-10`.

---

## R-05 (MEDIUM) - User Info route-precedence test does not prove which route matched, and docstrings contradict tested GUID routing behaviour

### Risk Description / Explanation

1. **Weak assertion on overlapping routes:** `GET /v1/users/me` matches both `users/me` (`GetOwnProfile`) and `users/{userId}` (`GetProfile`). Because both stub actions return HTTP `501 Not Implemented` - and non-GUID segments such as `"me"` bind silently to `default(Guid)` rather than 404ing - asserting only `HttpStatusCode.NotImplemented` proves only that ASP.NET Core did not throw `AmbiguousMatchException` (500). It does **not** prove `GetOwnProfile` won over `GetProfile`.
2. **Self-contradicting XML documentation:** Both `Contract.cs` and AuthZ's `StubServesContractTests.cs` contain class/method XML comments asserting that a non-GUID segment never reaches the action, directly contradicting the dedicated test in lines 94-114 of the same AuthZ file.

### Evidence Outline

- [StubServesContractTests.cs](services/userinfo/tests/AuthSeparation.UserInfo.Tests/StubServesContractTests.cs) (lines 75-91):

```csharp
// services/userinfo/tests/AuthSeparation.UserInfo.Tests/StubServesContractTests.cs (lines 76-91)
    [Fact]
    public async Task The_literal_users_me_route_wins_over_the_templated_one()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync(Spec.BasePath + "/users/me");

        Assert.Equal(HttpStatusCode.NotImplemented, response.StatusCode);
    }
```

- **Direct contradiction with `docs/backlog.md` and `services/userinfo/README.md`:** [docs/backlog.md](docs/backlog.md) (lines 481-486) and [services/userinfo/README.md](services/userinfo/README.md) (lines 34-39) claim that this test pins literal-segment precedence so that a change would fail rather than serve the wrong caller's profile. In fact, if routing precedence flipped to `GetProfile(Guid.Empty)`, this test would still receive 501 and pass.
- Self-contradicting docstrings:
  - [StubServesContractTests.cs](services/authz/tests/AuthSeparation.AuthZ.Tests/StubServesContractTests.cs) (lines 18-19): `it generates as a System.Guid, so a segment that does not parse as one never reaches the action at all.` vs lines 97-102 of the exact same file: `It does not: NSwag emits Route("users/{userId}/roles") with **no :guid constraint**... The segment binds to default(Guid) and the action runs.`
  - [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) (lines 107-108): repeats the same inaccurate claim (`a uuid becomes a C# System.Guid and will not bind unless the segment parses as one`).

### Impact Analysis

- The route-precedence guard gives false confidence on a real security boundary (serving `/users/me` vs `/users/{userId}`).
- Contradictory docstrings confuse engineers reading `Contract.cs` or AuthZ's test header.

### Refactor Recommendation and Strategy

1. In [StubServesContractTests.cs](services/userinfo/tests/AuthSeparation.UserInfo.Tests/StubServesContractTests.cs), capture the matched `Endpoint` via a test-only `WebApplicationFactory` middleware (or `IActionDescriptorCollectionProvider` / `EndpointDataSource` check) and assert `ControllerActionDescriptor.ActionName == nameof(Generated.UserInfoController.GetOwnProfile)` alongside HTTP 501.
2. Correct the XML comments in [Contract.cs](services/testing/AuthSeparation.Testing/Contract.cs) (lines 107-108) and [StubServesContractTests.cs](services/authz/tests/AuthSeparation.AuthZ.Tests/StubServesContractTests.cs) (lines 18-19) to state that `FillPathParameters` supplies a valid UUID so parameter binding succeeds cleanly, even though NSwag omits `:guid` route constraints.

---

## R-06 (MEDIUM) - Specification-internal contradictions across Gherkin, AsyncAPI, OpenAPI, architecture, and compliance documents

### Risk Description / Explanation

Because the 21 Gherkin scenarios are only parsed (never executed) and the AsyncAPI contract has no generated code (`AUTH-023` parked), several semantic contradictions inside the normative specification set itself have gone undetected by `npm run verify`.

### Evidence Outline

- **Contradictory Gherkin scenario ([auth-separation_acceptance-token-lifecycle_v1.feature](features/auth-separation_acceptance-token-lifecycle_v1.feature), lines 19-24):**
  - Line 20: `Given a user has two active sessions on two devices`
  - Line 23: `And SessionRevoked events are published for both prior sessions`
  - Line 24: `And the device that initiated the change retains its current session`
  - If there are two active sessions and the initiating device retains its session, only one other session can be revoked, not both.
- **Incomplete AsyncAPI operations and missing signature envelope ([auth-separation_events_v1.yaml](specs/auth-separation_events_v1.yaml)):**
  - Lines 73-101 declare five `action: send` operations and zero `action: receive` operations, and omit `UserDeleted` completely from `operations:` even though [auth-separation_acceptance-consent-and-lifecycle_v1.feature](features/auth-separation_acceptance-consent-and-lifecycle_v1.feature) (line 26) and [auth-separation_gdpr-compliance_v1.md](auth-separation_gdpr-compliance_v1.md) (line 66) mandate publishing `UserDeleted`.
  - Lines 11-12 mandate that all events are signed by their publisher and verified by consumers, yet `EventEnvelope` (lines 196-223) defines no `signature` or `kid` field or message headers.
  - Line 19 specifies `protocol: kafka`, a minor departure from the README claim (line 5) that the spec set names no platform or vendor (though AsyncAPI 3.0 requires a protocol token on servers).
- **Architecture vs API/event contracts ([auth-separation_architecture_v1.md](auth-separation_architecture_v1.md)):**
  - Line 25 diagram names `UserCreated` instead of `UserRegistered` ([auth-separation_events_v1.yaml](specs/auth-separation_events_v1.yaml), line 27).
  - Line 134 sequence diagram shows `POST /roles` emitting `RoleAssigned`; in [auth-separation_authz-api_v1.yaml](specs/auth-separation_authz-api_v1.yaml) (lines 125-128, 227-230), `POST /roles` creates a role definition while role assignment is `POST /users/{userId}/roles`.
  - Line 84 requires `token_type: "access"` and `auth_time` claims in access tokens, neither of which appears in `IntrospectionResponse` ([auth-separation_authn-api_v1.yaml](specs/auth-separation_authn-api_v1.yaml), lines 415-432).
- **Compliance docs vs contracts and database spec:**
  - [auth-separation_soc2-compliance_v1.md](auth-separation_soc2-compliance_v1.md) references policy replacement and deletion (`AZ-POL-01`, lines 94, 159, 212), yet [auth-separation_authz-api_v1.yaml](specs/auth-separation_authz-api_v1.yaml) (lines 273-310) exposes only `GET /policies` and `POST /policies` (no `PUT` or `DELETE` policy endpoints).
  - [auth-separation_soc2-compliance_v1.md](auth-separation_soc2-compliance_v1.md) (line 121) requires `400` on invalid decision requests, yet `/decisions/check` declares no 4xx response or `ValidationError` schema; line 150 (`AZ-ROLE-02`) requires `RoleAssigned`/`RoleRevoked` events to capture the assigning identity, yet [auth-separation_events_v1.yaml](specs/auth-separation_events_v1.yaml) (lines 374-414) carries no `assigned_by`/`revoked_by` field.
  - [auth-separation_gdpr-compliance_v1.md](auth-separation_gdpr-compliance_v1.md) (line 72) specifies a restriction-of-processing flag on the `Audit Shell` row, which is absent from [auth-separation_database-spec_v1.md](auth-separation_database-spec_v1.md) (lines 354-361).
  - [auth-separation_authn-api_v1.yaml](specs/auth-separation_authn-api_v1.yaml) (line 18) declares `license: name: Internal use only`, contradicting the repository's MIT [LICENSE](LICENSE) and [auth-separation_README_v1.md](auth-separation_README_v1.md) (line 183).
- **Dangling external file references and stale paths:** [docs/kanban-content.json](docs/kanban-content.json) cites `spec-formats_openapi_v1.md` and `spec-formats_asyncapi_v1.md` in five tickets (`AUTH-006` line 71, `AUTH-020` line 166, `AUTH-023` line 197, `AUTH-051` line 385, `AUTH-071` line 471) that do not exist in this repository; [auth-separation_gdpr-compliance_v1.md](auth-separation_gdpr-compliance_v1.md) (lines 34, 98) and [auth-separation_soc2-compliance_v1.md](auth-separation_soc2-compliance_v1.md) (line 235) still omit the `specs/` prefix.

### Impact Analysis

Because `auth-separation` is an SDD methodology exemplar, an implementer or external reviewer reading the specifications closely will hit immediate ambiguities on password-change session revocation, policy lifecycle CRUD, event signatures, and `UserDeleted` publication.

### Refactor Recommendation and Strategy

1. Preserve the historical first commit (`7d4dbcd`) as-is, and if the owner authorises a spec-hygiene pass, reconcile the unambiguous defects (token-lifecycle Gherkin scenario, `UserDeleted` AsyncAPI operation, `UserCreated` -> `UserRegistered` diagram label, `POST /roles` -> `POST /users/{userId}/roles`, AuthN OpenAPI `license: MIT`, and missing `specs/` prefixes in compliance docs).
2. Either remove or contextualise the external `spec-formats_*_v1.md` citations in `docs/kanban-content.json`.

---

## R-07 (MEDIUM) - Custom JavaScript lint scripts lack automated negative controls and contain static edge-case defects

### Risk Description / Explanation

The repository's governance relies on five bespoke Node scripts in `scripts/`, yet there are zero automated JavaScript tests proving they fail on bad input (a gap already noted as unauthorised candidate `AS-C1` in [docs/backlog.md](docs/backlog.md), lines 660-674). Static review identifies concrete edge-case defects across four of the scripts.

### Evidence Outline

- [scripts/validate-secrets.mjs](scripts/validate-secrets.mjs):
  - Line 65: `execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n')` omits `-z`. Git C-quotes filenames containing spaces or non-ASCII bytes, causing `readFileSync(file, 'utf8')` on line 79 to throw `ENOENT`.
  - Lines 80-82: `catch { continue; }` silently swallows every file-read error (deleted working-tree file, permission error, or quoted filename) without warning or failure.
  - Line 39: PEM regex omits `BEGIN ENCRYPTED PRIVATE KEY` (PKCS#8 encrypted keys).
  - Line 29: retains dead `/^vendor\//` skip pattern after `vendor/` was deleted in PR #22.
- [scripts/validate-gherkin.mjs](scripts/validate-gherkin.mjs):
  - Line 40: `source.split(/\r?\n/).filter((l) => /^Feature:/.test(l)).length` rejects legally indented `Feature:` lines and can false-positive inside triple-quoted DocStrings.
  - Line 57: `children.filter((c) => c.scenario).length` counts only top-level scenarios and would silently miss scenarios nested inside Gherkin `Rule:` blocks.
  - Line 5 comment still calls the files "the executable acceptance layer" despite `AS-10`.
- [scripts/validate-kanban-content.mjs](scripts/validate-kanban-content.mjs):
  - Line 46: `existsSync` is imported and never used.
  - Lines 53-58: regex couples to exact attribute order (`id="payload-tickets" type="application/json"`) in the generated HTML instead of reading `docs/kanban-content.json` directly, and `JSON.parse(match[1])` is unguarded.
  - Structural coverage gap: `ADR-0001` (deferred PR review), `ADR-0002` (secrets guard), and `ADR-0003` (substituted tools + declined criterion 4) all amended `AUTH-001` and `AUTH-006` without declaring `**Amends tickets:**`, so `AUTH-001` and `AUTH-006` in [docs/kanban-content.json](docs/kanban-content.json) (lines 2-13, 62-72) still show their original April criteria with zero ADR citations while `lint:kanban-content` reports `1 declared amendment(s) across 6 ADR(s)`.
- [scripts/generate-stub-impl.mjs](scripts/generate-stub-impl.mjs):
  - Line 79 hardcodes `/// <summary>Not implemented - this is a generated stub (AUTH-020).</summary>`, causing both [AuthZControllerImpl.g.cs](services/authz/src/AuthSeparation.AuthZ/Generated/AuthZControllerImpl.g.cs) (lines 19-97) and [UserInfoControllerImpl.g.cs](services/userinfo/src/AuthSeparation.UserInfo/Generated/UserInfoControllerImpl.g.cs) (lines 19-73) to attribute their operations to `AUTH-020` instead of `AUTH-021`/`AUTH-022`.
  - Lines 50 and 57 parse C# abstract signatures with single-line regexes that break if NSwag wraps long signatures or emits attributes containing `]`.

### Impact Analysis

Any future maintenance change to the scripts or specs could silently break a lint guard (such as `validate-secrets.mjs` skipping unreadable files or `validate-gherkin.mjs` miscounting `Rule:` scenarios) without CI noticing.

### Refactor Recommendation and Strategy

1. Authorise `AS-C1` (see Q-03): add a zero-dependency `node --test` suite testing each of the five scripts against passing and deliberately broken fixtures.
2. Harden `validate-secrets.mjs` to use `git ls-files -z`, split on `\0`, fail on unexpected read errors, add encrypted private key detection, and drop the dead `vendor/` skip.
3. Update `validate-gherkin.mjs` to count `Rule:` children in the parsed AST and strip leading whitespace (`^\s*Feature:`) or rely on parser diagnostics.
4. Remove unused `existsSync` in `validate-kanban-content.mjs`, wrap `JSON.parse` with a clear diagnostic, and consider parameterising the ticket ID (or citing `ADR-0005`) in `generate-stub-impl.mjs`.

---

## R-08 (LOW) - CI artefact asymmetry, mutable action tags, repeated tool restores, floating NuGet pins, and unrequired build lane

### Risk Description / Explanation

The CI pipeline is fast and well-structured overall, but exhibits several operational and determinism rough edges alongside the owner-accepted unrequired build lane from `AS-10`.

### Evidence Outline

- **Incomplete artefact publication ([.github/workflows/ci.yml](.github/workflows/ci.yml), lines 78-84):** Only `services/authn/src/AuthSeparation.AuthN` is published (`authn-stub`). `AuthZ` and `UserInfo` stubs are built and tested (lines 73, 75) but never published as artefacts after `AUTH-021` and `AUTH-022` completed.
- **Redundant `dotnet tool restore`:** [.github/workflows/ci.yml](.github/workflows/ci.yml) (line 61) runs `dotnet tool restore`, and then line 70 runs `npm run lint:generated`, whose chained `generate:authn/authz/userinfo` scripts in [package.json](package.json) (lines 19-21) each invoke `dotnet tool restore` again (four restores per CI run).
- **Mutable GitHub Action tags:** [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 23, 25, 49, 53, 57, 80) and [.github/workflows/pages.yml](.github/workflows/pages.yml) (lines 39, 58, 60, 65) pin actions to major tags (`@v5`, `@v6`, `@v4`) instead of immutable commit SHAs.
- **Floating NuGet patch pins without lockfiles:** `Microsoft.AspNetCore.Mvc.NewtonsoftJson` and `Microsoft.AspNetCore.Mvc.Testing` are pinned to `9.0.*` in all six service/test `.csproj` files ([AuthSeparation.AuthN.csproj](services/authn/src/AuthSeparation.AuthN/AuthSeparation.AuthN.csproj) line 10; [AuthSeparation.AuthN.Tests.csproj](services/authn/tests/AuthSeparation.AuthN.Tests/AuthSeparation.AuthN.Tests.csproj) line 12; and siblings) with no `packages.lock.json`, drifting silently from `9.0.19` (August 2026) to `9.0.23` (December 2026).
- **Accepted unrequired build check (`AS-10`):** Live ruleset `20891102` requires only `Validate specifications`; `Build and test services` (101 tests + `npm run lint:generated`) reports but does not block merges. Recorded as an explicit owner trade-off in [docs/backlog.md](docs/backlog.md) (lines 157-167).

### Impact Analysis

Low immediate risk on a closed, single-maintainer repository; medium supply-chain and reproducibility exposure if the repository is reopened or used as a CI reference template.

### Refactor Recommendation and Strategy

1. Publish all three service stubs (or document explicitly in `ci.yml` why only `authn-stub` is uploaded).
2. Pin GitHub Actions in `ci.yml` and `pages.yml` to full commit SHAs with version comments.
3. Deduplicate `dotnet tool restore` into the top-level `generate` script (keeping individual `generate:*` scripts safe if desired via a short helper).
4. Consider exact NuGet versions or `RestorePackagesWithLockFile` if reproducible historical builds are valued.

---

## R-09 (LOW) - Repository ergonomics and carried-over minor polish

### Risk Description / Explanation

Several minor ergonomic gaps affect first-time GitHub visitors and local hygiene, alongside LOW/INFO items intentionally deferred during `AS-10`.

### Evidence Outline

- **No root `README.md`:** The root holds [auth-separation_README_v1.md](auth-separation_README_v1.md) and no `README.md`, so GitHub does not render an introductory landing page when opening the repository URL.
- **Undisposed HTTP objects in tests:** `StubServesContractTests.cs` in [AuthN](services/authn/tests/AuthSeparation.AuthN.Tests/StubServesContractTests.cs) (lines 38-49, 67-69), [AuthZ](services/authz/tests/AuthSeparation.AuthZ.Tests/StubServesContractTests.cs) (lines 44-53, 86-88, 109-111), and [UserInfo](services/userinfo/tests/AuthSeparation.UserInfo.Tests/StubServesContractTests.cs) (lines 40-49, 86-88, 99-101, 111-113) allocates `HttpClient`, `HttpRequestMessage`, and `HttpResponseMessage` without `using` declarations.
- **Unused `coverlet.collector` dependency:** Referenced at `6.0.2` (latest `10.1.1`) in all three test `.csproj` files (line 11) with no coverage collection or threshold configured.
- **Incomplete `.gitignore`:** [.gitignore](.gitignore) omits `artefacts/` (created by the CI `dotnet publish` command in `ci.yml` line 78) and `_site/` (created by `pages.yml` line 46).
- **Carried-over accepted items from v1 (`AS-10`):** Test/host/config triplication across the three services (v1 R-05/R-06, justified unless a fourth service is added), `npm run lint:generated` repairing uncommitted hand-edits in place (v1 R-07), and the published Kanban board ([auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html), line 68) displaying four empty flow columns without an `ADR-0005` subtitle note (v1 R-08).

### Impact Analysis

Low technical impact, but adding a concise root `README.md` and `.gitignore` entries meaningfully improves first-impression usability for hiring managers and engineers.

### Refactor Recommendation and Strategy

1. Add a short root `README.md` linking directly to `auth-separation_README_v1.md`, `auth-separation_architecture_v1.md`, `docs/project-contract.md`, and the live Kanban board without altering the versioned spec file.
2. Add `using` declarations for `HttpClient`, `HttpRequestMessage`, and `HttpResponseMessage` in the test classes, add `artefacts/` and `_site/` to `.gitignore`, and remove unused `coverlet.collector`.

---

## Dependency, Security, and Licence Pass

| Area | Status | Evidence |
|---|---|---|
| **npm lockfile & audit** | **3 HIGH (dev-only)** | `npm audit` exits 1 (`brace-expansion`, `fast-uri`, `js-yaml` via `@asyncapi/parser@3.6.3`; see `R-03`). `npm audit --omit=dev` exits 0 (0 vulnerabilities). `portfolio-kanban-generator@1.0.0` is absent from `package-lock.json` (`R-02`). |
| **NuGet audit & freshness** | **0 vulnerable** | `dotnet list AuthSeparation.sln package --vulnerable --include-transitive` reports 0 vulnerabilities across all 7 projects. `9.0.*` floats to `9.0.23`; test tooling packages (`Microsoft.NET.Test.Sdk` 17.12.0, `xunit.runner.visualstudio` 2.8.2, `coverlet.collector` 6.0.2) lag latest majors (`R-08`, `R-09`). |
| **Committed secrets** | **Clean (89 files)** | `npm run lint:secrets` scanned 89 tracked files against 8 rules with 0 findings. All spec hostnames use `*.example.internal`. Edge-case scanner gaps recorded in `R-07`. |
| **Unsafe-input / injection surfaces** | **Clean / low risk** | Generated Kanban HTML ([auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html), lines 95-99) HTML-escapes all ticket fields via `esc()` before DOM insertion; zero external network requests. Node scripts use `execFileSync` (no shell interpolation). C# stubs return 501 with no database/shell/file access. |
| **Declared licence** | **MIT (one spec conflict)** | Root [LICENSE](LICENSE) (MIT, Gary Brooks 2026), [package.json](package.json) (line 7, `"license": "MIT"`), and [auth-separation_README_v1.md](auth-separation_README_v1.md) (line 183) agree on MIT. However, [auth-separation_authn-api_v1.yaml](specs/auth-separation_authn-api_v1.yaml) (line 18) declares `license: name: Internal use only`, and AuthZ/UserInfo specs omit `info.license` (`R-06`). |

---

## Non-Findings, Checked and Cleared

- **Offline self-containment of the published Kanban board:** Confirmed in [auth-separation_implementation-kanban_v1.html](auth-separation_implementation-kanban_v1.html) (lines 1-219) - zero `<script src>`, zero `<link>`, zero external font/CDN URLs, and full `esc()` escaping on rendered card/modal HTML.
- **First-commit SDD provenance:** Git history preserves `7d4dbcd` as the specification set alone, and active GitHub ruleset `20891102` enforces `deletion` and `non_fast_forward` protection on `main` with `bypass_actors: []`.
- **Workflow token permissions:** [.github/workflows/ci.yml](.github/workflows/ci.yml) (lines 9-10) restricts `GITHUB_TOKEN` to `contents: read`; [.github/workflows/pages.yml](.github/workflows/pages.yml) (lines 21-24) scopes strictly to `contents: read`, `pages: write`, and `id-token: write`.

---

[<- Previous: Executive Summary](01_EXECUTIVE_SUMMARY.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2043Z.md) | [Next: Project Reviews ->](03_PROJECT_REVIEWS/PROJECT_001_auth-separation.md)
