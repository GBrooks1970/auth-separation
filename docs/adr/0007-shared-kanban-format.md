# 0007. The board uses the shared risk-block format

**Status:** Accepted
**Date:** 2026-12-26
**Supersedes in part:** [`ADR-0004`](0004-kanban-status-is-generated.md), its rule that Ready and Backlog are computed

## Context

This project's board was the exemplar for the portfolio's shared generator, and it kept its own `auth-table` format:
seven-column ticket tables, with readiness worked out from the **Blocked by** column. Most other portfolio boards
read the shared `risk-block` format. On 2026-12-26 the owner decided to move this board to the shared format
(portfolio [decision brief 3](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/portfolio-docs/programmes/p13-kanban/PORTFOLIO_KANBAN_DEFERRED_TRACK_2026-12-26.md),
H1 option 2). The brief had recommended keeping the old format, because of the cost below.

The shared format has no dependencies, and it expects a score. The 51 `AUTH-nnn` tickets have none, because
scoring unbuilt work would fabricate precision.

## Decision

1. Each `AUTH-nnn` ticket is a headed record in `docs/backlog.md`, grouped by priority band. `COMPLETE` means Done
   and `RECORDED` means Parked.
2. The tickets carry `Score: n/a`, which generator 1.3.0 reads as deliberately unscored. No score is invented.
3. **Every status is authored.** Nothing computes Ready.
4. Phase, type and blockers stay in each record for the reader.
5. The ten resolved `AS-nn` items also become cards. The board had left them out.

The rest of `ADR-0004` stands: the backlog owns status, the board is generated and never hand-edited, and drift fails
`npm run verify`.

## Consequences

- **No card changes column.** All 46 unfinished tickets are Parked, and a parked ticket never became Ready anyway.
- **The protection against wrong promotions is gone.** `ADR-0004` records five tickets that a manual closure would
  have missed. If the programme resumes, readiness must be checked by hand, or the project should return to
  `auth-table`, which the generator still supports. That choice belongs with any decision to supersede `ADR-0005`.
- The board no longer shows blocked badges, or the phase and type filters.
- `docs/kanban-content.json` and `npm run lint:kanban-content` are unchanged.

## Alternatives considered

- **Keep `auth-table`.** Nothing was broken, and it kept derived readiness. Not chosen by the owner.
- **Score all 51 tickets.** Rejected: the numbers would be invented.
- **Keep the tables beside the new records.** Rejected: two copies of 51 statuses would drift.
