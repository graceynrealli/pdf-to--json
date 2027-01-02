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
| `docs/SRS-WEB.md` | v0.14 | DRAFT / IN REVIEW; 77 AC; not PO-approved | `817bb78a714a9059cc6baf43b19b2389f2a6926e` |
| `docs/SRS-WEB-SCREEN-SPECS.md` | v0.2 | DRAFT / IN REVIEW; 21/21 screens have A-F coverage | `6aef91d46d67187ac120f6ea17fde473f0cfacc8` |
| `docs/TRACEABILITY-COVERAGE.md` | v0.6 | DRAFT / IN REVIEW; 17/17 REQ and 36/36 FR mapped; 77 AC | `79d77e322f2377dd0e36138d9238c97f20e872f5` |
| `docs/PO-DECISION-PACK.md` | v0.1 | DRAFT / IN REVIEW; decisions and blockers recorded | Current main version |
| `docs/REQUIREMENTS-BASELINE-AUDIT.md` | v0.6 | DOCUMENTATION AUDIT — IN PROGRESS; AUD-017/AUD-020/AUD-021 fixed at documentation level, AUD-018 partially remediated | `940653486531226de3c5fc8a4c2f53d825e4712b` |
| `docs/WORKLOG.md` | v0.2 | ACTIVE | Updated in this checkpoint |
| `docs/DATA-CONTRACT.md` | v0.2 | PROPOSED; CSV lossless payload gap fixed in documentation; pending PO/Tech Lead review | `0d36704ef311109d67a2fb095905b7cf8b993d90` |
| `schemas/exercise-dataset.schema.json` | candidate v1.0.0 | PROPOSED; JSON syntax checked, formal schema validation not run | `5f3a3fa6a40860dbbbdbe924e64c11e2012ebaaa` |
| `examples/canonical-dataset.example.json` | example v1.0.0 | Synthetic example includes four core types and one extension type | `74d33589913a6a101a825143521fb3644b97dd9d` |
| `docs/DATA-CONTRACT-REVIEW.md` | v0.1 | Review findings and example checks recorded; formal schema validation not run | `986beca305bab7f62f81f7c93cd662b79e918317` |
| `docs/DATA-CONTRACT-TEST-VECTORS.md` | v0.1 | Positive/negative schema and semantic vectors plus future export round-trip plan; NOT RUN | `c652acace4f3b30621a853543c32c893871bb521` |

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
- AUD-016: PARTIALLY REMEDIATED — canonical contract artifacts created; formal schema validation and PO/Tech Lead review pending.
- AUD-017: FIXED at documentation level — normalized CSV now carries lossless content and answer payload JSON; no exporter exists yet.
- AUD-020: FIXED — SRS data dictionary exercise types now align with PD-02 and screen specs.
- AUD-021: FIXED — SRS REQ→AC matrix now includes AC-76/AC-77 in the correct REQ rows.
- AUD-018: PARTIALLY REMEDIATED — semantic rules and schema limitations documented; formal validator and PO/Tech Lead review pending.
- AUD-006..007: resolved at direction level by PD-04/05; detailed approval roles and RBAC remain TBD.
- AUD-008: partially resolved by PD-07..09; field/column contracts remain TBD and API target is blocked.
- AUD-009: OPEN — evidence required for OCR, deployment/retention and NFR targets.
- AUD-010: OPEN — AC-01..75 expanded; data contract draft added; unresolved retry/recovery, OCR, RBAC, rights and LMS-contract cases remain TBD; ACs not executed.
- AUD-013: FIXED — BRD export rule and appendix now agree with PD-10.
- AUD-014: FIXED — BRD and SCR-30 reflect all four confirmed core exercise types.
- AUD-015: FIXED — checkpoint refreshed in this worklog update.

## Next execution sequence

1. Run formal Draft 2020-12 schema validation and positive/negative vectors when a validator is available; do not claim validation until executed.
2. Review/approve the Data Contract v0.2 field and export mappings with PO/Tech Lead; keep DC-01..DC-12 open until decided.
3. Continue the BRD ↔ SRS ↔ Screen Specs ↔ Traceability consistency audit.
4. Collect representative PDF/workload/deployment evidence for OCR, retention, topology and measurable NFR decisions.
5. Keep LMS/API mapping blocked until target docs, sandbox, auth and payload contract are supplied.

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


## 2027-01-02 — Data Contract Review checkpoint

- Added `docs/DATA-CONTRACT-REVIEW.md` and `docs/DATA-CONTRACT-TEST-VECTORS.md`; updated Data Contract to v0.2. The normalized CSV package now has lossless `content_json` and `answer_data_json` columns; child CSV files are projections.
- Added proposed semantic validation rules (including answer completeness by core type) and documented current JSON Schema limitations (BCP 47, date-time format assertion, cross-record references, page ranges and answer completeness).
- Checked the synthetic example: JSON parse passed; 5/5 exercise IDs unique; targeted option/blank/matching/word-formation references and blank placeholders passed. Formal JSON Schema validation and CSV/XLSX round-trip tests were not run.
- SRS Web v0.14 has 77 unique AC; Traceability v0.6 maps 77/77 AC; audit v0.6 records AUD-017, AUD-020 and AUD-021 FIXED at documentation level and AUD-018 PARTIALLY REMEDIATED.
- All requirements artifacts remain draft/proposed. No source code, DB, API/exporter implementation, deployment, merge or release was performed.
