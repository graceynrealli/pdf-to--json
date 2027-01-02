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
| `docs/TRACEABILITY-COVERAGE.md` | v0.6 | DRAFT / IN REVIEW; 17/17 REQ, 36/36 FR and 77/77 AC mapped; 21/21 screens | `79d77e322f2377dd0e36138d9238c97f20e872f5` |
| `docs/PO-DECISION-PACK.md` | v0.2 | DRAFT / IN REVIEW; PD decisions and blockers recorded; DC review linked | `cb2212e1ac2364929fe47301b440de932551fdc2` |
| `docs/REQUIREMENTS-BASELINE-AUDIT.md` | v0.7 | DOCUMENTATION AUDIT — IN PROGRESS; Data Contract validation evidence added; approvals pending | `11b0402989c8f2e983f834c9f419167fbbcb47ac` |
| `docs/WORKLOG.md` | v0.3 | ACTIVE | Updated in this checkpoint |
| `docs/DATA-CONTRACT.md` | v0.3 | PROPOSED; schema and targeted semantic validation evidence linked; DC-01..12 remain open | `741e87a1b4d26f0640c4c64435197f8d6a43c893` |
| `schemas/exercise-dataset.schema.json` | candidate v1.0.0 | PROPOSED; Draft 2020-12 schema check and example validation passed; not a product validator | `5f3a3fa6a40860dbbbdbe924e64c11e2012ebaaa` |
| `examples/canonical-dataset.example.json` | example v1.0.0 | Synthetic example includes four core types and one extension type; schema validation passed | `74d33589913a6a101a825143521fb3644b97dd9d` |
| `docs/DATA-CONTRACT-REVIEW.md` | v0.2 | Review findings, formal schema validation and targeted semantic results recorded | `dfc474689ac46be7f8661cb151ee5de1f763cd43` |
| `docs/DATA-CONTRACT-TEST-VECTORS.md` | v0.2 | DV-P01..P04 and DV-N01..N11 partially executed; DV-X01..X05 NOT RUN | `f057ecb936ca54fc9592ce0043bd6a1dc0f37821` |
| `docs/DATA-CONTRACT-DECISION-REVIEW.md` | v0.1 | Consolidated DC-01..DC-12 recommendations; not PO/Tech Lead approved | `6975425c83095be4a4b4cb6624671b65674be268` |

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

- AUD-001..005, AUD-011..012: FIXED at documentation/ID-mapping level.
- AUD-006..007: direction resolved by PD-04/05; detailed approval roles and server RBAC matrix remain TBD.
- AUD-008: PARTIALLY RESOLVED — Data Contract v0.3 and candidate schema exist; canonical fields/export mappings await PO/Tech Lead approval; PD-11 API contract is blocked.
- AUD-009: OPEN — evidence required for OCR, deployment/retention and measurable NFR targets.
- AUD-010: PARTIALLY REMEDIATED — 77 AC mapped; policy/evidence dependencies remain and no product AC has been executed.
- AUD-013..015: FIXED at documentation level.
- AUD-016: PARTIALLY REMEDIATED — Draft 2020-12 schema self-check and example validation passed; approval pending.
- AUD-017: FIXED at documentation level — normalized CSV includes lossless content and answer payload JSON; exporter is not implemented.
- AUD-018: PARTIALLY REMEDIATED — targeted semantic vectors executed; full semantic validation and exporter round-trip remain unverified.
- AUD-020..021: FIXED at documentation consistency level.
- DC-01..DC-11: recommendations consolidated, still PROPOSED. DC-12: BLOCKED_EXTERNAL_INPUT.

## Next execution sequence

1. PO/Tech Lead review of DC-01..DC-11, with DC-02/DC-11 handled together and DC-03..DC-05 reviewed with a Learning SME.
2. Obtain the target LMS/API documentation, authentication details, sandbox and test contract before any DC-12/API mapping.
3. Collect representative PDFs and workload/deployment evidence for OCR, topology, retention, NFR and browser decisions.
4. After explicit implementation authorization, build a product semantic validator and exporters, then execute full semantic and CSV/XLSX round-trip vectors.
5. Keep all unapproved contract decisions PROPOSED/TBD; do not promote the recommendation pack to baseline by implication.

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


## 2027-01-02 — Data Contract validation and decision consolidation

- Verified repository `main` baseline at `88301b2689847722bfccc9025e9a2168bd371492` before this pass.
- Ran Python `jsonschema` 4.26.0 with Draft 2020-12. Schema self-check passed; the committed example passed with date-time format assertion enabled.
- Executed DV-P01..P04 and DV-N01..N11. Schema results and targeted semantic checks are recorded in Test Vectors v0.2. The semantic harness was one-off and partial, not a product validator.
- DV-X01..X05 remain NOT RUN because no exporter exists.
- Added Data Contract Decision Review v0.1 with recommended directions for DC-01..DC-12. All recommendations remain PROPOSED; DC-12 is BLOCKED_EXTERNAL_INPUT.
- Updated Data Contract v0.3, Review v0.2, Test Vectors v0.2, PO Decision Pack v0.2 and Requirements Baseline Audit v0.7.
- Static cross-document inventory rechecked: 17/17 BRD REQ represented in traceability (including slash/range notation), 36/36 FR mapped, 77/77 AC mapped (including ranges), and 21/21 screen registry IDs have screen specs.
- BRD/SRS and canonical contract remain DRAFT/PROPOSED. No source code, DB, API, exporter, deployment, merge or release was performed.


## 2027-01-02 — Open decisions resolved

- PO accepted the recommendations for DC-01..DC-11, PD-12, PD-14, PD-15, PD-17 and PD-18; see `docs/DECISIONS-2027-01-02.md`.
- PD-11 resolved by a target change: the first target is the owner's own IELTS practice app (lesson JSON via its admin import). DC-12 stays blocked for third-party LMS targets.
- PD-13 approach confirmed: per-page text layer, else vision model; numeric limits TBD.
- Documentation only. No code, deployment, merge or release.


## 2027-01-02 — Implementation started

- The PO asked for the tool to be built and merged ("hoàn thành dev, test, push và merge main"), which is the separate authorization this worklog required.
- Built as small stacked PRs: core engine and CLI, cost estimate and CSV, XLSX, structure detection, local server with jobs and progress events, web UI, sign-in and model list. Details are in the PR descriptions and the README.
- Not implemented: distribution approval and rights evidence workflow (PD-04, PD-12), audit log, OCR-free structure detection for image scans, LMS/API delivery (PD-11 now targets the IELTS app import), measured cost and limits (PD-13/PD-15), any run against a real model (no key was available).
