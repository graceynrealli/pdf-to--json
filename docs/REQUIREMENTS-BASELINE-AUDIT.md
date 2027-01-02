# PDF-to-Learning Tool — Requirements Baseline Audit

> **Version:** v0.7  
> **Ngày kiểm tra:** 02/01/2027  
> **Phạm vi:** BRD v0.2, SRS Web v0.14, screen specs v0.2, traceability v0.6, PO decision pack v0.2 trên nhánh `main`.  
> **Trạng thái:** DOCUMENTATION AUDIT — IN PROGRESS  
> **Giới hạn:** Chỉ rà soát/cập nhật tài liệu. Không thay đổi source code, database, API implementation, deployment hoặc release.

## 1. Baseline và trạng thái

| Artifact | Baseline | Kết quả |
|---|---|---|
| BRD | v0.2, DRAFT / IN REVIEW | Đã đối chiếu PD-01..PD-18; sửa mâu thuẫn export và trạng thái exercise types |
| SRS Web | v0.14, DRAFT / IN REVIEW | Đã thể hiện các quyết định đã chốt; output contracts, RBAC chi tiết và NFR vẫn còn TBD |
| Screen specs | v0.2, DRAFT / IN REVIEW | Đã sửa exercise selector để phản ánh đủ bốn core MVP types |
| Traceability | v0.3, DRAFT / IN REVIEW | 17/17 REQ, 36/36 FR; 75 AC; contract-related coverage added |
| PO decision pack | v0.1, DRAFT / IN REVIEW | PD-01..PD-10, PD-12, PD-16 đã được chốt/áp dụng; PD-11 bị block; PD-13..15, PD-17..18 mới chốt hướng xử lý |

## 2. Findings register

| ID | Severity | Finding | Remediation / Evidence | Status |
|---|---|---|---|---|
| AUD-001 | High | BRD platform và SRS platform từng không đồng nhất | BRD/SRS hiện thống nhất Web Application [CONFIRMED] | FIXED |
| AUD-002 | High | BRD MOD-xx và SRS module decomposition có nguy cơ va chạm namespace | SRS dùng WEB-MOD-xx và có crosswalk về BRD MOD-xx | FIXED |
| AUD-003 | High | Thiếu User Flow, Status Lifecycle và A-F screen specs | Có module flow/lifecycle draft và 21/21 screen A-F; TBD còn lại được giữ rõ | FIXED — documentation coverage |
| AUD-004 | Medium | Traceability có nguy cơ orphan sau chuẩn hóa module | 17/17 REQ và 36/36 FR có mapping; đây không phải bằng chứng test đã chạy | FIXED — ID mapping |
| AUD-005 | Medium | Hiểu nhầm chọn format thành multi-select trong cùng request | PD-10 chốt một format/request; BRD và SRS được đối chiếu lại | FIXED |
| AUD-006 | Medium | Approval và rights gate chưa được quyết định | PD-04/PD-12 đã chốt: draft export nội bộ có nhãn; external/API distribution cần approval và rights gate. Approver/evidence standard TBD | FIXED — direction; details TBD |
| AUD-007 | Medium | Local/server auth và RBAC chưa được quyết định | PD-05 chốt local single-user không bắt buộc login; server cần authentication/RBAC. Role matrix TBD | FIXED — deployment split; details TBD |
| AUD-008 | Medium | Output contract chưa đủ chi tiết để nghiệm thu/implement | DATA-CONTRACT.md v0.1 and candidate JSON Schema v1.0.0 now define a proposed envelope, core payloads, provenance, CSV package/fallback and XLSX mapping; field/mapping details still require PO/Tech Lead review. PD-11 API contract remains blocked | PARTIALLY RESOLVED — draft contract produced; approval pending |
| AUD-009 | Medium | NFR chưa có target đo lường | PD-13..15 chốt hướng thu thập evidence; file/page limits, OCR scope, topology, retention, workload/SLA/browser matrix chưa có dữ liệu | OPEN — evidence required |
| AUD-010 | Medium | AC coverage theo Happy/Validation/Permission/Edge/Retry chưa đủ | AC-01..77; added schema, CSV package/fallback, XLSX, provenance and semantic-integrity cases. Policy/API/OCR dependencies remain; ACs not executed | PARTIALLY REMEDIATED — dependencies open |
| AUD-011 | High | BRD BR-xx và SRS rule IDs từng trùng namespace | SRS detailed rules dùng SBR-xx; BR-xx dành cho BRD | FIXED |
| AUD-012 | High | Sitemap, Screen Registry, module detail và crosswalk từng không đồng nhất | Chuẩn hóa 8 WEB-MOD và crosswalk với BRD | FIXED |
| AUD-013 | High | BRD BR-08 và Appendix A mâu thuẫn PD-10 | BR-08/Appendix A được sửa: đúng một format mỗi export request trong initial scope | FIXED IN THIS PASS |
| AUD-014 | Medium | BRD đánh dấu bốn exercise types là PROPOSED và screen selector ghi enum TBD dù PD-02 đã chốt | BRD 5.4 và SCR-30 selector/sample data được sửa đủ bốn core types; extension contract tiếp tục TBD | FIXED IN THIS PASS |
| AUD-015 | Low | Worklog và audit checkpoint chứa baseline SHA/trạng thái/next steps cũ | Cập nhật checkpoint theo các file hiện tại và các finding mới | IN THIS PASS |
| AUD-016 | Medium | Canonical schema và export mapping chưa có contract artifact để review | Data Contract v0.3, candidate JSON Schema v1.0.0 and synthetic example reviewed. Draft 2020-12 schema self-check and example validation passed with jsonschema 4.26.0; targeted semantic vectors executed with limitations recorded. PO/Tech Lead approval pending | PARTIALLY REMEDIATED — validation evidence added; approval pending |
| AUD-017 | High | Normalized CSV package could silently omit fill-in-the-blank text templates and opaque extension payloads | Data Contract v0.2 adds lossless `exercise_content.csv.content_json` and `answer_key_status.csv.answer_data_json`; type-specific files are projections | FIXED — documentation mapping; exporter not implemented/tested |
| AUD-018 | Medium | Semantic validation expectations were too broad to guide acceptance and schema limitations were not explicit | Data Contract Review v0.2 and Test Vectors v0.2 record schema and targeted semantic execution; incomplete semantic coverage and exporter tests remain open | PARTIALLY REMEDIATED — PO/Tech review and full semantic/export verification pending |
| AUD-020 | Medium | SRS data dictionary retained a TBD exercise-type enum after PD-02 and SCR-30 had confirmed the four core types plus extensibility | SRS v0.13 updates the SCR-30 data dictionary and references Data Contract v0.2/test vectors; crosswalk updated | FIXED — documentation consistency |
| AUD-021 | Medium | SRS REQ→AC traceability matrix did not yet list newly added AC-76/AC-77 although the ACs existed | SRS v0.14 updates REQ-09/10 and REQ-12 rows; Traceability v0.6 source baseline synchronized | FIXED — documentation consistency |

## 3. Decision baseline

### Confirmed decisions
- PD-01: Auto-detect Unit/Section candidates; user reviews/corrects and saves a structure revision.
- PD-02: Core MVP exercise types are `multiple_choice`, `fill_in_the_blank`, `matching`, `word_formation`; extensibility for other types found in source PDFs is required.
- PD-03: Support `generate_new` and `extract_restructure` as distinct per-job processing modes.
- PD-04: Draft exports are internal-only and clearly labeled; API/public distribution requires approval and rights gate.
- PD-05: Local is single-user without mandatory login; server requires authentication and RBAC.
- PD-06: Provider/model configuration is centrally administered; processing users select enabled configurations only.
- PD-07: Tool owns a versioned canonical exercise schema independent of export targets.
- PD-08: Prefer normalized related CSV files/package; use one CSV with complex fields serialized as JSON strings when package consumption is unavailable.
- PD-09: XLSX workbook uses Exercises, Options, MatchingPairs and Metadata sheets linked by `exercise_id`.
- PD-10: Exactly one output format per export request in initial scope.
- PD-12: Uploader records source, permission basis and evidence; designated owner/reviewer approves distribution.
- PD-16: SSE for one-way job progress with polling fallback, subject to deployment/proxy feasibility.

### Blocked / unresolved
- PD-11: LMS/API target contract is blocked on platform docs, sandbox, authentication, payload and test credentials.
- PD-13: Text extraction first and OCR extension point; scanned-PDF scope, languages, engine and numeric limits need representative-PDF evidence.
- PD-14: Local/server topology, storage, backup and retention-by-data-class need architecture input.
- PD-15: NFR/SLA/browser matrix must be derived from workload and support evidence.
- PD-17: Localization-ready direction accepted; initial UI language TBD.
- PD-18: Reuse existing Design System or prepare a small admin UI kit for review; no visual system approved.

## 4. Coverage and readiness

- BRD REQ mapping: 17/17.
- SRS FR mapping: 36/36 have at least one AC reference.
- Registered screens: 21/21 have A-F screen-spec coverage.
- AC execution: 0; no implementation/runtime verification has been performed.
- AC depth: incomplete. Permission-negative, validation, edge, retry/recovery and mode-specific coverage still need review.
- Output approach is agreed, but canonical JSON fields, CSV package/container and projection details, XLSX formatting/safety rules and compatibility behavior remain proposed/TBD. Data Contract v0.3 records validation evidence and links a consolidated DC-01..DC-12 recommendation pack; no PO/Tech Lead approval is recorded.
- API integration remains a direction only; no target contract is available.

## 5. Next documentation work

1. Resolve remaining AC TBD dependencies (RBAC, rights policy, OCR, artifact retention and LMS contract); refine and execute tests only after approval and implementation.
2. Review the full BRD ↔ SRS ↔ Screen Specs ↔ Traceability chain for status, ID, rule and screen ownership consistency.
3. Obtain PO/Tech Lead review of DC-01..DC-11 recommendations; keep DC-12 blocked until target LMS evidence is supplied.
4. Close evidence-dependent questions for OCR, deployment/retention and measurable NFRs when representative inputs are available.
5. Complete the remaining BRD ↔ SRS ↔ Screen Specs ↔ Traceability review and refresh the worklog after each approved decision.

## 6. Approval and implementation boundary

- BRD: DRAFT / IN REVIEW — NOT PO APPROVED.
- SRS: DRAFT / IN REVIEW — NOT PO APPROVED.
- Documentation audit: IN PROGRESS.
- Implementation authorization: NOT GRANTED. No code, DB, API implementation, deployment, merge or release is authorized by these documentation updates.


## 7. AC Coverage Review — 2027-01-02

- Reviewed FR-01..FR-36 against Happy, Validation, Permission, Edge/Integrity, Rights and Retry/Recovery applicability.
- Expanded SRS acceptance criteria from AC-01..AC-36 to AC-01..AC-70.
- Added criteria for resource-scope authorization, parser/extraction edge cases, structure revision integrity, processing configuration/job references, provider metadata, review authorization, export format restrictions, internal draft labeling, XLSX confirmed sheet structure, artifact lifecycle guardrails, integration contract blocking and rights distribution gate.
- ACs remain [PROPOSED] unless explicitly tied to an already confirmed decision. AC-40 and AC-64 remain [TBD]; policy-dependent areas are called out rather than invented.
- No AC has been executed. This is documentation coverage only, not QA sign-off.


## 9. Data Contract coverage — 2027-01-02

- Data Contract v0.1 defines candidate canonical dataset and exercise fields, four core exercise payloads, extension handling, provenance, answer-key status, JSON, CSV package/fallback, XLSX and validation layers.
- Candidate JSON Schema and synthetic example are committed. JSON syntax is valid; no formal JSON Schema validator or runtime round-trip test has been run.
- SRS Web v0.11 contains 75 AC; traceability v0.6 links the added criteria to FR-17, FR-19, FR-26 and FR-27.
- The contract remains PROPOSED. DC-01..DC-12 are open; no PO/Tech Lead sign-off is recorded.


## 10. Data Contract Review — 2027-01-02

- Reviewed Data Contract v0.1, candidate JSON Schema v1.0.0 and the five-record synthetic example against PD-07..PD-10.
- Found a high-severity normalized CSV lossless-mapping gap: `fill_in_the_blank.text_template` and arbitrary extension payloads were not preserved. Data Contract v0.2 adds `exercise_content.csv.content_json`; `answer_key_status.csv` now includes `answer_data_json`.
- Added proposed semantic validation rules for ID uniqueness, page ranges, source/Unit references, blank placeholders and answer references/completeness. These checks are not fully enforced by the current JSON Schema.
- Example JSON parse and targeted semantic checks passed (5 exercises, 5 unique IDs, no checked reference/placeholder issues). `docs/DATA-CONTRACT-TEST-VECTORS.md` v0.1 now defines positive/negative schema and semantic cases plus future export round-trip cases. Formal JSON Schema validation, negative vectors and exporter round-trip tests were not run.
- SRS Web v0.14 retains 77 AC, aligns the SCR-30 data dictionary with PD-02 and screen specs, and maps AC-76/77 from the correct REQ rows; Traceability v0.6 maps 77/77 AC. Contract remains PROPOSED; PO/Tech Lead approval is pending.


## 11. Cross-document consistency check — 2027-01-02

- Compared BRD v0.2, PO Decision Pack v0.1, SRS Web v0.12/v0.13, Screen Specs v0.2, Data Contract v0.2 and Traceability.
- Found and corrected one remaining decision drift: the SRS data dictionary still marked `SCR-30.exercise_types` as TBD despite PD-02 and Screen Specs confirming the four core types plus extensibility. Recorded as AUD-020 FIXED.
- Found and corrected an AC traceability omission: AC-76 and AC-77 were present in the AC catalogue and Traceability but absent from the corresponding SRS REQ→AC rows. Recorded as AUD-021 FIXED.
- Confirmed the PO decision pack and BRD agree on PD-07..PD-10 direction: versioned tool-owned canonical schema, normalized CSV package with JSON fallback, four XLSX sheets, and one format per request.
- Confirmed screen specs list the four core types and show unsupported extension types without silent remapping. Extension registry and detailed schema/export behavior remain TBD.
- Requirements and design artifacts remain DRAFT/PROPOSED; no runtime tests or implementation were performed.


## 12. Structural inventory verification — 2027-01-02

- BRD REQ inventory: 17 unique requirements.
- SRS FR inventory: 36 unique functional requirements; Traceability contains all 36, with no missing FR IDs.
- SRS AC inventory: 77 unique IDs (AC-01..AC-77), with no duplicate or missing IDs.
- Screen inventory: 21 unique Screen Registry IDs and 21 matching screen-spec annex headings; no missing or unregistered screen IDs.
- SRS REQ→AC matrix now includes AC-76 under REQ-12 and AC-77 under REQ-09/10.
- These are static document inventory/ID checks, not test execution, schema validation or runtime evidence.


## 13. Data Contract validation and decision consolidation — 2027-01-02

- Repository baseline verified: `main` at `88301b2689847722bfccc9025e9a2168bd371492` before this pass.
- Formal structural validation executed with Python `jsonschema` 4.26.0 / Draft 2020-12. Schema self-check passed; the five-exercise synthetic example passed with date-time format assertion enabled.
- Positive vectors DV-P01..P04 and negative vectors DV-N01..N11 were executed. Schema-level and targeted semantic results are recorded in Test Vectors v0.2. Targeted semantic checks are not a complete or committed product validator.
- Export round-trip vectors DV-X01..X05 remain NOT RUN because exporter implementation does not exist.
- Data Contract v0.3 links a consolidated DC-01..DC-12 recommendation pack. All DC recommendations remain PROPOSED; DC-12 remains BLOCKED_EXTERNAL_INPUT. No PO/Tech Lead approval is recorded.
- BRD/SRS remain DRAFT / IN REVIEW. No product code, DB, API, exporter, deployment, merge or release was performed.
