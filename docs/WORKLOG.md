# PDF-to-Learning Tool — Worklog / Context Checkpoint

> Last updated: 02/01/2027  
> Current branch: `main`  
> Repository: https://github.com/graceynrealli/pdf-to--json

## Goal

Use the BRD and SRS to produce a consistent, traceable, PO-reviewable requirements baseline for the standalone Web PDF-to-Learning Tool. Keep confirmed decisions separate from proposals and unresolved questions.

## Current baseline

| Artifact | Version | Status | Latest known commit |
|---|---|---|---|
| `docs/BRD.md` | v0.2 | DRAFT / IN REVIEW; not PO-approved | `da667adbc8a45fb920894c4d251d45a4afa3a8bc` |
| `docs/SRS-WEB.md` | v0.9 | DRAFT / IN REVIEW; not PO-approved | `9717955ebad0ea5eb82c18f092ed5d240deecfcc` |
| `docs/SRS-WEB-SCREEN-SPECS.md` | v0.2 | DRAFT / IN REVIEW; 21/21 screens have A-F coverage | `86e55c7a7c7fb8ece614537eab95f214a49361eb` |
| `docs/TRACEABILITY-COVERAGE.md` | v0.1 | DRAFT / IN REVIEW; 17/17 REQ and 36/36 FR mapped | `d181225c8613d59a83f3f0faf85df869134e257e` |
| `docs/PO-DECISION-PACK.md` | v0.1 | PROPOSED / PENDING PO REVIEW | `c3abba0639349fdaefbbe2187a6461e5b95cd20c` |
| `docs/REQUIREMENTS-BASELINE-AUDIT.md` | v0.1 | IN PROGRESS | `6caa5399524e5ff005556c7b640f48a9147b2f6c` |
| `docs/WORKLOG.md` | v0.1 | ACTIVE | `3776de575b270a163f7fd9f8043bb9c138861fcd` |

## Confirmed decisions

- Standalone tool, not embedded in an existing LMS.
- Local and server deployment support.
- Web Application interface.
- Multi-AI-provider direction.
- JSON, CSV and Excel (.xlsx) output, with user-selectable format.
- API integration direction for a learning platform; target and contract remain TBD.

Important interpretation: user confirmed format selection, not multi-format export in one request. Multi-format-in-one-request remains TBD.

## Governance rules

- Use [CONFIRMED], [PROPOSED], [ASSUMPTION], [TBD], [OUT OF SCOPE] consistently.
- Never promote a proposal or assumption to confirmed without explicit user/PO decision.
- A documentation commit is not PO approval and is not implementation authorization.
- Do not start code, database schema/migrations, API implementation, deployment, merge or release without explicit authorization.
- Batch PO decisions by topic; do not interrupt with one small question at a time.
- Verify actual GitHub file contents and commit results; do not claim work that was not verified.

## Latest audit findings

- AUD-001 FIXED: BRD platform status aligned to Web; Q-01 closed; DEC-09 recorded.
- AUD-002 FIXED: SRS module IDs renamed to WEB-MOD-xx; 8-module sitemap, Screen Registry, module detail and BRD MOD-xx crosswalk aligned.
- AUD-003 FIXED (template coverage): User Flow and Status Lifecycle proposals exist for all 8 WEB-MOD; A-F screen specs cover 21/21 registered screens. Remaining TBDs are explicit and decision-dependent.
- AUD-004 FIXED (ID mapping): 17/17 REQ mapped; 36/36 FR have at least one AC; no orphan IDs detected. AC type-depth remains open.
- AUD-011 FIXED: SRS detailed rules renamed SBR-xx to avoid collision with BRD BR-xx.
- AUD-012 FIXED: SRS 8-module sitemap, registry, module details and crosswalk aligned.
- AUD-005 FIXED: one selected output format per request is the confirmed interpretation; simultaneous multi-format remains TBD.
- AUD-006..010 OPEN: approval/rights, authentication/RBAC, output contracts, NFR targets and FR/AC coverage.

See `docs/REQUIREMENTS-BASELINE-AUDIT.md` for the detailed audit. See `docs/PO-DECISION-PACK.md` for grouped unresolved decisions and recommendations.

## Next execution sequence

1. Improve AC category depth (Happy/Validation/Permission/Edge/Retry) and re-run mapping when PO decisions change. Initial matrix: `docs/TRACEABILITY-COVERAGE.md`. Module User Flow and Status Lifecycle drafts exist for all 8 WEB-MOD.
2. Complete module User Flows, lifecycle tables and module UI rules.
3. Complete A-F screen specifications for all screens in Screen Registry; do not invent brand/design values.
4. Build a traceability/coverage matrix: BRD REQ → SRS FR → BR → Screen/API/Job → AC; identify orphan and many-to-many mappings.
5. Prepare grouped PO decision packs for unresolved product, access, AI/OCR, export/API, compliance and operational questions.
6. Re-run consistency audit and update this checkpoint.

## Stop conditions

Stop and request a consolidated PO decision only where the next documentation step requires choosing product behavior that cannot be safely represented as PROPOSED/TBD. Do not block on questions that can be documented as options with impacts.
