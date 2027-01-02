# PDF-to-Learning Tool — Worklog / Context Checkpoint

> Last updated: 02/01/2027  
> Current branch: `main`  
> Repository: https://github.com/graceynrealli/pdf-to--json

## Goal

Produce a consistent, traceable, PO-reviewable requirements baseline for the standalone Web PDF-to-Learning Tool. Keep confirmed decisions separate from proposals and unresolved questions.

## Current baseline

| Artifact | Version | Status | Latest content SHA |
|---|---|---|---|
| `docs/BRD.md` | v0.2 | DRAFT / IN REVIEW; not PO-approved | `ccc3e8a0507b985b1f23b1ad3c39529c12cbfc77` |
| `docs/SRS-WEB.md` | v0.11 | DRAFT / IN REVIEW; 75 AC; not PO-approved | `3a6444b3139c33240270b9d859f32996aaadb1ff` |
| `docs/SRS-WEB-SCREEN-SPECS.md` | v0.2 | DRAFT / IN REVIEW; 21/21 screens have A-F coverage | `6aef91d46d67187ac120f6ea17fde473f0cfacc8` |
| `docs/TRACEABILITY-COVERAGE.md` | v0.3 | DRAFT / IN REVIEW; 17/17 REQ and 36/36 FR mapped; 75 AC | `8088a6421a9b3c5af8c31f14d29f3dbd6e0eb305` |
| `docs/PO-DECISION-PACK.md` | v0.1 | DRAFT / IN REVIEW; decisions and blockers recorded | Current main version |
| `docs/REQUIREMENTS-BASELINE-AUDIT.md` | v0.4 | DOCUMENTATION AUDIT — IN PROGRESS; AUD-016 partially remediated | `a3f7c52201dc75440abe8c0ea6274ecccf4e94b5` |
| `docs/WORKLOG.md` | v0.2 | ACTIVE | Updated in this checkpoint |
| `docs/DATA-CONTRACT.md` | v0.1 | PROPOSED; pending PO/Tech Lead review | `74638a4268c88aff21d64f28d00842494042b606` |
| `schemas/exercise-dataset.schema.json` | candidate v1.0.0 | PROPOSED; JSON syntax checked, formal schema validation not run | `5f3a3fa6a40860dbbbdbe924e64c11e2012ebaaa` |
| `examples/canonical-dataset.example.json` | example v1.0.0 | Synthetic example includes four core types and one extension type | `74d33589913a6a101a825143521fb3644b97dd9d` |

## Governance

- [CONFIRMED] means an explicit user decision or an explicitly delegated recommendation has been applied.
- [PROPOSED], [ASSUMPTION] and [TBD] must not be silently promoted to confirmed.
- Documentation commits do not mean PO approval or implementation authorization.
- Current scope is documentation/requirements analysis only. No code, DB schema/migration, API implementation, deployment, merge or release without separate explicit authorization.
- Batch questions; do not interrupt for details that can safely remain [TBD] with options and impact.

## Confirmed decisions

- Standalone Web tool; local and server deployment.
- PD-01: Auto-detect Unit/Section candidates; user reviews/corrects and saves a structure revision.
- PD-02: Four core MVP types (multiple_choice, fill_in_the_blank, matching, word_formation) plus extensibility for other source-PDF types.
- PD-03: Both generate_new and extract_restructure modes, selected per processing job.
- PD-04: Internal draft export with clear labeling; external/API distribution requires approval and rights gate.
- PD-05: Local single-user without mandatory login; server authentication/RBAC.
- PD-06: Centrally administered provider/model configurations.
- PD-07: Tool-owned versioned canonical exercise schema.
- PD-08: Normalized CSV package; JSON-in-cell single-CSV fallback.
- PD-09: Multi-sheet XLSX linked by exercise_id.
- PD-10: One format per export request initially.
- PD-12: Rights evidence capture and designated distribution approval.
- PD-16: SSE progress updates with polling fallback, subject to feasibility.
- JSON, CSV, XLSX output and API integration direction.

## Open / blocked decisions

- PD-11: API target and contract blocked on external platform documentation and sandbox.
- PD-13: OCR scope, engine, languages and PDF limits require representative samples.
- PD-14: Deployment topology, storage, backup and retention values require architecture input.
- PD-15: Measurable NFR/SLA/browser support requires workload evidence.
- PD-17: Initial UI language TBD.
- PD-18: No Design System has been approved; reuse existing or propose a small admin kit for review.

## Latest audit findings

- AUD-001..005, AUD-011..012: FIXED
- AUD-008: PARTIALLY RESOLVED — Data Contract v0.1 and candidate schema drafted; approval pending.
- AUD-010: PARTIALLY REMEDIATED — 75 AC; policy/evidence dependencies and execution remain open.
- AUD-016: PARTIALLY REMEDIATED — canonical contract artifacts created; formal schema validation and PO/Tech Lead review pending..
- AUD-006..007: resolved at direction level by PD-04/05; detailed approval roles and RBAC remain TBD.
- AUD-008: partially resolved by PD-07..09; field/column contracts remain TBD and API target is blocked.
- AUD-009: OPEN — evidence required for OCR, deployment/retention and NFR targets.
- AUD-010: OPEN — AC-01..75 expanded; data contract draft added; unresolved retry/recovery, OCR, RBAC, rights and LMS-contract cases remain TBD; ACs not executed.
- AUD-013: FIXED — BRD export rule and appendix now agree with PD-10.
- AUD-014: FIXED — BRD and SCR-30 reflect all four confirmed core exercise types.
- AUD-015: FIXED — checkpoint refreshed in this worklog update.

## Next execution sequence

1. Resolve remaining AC TBD dependencies and refine ACs with PO/Tech Lead; execute only after requirements approval and implementation.
2. Cross-check BRD, SRS, screen specs and traceability for status/ID/rule/screen consistency.
3. Detail canonical schema and JSON/CSV/XLSX contracts without assuming a target LMS contract.
4. Collect evidence for OCR, deployment/retention and NFR decisions.
5. Re-run documentation audit and update this checkpoint.

## Stop conditions

If a decision requires unavailable external evidence or a product choice not safely covered by the delegated recommendations, keep it [TBD]/BLOCKED and report it as a grouped decision. Do not start implementation.

## 2027-01-02 — Decision application and consistency audit

- Applied the PO-delegated recommendations and updated PO Decision Pack, BRD, SRS, screen specs and traceability.
- This audit pass detected and fixed two cross-document decision drift issues: BRD BR-08/Appendix A contradicted PD-10; BRD exercise-type table and SCR-30 selector/sample data contradicted PD-02.
- Updated `docs/REQUIREMENTS-BASELINE-AUDIT.md` with current decision status and findings AUD-013..015.
- BRD/SRS remain DRAFT / IN REVIEW. No implementation, DB/API coding or deployment was authorized.


## 2027-01-02 — FR × AC coverage review

- Reviewed all 36 SRS FR against scenario applicability and added AC-37..AC-70 (70 AC total).
- Expanded traceability with scenario coverage summary and explicit unresolved dependencies.
- Updated audit finding AUD-010 to PARTIALLY REMEDIATED; documentation coverage improved, but PO/evidence dependencies and test execution remain open.
- No source code, database, API implementation, deployment, merge or release was performed.


## 2027-01-02 — Data Contract checkpoint

- Added docs/DATA-CONTRACT.md and schemas/exercise-dataset.schema.json as proposed contract artifacts.
- Added examples/canonical-dataset.example.json with all four core types and an extension type using synthetic content.
- Updated SRS to v0.11 and expanded AC count to 75; updated traceability and audit state.
- Canonical field names, CSV package columns, XLSX columns, answer-key exposure, extension registry and schema version remain proposed pending review.
- No source code, DB, API implementation, exporter implementation, deployment, merge or release was performed.
