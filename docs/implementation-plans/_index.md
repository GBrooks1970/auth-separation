---
version: 8
created: 2026-12-21T15:57Z
updated: 2026-12-23T19:49Z
project: auth-separation
type: implementation-plan-index
language: en-GB
---

# Implementation plans

Check the [backlog](../backlog.md) and the [project contract](../project-contract.md)
before acting. A plan records one decision. It does not reopen parked work.

| Item | Plan | Status |
|---|---|---|
| AUTH-MAINT-01 | [Verify the YamlDotNet repair and align Auth checks v1](2026-12-23_auth-maint-01-yamldotnet-and-verification.md) | implemented on 2026-12-23. Owner approved v1 with D1, D2 and D3 on 2026-12-23. [Auth #31](https://github.com/GBrooks1970/auth-separation/pull/31) (`f2936aa`) and [Library #171](https://github.com/NeoCognitus70/portfolio-prompts/pull/171) (`982d28f`) [verified](2026-12-23_auth-maint-01-yamldotnet-and-verification.md#verified-delivery-on-23-december-2026). |
| LIFECYCLE-P7-B4 | [Auth Separation development workflow v1](2026-12-21_lifecycle-p7-b4-workflow.md) | implemented, approved by the project owner on 2026-12-21. Verified 2026-12-21 at `16be77a` via [#25](https://github.com/GBrooks1970/auth-separation/pull/25). |
| AS-11 | [Tranche 2 review remediation, DTO fidelity, negative controls and audit hardening v1](2026-12-21_as-11-tranche-2-remediation-and-hardening.md) | implemented 2026-12-23, approved by Gary Brooks on 2026-12-21 (`D1`-`D5` option `(a)`). Merged in [#27](https://github.com/GBrooks1970/auth-separation/pull/27) (`61e7e6e`); `main` CI [`51292200235`](https://github.com/GBrooks1970/auth-separation/actions/runs/51292200235) & Pages [`51292200387`](https://github.com/GBrooks1970/auth-separation/actions/runs/51292200387) PASS, live HTTP 200. |
| AS-12 | [Clear the YamlDotNet advisory that fails the dependency audit v1](2026-12-23_as-12-yamldotnet-advisory.md) | approved by the project owner on 2026-12-23 (D1 (a), D2 (a)). implemented on 2026-12-23. [#30](https://github.com/GBrooks1970/auth-separation/pull/30) merged at `aff8ae0`. [Main CI and manual audit verified](2026-12-23_as-12-yamldotnet-advisory.md#outcome). |
