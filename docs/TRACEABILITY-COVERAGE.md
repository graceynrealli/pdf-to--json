# PDF-to-Learning Tool — Requirements Traceability & Coverage

> **Version:** v0.5 · **Status:** DRAFT / IN REVIEW · **Date:** 02/01/2027  
> **Source:** BRD v0.2, SRS Web v0.13.  
> **Purpose:** Make BRD REQ → SRS FR → SBR → Screen → AC coverage auditable. This is documentation coverage, not test execution evidence.

## 1. Coverage summary

| Coverage dimension | Result | Interpretation |
|---|---:|---|
| BRD business requirements | 17/17 | Each REQ has a row in the SRS traceability matrix |
| SRS functional requirements | 36/36 | Every FR maps to at least one AC |
| Acceptance criteria | 77/77 | AC-01..AC-77 are present; data-contract and semantic-integrity criteria added |
| Registered screens | 21/21 | A-F specifications are linked from SRS and detailed in screen annex |
| PO approval | 0/1 | BRD/SRS remain DRAFT / IN REVIEW; no PO approval recorded |
| Runtime verification | 0 | No code/runtime implementation was part of this documentation audit |

**Important:** “FR has at least one AC” does not mean the FR has complete Happy, Validation, Permission and Edge/Retry coverage. ACs remain [PROPOSED] and have not been executed.

## 2. BRD REQ → SRS mapping

| BRD REQ | SRS Web Module | SRS FR | SRS Rule | Screen | AC | Status |
|---|---|---|---|---|---|---|
| REQ-01/02 | WEB-MOD-01 | FR-01..04 | SBR-01..04 | SCR-10..12 | AC-01..04, AC-24..25, AC-37..38 | [PROPOSED] |
| REQ-03 | WEB-MOD-02 | FR-05..07 | SBR-05..06 | SCR-20 | AC-05..06, AC-26, AC-39..41 | [PROPOSED] |
| REQ-04/05 | WEB-MOD-02/03 | FR-08..10 | SBR-07..08 | SCR-21/SCR-30 | AC-07..08, AC-42..45 | REQ-04 / PD-01 [CONFIRMED] Option C; REQ-05 [PROPOSED] |
| REQ-06 | WEB-MOD-03 | FR-11 | SBR-09 | SCR-30 | AC-08, AC-46..47 | [CONFIRMED] four core types + extensibility direction; detailed extension behavior TBD |
| REQ-07 | WEB-MOD-04 | FR-15/16/18 | SBR-13/15 | SCR-60/SCR-30/SCR-31 | AC-12, AC-27..28, AC-51..54 | [CONFIRMED] multi-provider + centrally managed config; provider catalogue/details TBD |
| REQ-08 | WEB-MOD-04 | FR-17 | SBR-14 | SCR-31 | AC-13..14, AC-53, AC-75 | [CONFIRMED] both processing modes; detailed provenance/pipeline TBD |
| REQ-09/10 | WEB-MOD-05 | FR-19..22 | SBR-16..19 | SCR-40..41 | AC-15..17, AC-29, AC-55..57, AC-71, AC-77 | [CONFIRMED] internal draft review + approval gate for distribution; detailed permissions TBD |
| REQ-11 | WEB-MOD-06 | FR-25 | SBR-22 | SCR-50..51 | AC-18, AC-59..60 | [CONFIRMED] JSON format; versioned canonical schema approach confirmed, fields TBD |
| REQ-12 | WEB-MOD-06 | FR-26 | SBR-23 | SCR-50..51 | AC-19, AC-72..73, AC-76 | [CONFIRMED] CSV format + normalized package/JSON-in-cell fallback; columns TBD |
| REQ-13 | WEB-MOD-06 | FR-27 | SBR-24 | SCR-50..51 | AC-20, AC-61, AC-74 | [CONFIRMED] XLSX format + multi-sheet linked layout; columns/formatting TBD |
| REQ-14 | WEB-MOD-06 | FR-24 | SBR-21 | SCR-50 | AC-18 | [CONFIRMED] one format per request in initial scope |
| REQ-15 | WEB-MOD-07 | FR-30..32 | SBR-27..29 | SCR-61/SCR-51 | AC-22, AC-32..33, AC-64..66 | [CONFIRMED] direction; target contract blocked on external input |
| REQ-16 | WEB-MOD-08 | FR-35..36 | SBR-32..33 | SCR-72/SCR-50 | AC-23/AC-36, AC-69..70 | [CONFIRMED] evidence capture + designated distribution approval; details TBD |
| REQ-17 | WEB-MOD-08 | FR-34 | SBR-31 | SCR-71 | AC-35, AC-68 | [PROPOSED] |

## 3. FR → SBR → Screen → AC coverage

| FR | SRS module | Function | SRS rule | Screen | AC | AC types currently represented |
|---|---|---|---|---|---|---|
| FR-01 | WEB-MOD-01 — Document Intake & Management | Upload PDF | SBR-01, SBR-02 | SCR-11 | AC-01, AC-02, AC-03 | Happy, Validation, Permission |
| FR-02 | WEB-MOD-01 — Document Intake & Management | Xem danh sách tài liệu | SBR-03 | SCR-10 | AC-04, AC-37 | Happy |
| FR-03 | WEB-MOD-01 — Document Intake & Management | Xem chi tiết tài liệu | SBR-03 | SCR-12 | AC-24, AC-38 | Happy |
| FR-04 | WEB-MOD-01 — Document Intake & Management | Xóa/archieve tài liệu | SBR-04 | SCR-12 | AC-25 | Validation/Edge |
| FR-05 | WEB-MOD-02 — PDF Extraction & Document Structuring | Trích xuất text/metadata | SBR-05 | SCR-20 | AC-05, AC-39 | Happy |
| FR-06 | WEB-MOD-02 — PDF Extraction & Document Structuring | OCR khi cần | SBR-05 | SCR-20 | AC-06, AC-40 | Edge |
| FR-07 | WEB-MOD-02 — PDF Extraction & Document Structuring | Preview nội dung trích xuất | SBR-06 | SCR-20 | AC-26, AC-41 | Happy |
| FR-08 | WEB-MOD-02 — PDF Extraction & Document Structuring | Tự động nhận diện Unit/Section candidates | SBR-07 | SCR-21 | AC-07, AC-42 | Happy; workflow direction [CONFIRMED] |
| FR-09 | WEB-MOD-02 — PDF Extraction & Document Structuring | Người dùng review/chỉnh sửa tên, thứ tự, phạm vi trang và lưu structure revision | SBR-07 | SCR-21 | AC-07, AC-43..44 | Happy; workflow direction [CONFIRMED] |
| FR-10 | WEB-MOD-03 — Processing Configuration & Job Orchestration | Chọn phạm vi xử lý | SBR-08 | SCR-30 | AC-08, AC-45 | Validation |
| FR-11 | WEB-MOD-03 — Processing Configuration & Job Orchestration | Cấu hình bài tập; core types + extensibility for other source-PDF types | SBR-09 | SCR-30 | AC-08, AC-46..47 | Validation; scope direction [CONFIRMED], extension details TBD |
| FR-12 | WEB-MOD-03 — Processing Configuration & Job Orchestration | Khởi chạy processing job | SBR-10 | SCR-30 | AC-09, AC-48 | Permission |
| FR-13 | WEB-MOD-03 — Processing Configuration & Job Orchestration | Theo dõi job | SBR-11 | SCR-31 | AC-10, AC-49 | Happy |
| FR-14 | WEB-MOD-03 — Processing Configuration & Job Orchestration | Retry/cancel job | SBR-12 | SCR-31 | AC-11, AC-50 | Edge |
| FR-15 | WEB-MOD-04 — AI Provider Management & Exercise Generation | Quản lý provider config | SBR-13 | SCR-60 | AC-12, AC-51 | Security |
| FR-16 | WEB-MOD-04 — AI Provider Management & Exercise Generation | Chọn provider/model cho job | SBR-13 | SCR-30 | AC-27, AC-52 | Validation |
| FR-17 | WEB-MOD-04 — AI Provider Management & Exercise Generation | Process exercise using generate_new or extract_restructure mode | SBR-14 | SCR-31 | AC-13, AC-14, AC-53, AC-75 | Happy, Edge; both modes confirmed, mode-specific coverage TBD |
| FR-18 | WEB-MOD-04 — AI Provider Management & Exercise Generation | Ghi nhận AI execution metadata | SBR-15 | SCR-31/SCR-71 | AC-28, AC-54 | Edge/Audit |
| FR-19 | WEB-MOD-05 — Validation, Exercise Review & Approval | Validate canonical schema and semantic integrity | SBR-16 | SCR-40 | AC-15, AC-55, AC-71, AC-77 | Validation / Integrity |
| FR-20 | WEB-MOD-05 — Validation, Exercise Review & Approval | Xem danh sách exercise | SBR-17 | SCR-40 | AC-29 | Permission |
| FR-21 | WEB-MOD-05 — Validation, Exercise Review & Approval | Xem/chỉnh sửa exercise | SBR-18 | SCR-41 | AC-16, AC-56 | Permission |
| FR-22 | WEB-MOD-05 — Validation, Exercise Review & Approval | Approve/reject/request changes | SBR-19 | SCR-41 | AC-17, AC-57 | Happy |
| FR-23 | WEB-MOD-06 — Multi-format Export | Chọn dataset/Unit cần export | SBR-20 | SCR-50 | AC-30, AC-58 | Validation |
| FR-24 | WEB-MOD-06 — Multi-format Export | Chọn định dạng export | SBR-21 | SCR-50 | AC-18, AC-59 | Happy |
| FR-25 | WEB-MOD-06 — Multi-format Export | Tạo JSON | SBR-22 | SCR-50 | AC-18, AC-60 | Happy |
| FR-26 | WEB-MOD-06 — Multi-format Export | Tạo CSV | SBR-23 | SCR-50 | AC-19, AC-72..73, AC-76 | Edge / Lossless mapping |
| FR-27 | WEB-MOD-06 — Multi-format Export | Tạo Excel XLSX | SBR-24 | SCR-50 | AC-20, AC-61, AC-74 | Happy |
| FR-28 | WEB-MOD-06 — Multi-format Export | Download export artifact | SBR-25 | SCR-51 | AC-21, AC-62 | Permission |
| FR-29 | WEB-MOD-06 — Multi-format Export | Xem lịch sử export | SBR-26 | SCR-51 | AC-31, AC-63 | Happy |
| FR-30 | WEB-MOD-07 — API Integration | Cấu hình hệ thống đích | SBR-27 | SCR-61 | AC-32, AC-64 | Security |
| FR-31 | WEB-MOD-07 — API Integration | Gửi dataset qua API | SBR-28 | SCR-51 | AC-22, AC-65 | Integration |
| FR-32 | WEB-MOD-07 — API Integration | Theo dõi delivery result | SBR-29 | SCR-51 | AC-33, AC-66 | Integration/Edge |
| FR-33 | WEB-MOD-08 — User, History & Rights Administration | Quản lý user/role | SBR-30 | SCR-70 | AC-34, AC-67 | Permission |
| FR-34 | WEB-MOD-08 — User, History & Rights Administration | Xem processing history | SBR-31 | SCR-71 | AC-35, AC-68 | Permission/Audit |
| FR-35 | WEB-MOD-08 — User, History & Rights Administration | Ghi nhận rights/usage basis | SBR-32 | SCR-72 | AC-36, AC-69 | Validation/Rights |
| FR-36 | WEB-MOD-08 — User, History & Rights Administration | Kiểm tra rights trước distribution | SBR-33 | SCR-50/SCR-61 | AC-23, AC-70 | Rights |

## 4. Remaining test-coverage gaps

The following are coverage categories to review, not proof of product defects:

- Resource-scope negative/permission ACs have now been added for FR-02, FR-03, FR-15, FR-21..23, FR-29, FR-33..34. Exact role/data-scope matrix remains TBD.
- Positive-flow ACs were added for FR-09..13, FR-16..17, FR-19, FR-21, FR-24..25 and FR-27. These remain proposed unless tied to confirmed decisions.
- FR-04, FR-06, FR-14, FR-22, FR-28, FR-30..32 and FR-35..36 retain policy/contract-dependent cases; do not treat guardrail ACs as a complete specification.
- Retry/recovery is still partial: SSE reconnect/polling fallback and eligible retry/cancel checks are represented, but retry count/backoff, stage resumability, cancellation races and idempotency remain TBD.
- CSV package/fallback cases are represented by AC-72..73 and AC-76; encoding, escaping, BOM, package/container and extension projection registry remain TBD.
- FR-33..34 need the approved server RBAC matrix; FR-35..36 need evidence taxonomy, approver assignment and distribution policy.
- FR-30..32 need the external LMS API contract, sandbox, credentials and error semantics.

## 4.1. FR × scenario coverage review (AC-01..AC-77)

The review added AC-37..AC-70 and AC-76..AC-77. These are draft acceptance criteria, not executed tests.

| Scenario / FR group | Review result | Evidence / remaining constraint |
|---|---|---|
| Happy path | Expanded for document, structure revision, config, job, provider, exercise, export and history flows | Exact limits, schema fields and state policies remain TBD where noted in SRS |
| Validation | Added for core exercise types, single-format export, rights metadata and integration config | LMS validation is blocked until target contract is supplied |
| Permission | Added resource-scope checks for documents, exercises, exports, history, provider config and user administration | Exact RBAC matrix remains TBD; ACs are proposals pending role approval |
| Edge / integrity | Added parser failure, empty preview, no structure candidates, job-to-structure revision integrity, missing provider metrics and accepted-vs-completed delivery distinction | Retryability, retention and recovery policies remain TBD |
| Rights / distribution | Added explicit draft/internal export labeling and external distribution gate | Evidence standard, approver assignment and policy taxonomy remain TBD |
| Retry / recovery | SSE reconnect/polling fallback and eligible retry/cancel behavior represented | Retry count/backoff, stage resumability, cancellation race and idempotency remain TBD |

### Applicability and blocked coverage

- Meaningful positive/negative ACs remain constrained for FR-04 (archive/delete policy), FR-06 (OCR activation/fallback), FR-14 (retry/cancel semantics), FR-22 (approval authority/separation of duties), FR-28 (artifact expiry/revocation), FR-30..32 (target API contract), FR-33..34 (server RBAC), and FR-35..36 (rights evidence/approval policy).
- ACs marked [TBD] do not settle missing product behavior. Proposed guardrail ACs do not replace PO approval.
- FR-01..36 each retain at least one AC reference. Coverage is traceability, not proof every scenario applies to every FR.

## 5. Orphan and ambiguity checks

- **BRD REQ without SRS mapping:** none detected in current 17-row traceability table.
- **SRS FR without AC:** none detected by ID mapping; 36/36 have at least one AC reference.
- **Screen without A-F annex entry:** none detected; 21/21 registered screens are covered.
- **SRS rule namespace:** detailed rules use SBR-xx; BR-xx remains reserved for BRD.
- **Module namespace:** SRS uses WEB-MOD-xx; BRD uses MOD-xx with an explicit crosswalk.
- **Unresolved behavior:** retained as [TBD]/[PROPOSED], not silently resolved.

## 6. Next verification

1. Resolve the outstanding policy and evidence dependencies listed in §4.1.
2. Review and approve CSV lossless payload columns, semantic validation rules and the remaining DC decisions.
3. Review proposed AC wording and test data with PO/Tech Lead.
4. After SRS approval and implementation authorization, derive executable test cases and runtime evidence.

**Approval:** This matrix is a draft analysis artifact. It does not approve BRD/SRS or authorize implementation.
