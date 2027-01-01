# PDF-to-Learning Tool — SRS Web Screen Specification Annex

> **Version:** v0.1 · **Status:** DRAFT / IN REVIEW · **Date:** 02/01/2027  
> **Parent SRS:** [SRS-WEB.md](./SRS-WEB.md)  
> **Template:** `digo_srs_template_web.md` v2.2 Standard  
> **Scope:** A–F screen specifications for 13 priority business screens. All UI and behavior below are [PROPOSED] unless explicitly marked [CONFIRMED]. Sample values are synthetic.

## Shared conventions

- Design Mode: [PROPOSED] EXPLORE; keep App Shell and global UI conventions from SRS §1.3.
- Responsive baseline: desktop-first; tablet behavior is proposed. Mobile browser support remains [TBD].
- UI permission checks are not a security boundary; backend authorization remains mandatory.
- Field types, validation limits and canonical data definitions belong in SRS §7.2, not duplicated here.
- MSG references point to the Message Catalog in SRS §8.2.

## SCR-10 — Document List

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authorized roles [TBD], proposed OWNER/EDITOR/REVIEWER.
- **Related FR:** FR-02..FR-04. **Navigation:** Documents → /documents → SCR-12 or SCR-11.
- **Primary Action:** Upload PDF. **Above the fold:** document status summary; search/filter; document table.

### B. Layout & Regions
- Header with title and Upload CTA; summary counters [PROPOSED]; filter/search row; document table; pagination.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR10-01 | Search input | Toolbar | Search document name | Input | Debounce TBD | MSG-28 on load error |
| CMP-SCR10-02 | Status filter | Toolbar | All statuses | Input | Lifecycle enum only | Empty filter result |
| CMP-SCR10-03 | Document table | Main | Name, pages, upload date, status | Display | Never expose storage path | MSG-28 |
| CMP-SCR10-04 | Upload CTA | Header | Upload PDF | Input | Permission-gated | MSG-03 |

### D. Realistic Sample Data
*Synthetic examples; includes different states and a zero-page edge case.*

| ID | Document | Pages | Uploaded | Status |
|---|---|---:|---|---|
| DOC-001 | English Grammar B1.pdf | 124 | 2026-12-20 | PROCESSED |
| DOC-002 | Reading Practice.pdf | 18 | 2026-12-21 | PROCESSING |
| DOC-003 | Scanned Workbook.pdf | 0 | 2026-12-22 | FAILED |

### E. UI States
- Default: authorized document list. Loading: skeleton rows. Empty: no documents + upload CTA if allowed.
- Error: MSG-28 with retry. Success: refreshed list. Read-only/no permission: hide upload/action controls.

### F. Interaction & Responsive Behavior
- Search/filter updates list; row opens SCR-12; Upload opens SCR-11.
- Desktop table; tablet hides secondary columns; mobile layout [TBD].

## SCR-11 — Upload PDF

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** upload role [TBD], proposed OWNER/EDITOR.
- **Related FR:** FR-01. **Navigation:** SCR-10 → /documents/upload → SCR-12.
- **Primary Action:** Upload PDF. **Above the fold:** file dropzone; supported limits [TBD]; source/rights information.

### B. Layout & Regions
- Header/breadcrumb; file dropzone; file validation summary; document metadata; source/rights declaration; upload progress; Cancel/Upload footer.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR11-01 | File picker/dropzone | Main | Select or drop PDF | Input | PDF only; size/pages TBD | MSG-01 |
| CMP-SCR11-02 | Document title | Metadata | Display title | Input | Default from filename; max TBD | Inline validation |
| CMP-SCR11-03 | Source reference | Metadata | Source / URL / note | Input | Required policy TBD | Rights guidance |
| CMP-SCR11-04 | Rights declaration | Metadata | Usage basis | Input | Checkbox is not legal evidence by itself | MSG-29 |
| CMP-SCR11-05 | Upload progress | Main | Uploading | System-generated | Show progress only if measurable | Upload error |

### D. Realistic Sample Data

| Filename | Display title | Size | Source |
|---|---|---:|---|
| grammar-b1.pdf | English Grammar B1 | 8.4 MB | Publisher learning pack |
| reading.pdf | Reading Practice | 1.2 MB | — |
| scanned-workbook-2026-final-revised.pdf | Scanned Workbook 2026 | Limit TBD | Internal archive |

### E. UI States
- Default: empty dropzone. Loading: validating/uploading. Empty: no file selected.
- Error: unsupported/corrupt/oversized file. Success: document ID + SCR-12 link.
- Read-only/no permission: deny route or hide upload action.

### F. Interaction & Responsive Behavior
- Support file picker and drag/drop; client validation is advisory, server validates file signature.
- Upload does not automatically start processing. Desktop/tablet responsive; mobile [TBD].

## SCR-12 — Document Detail

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authorized roles [TBD]. **Related FR:** FR-03, FR-04.
- **Navigation:** SCR-10 → /documents/:id → SCR-20/SCR-30.
- **Primary Action:** Continue to extraction or processing when eligible.
- **Above the fold:** document name/status; file metadata; next eligible action.

### B. Layout & Regions
- Header with title/status/actions; metadata panel; rights/source summary; latest extraction/job; linked datasets and exports.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR12-01 | Document summary | Header | Name/status/upload date | Display | Status from server | MSG-03 |
| CMP-SCR12-02 | Metadata panel | Main | Filename/size/pages/source | Display | No internal storage path | Missing metadata |
| CMP-SCR12-03 | Latest job panel | Main | Current stage/status | Display | No fake progress % | MSG-11 |
| CMP-SCR12-04 | Continue action | Header | View extraction / Configure | Input | State-gated | MSG-02 |

### D. Realistic Sample Data

| ID | Filename | Pages | Extraction | Latest job |
|---|---|---:|---|---|
| DOC-001 | English Grammar B1.pdf | 124 | EXTRACTED | NEEDS_REVIEW |
| DOC-002 | Reading Practice.pdf | 18 | EXTRACTING | PROCESSING |
| DOC-003 | Scanned Workbook.pdf | — | FAILED | — |

### E. UI States
- Default: metadata and linked records. Loading: skeleton panels. Empty: no extraction/job yet.
- Error: missing resource or permission. Success: latest status refreshed. Read-only: safe metadata only.

### F. Interaction & Responsive Behavior
- Links to SCR-20/SCR-30/SCR-31 depend on state. Archive/delete requires confirmation and dependency checks.
- Tablet stacks panels; mobile [TBD].

## SCR-20 — Extraction Preview

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** proposed EDITOR/REVIEWER. **Related FR:** FR-05..FR-07.
- **Navigation:** SCR-12 → /documents/:id/extraction → SCR-21.
- **Primary Action:** Continue to structure review.
- **Above the fold:** extraction state; selected page text; OCR/confidence warnings.

### B. Layout & Regions
- Header/document context; page navigator; extracted text preview; page metadata/confidence/error panel.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR20-01 | Page navigator | Left | Page 1..N | Input | Page range from source | Empty extraction |
| CMP-SCR20-02 | Text preview | Main | Extracted content | Display | Preserve line breaks where available | MSG-05 |
| CMP-SCR20-03 | Quality warning | Main | Review low-confidence content | System-generated | Only if engine supplies signal | MSG-06 |
| CMP-SCR20-04 | OCR status | Header | OCR state | Display | Persisted job state | MSG-05 |

### D. Realistic Sample Data

| Page | Extracted text | Quality |
|---:|---|---|
| 1 | Unit 1 — Present Simple: Choose the correct form... | HIGH [sample] |
| 2 | She ____ to school every day. | MEDIUM [sample] |
| 3 | [No readable text extracted] | LOW [sample] |

### E. UI States
- Default: first page with extracted text. Loading: extraction/OCR progress. Empty: no text or OCR pending.
- Error: extraction failure by stage. Success: preview plus warnings. Read-only: preview only.

### F. Interaction & Responsive Behavior
- Page selection updates preview; PDF rendering/zoom behavior [TBD].
- Desktop multi-pane; tablet collapses navigator; mobile [TBD].

## SCR-21 — Unit / Section Editor

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** proposed EDITOR. **Related FR:** FR-08, FR-09.
- **Navigation:** SCR-20 → /documents/:id/structure → SCR-30.
- **Primary Action:** Save structure. **Above the fold:** hierarchy tree; page range; unsaved-change warning.

### B. Layout & Regions
- Header with document/revision/save; left structure tree; selected-node properties; source-page preview; footer actions.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR21-01 | Structure tree | Left | Unit / Section | Display/Input | Prevent hierarchy cycles | MSG-07 |
| CMP-SCR21-02 | Node title | Properties | Unit/Section title | Input | Required; max TBD | Inline validation |
| CMP-SCR21-03 | Page range | Properties | Start/end page | Input | Start ≤ end; within PDF pages | Range error |
| CMP-SCR21-04 | Add/remove node | Toolbar | Add / Remove | Input | Confirm destructive action | Dependency warning |
| CMP-SCR21-05 | Save structure | Header | Save | Input | Disabled without changes | MSG-07 |

### D. Realistic Sample Data

| Node | Type | Title | Start | End |
|---|---|---|---:|---:|
| UNIT-01 | Unit | Unit 1 — Foundations | 1 | 18 |
| SEC-01 | Section | Grammar | 3 | 10 |
| SEC-02 | Section | Vocabulary | 11 | 18 |

### E. UI States
- Default: current structure revision. Loading: skeleton tree. Empty: no candidates + manual-add CTA.
- Error: invalid page range/save conflict. Success: saved revision. Read-only: tree only.

### F. Interaction & Responsive Behavior
- Reorder via drag/drop [PROPOSED], with keyboard alternative if implemented.
- Warn before leaving with unsaved changes. Tablet stacks properties; mobile [TBD].

## SCR-30 — Processing Configuration

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page/multi-step [PROPOSED]. **Access:** proposed EDITOR.
- **Related FR:** FR-10..FR-12, FR-16. **Navigation:** Document/Structure → /documents/:id/process → SCR-31.
- **Primary Action:** Start processing. **Above the fold:** document/scope; exercise config; provider/model.

### B. Layout & Regions
- Header with document readiness; scope selector; language/type/count/difficulty; provider/model; configuration summary; footer Save/Start.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR30-01 | Scope selector | Main | Whole document / Unit / Section | Input | Selected nodes belong to document | MSG-08 |
| CMP-SCR30-02 | Language selector | Main | Output language | Input | Supported values TBD | MSG-09 |
| CMP-SCR30-03 | Exercise type selector | Main | Exercise types | Input | MVP enum TBD | Unsupported type |
| CMP-SCR30-04 | Count/difficulty | Main | Count / Difficulty | Input | Range and scale TBD | Inline validation |
| CMP-SCR30-05 | Provider/model | Main | AI provider / model | Input | Active provider only | Provider unavailable |
| CMP-SCR30-06 | Start processing | Footer | Start | Input | Disabled when invalid | MSG-09/10 |

### D. Realistic Sample Data

| Field | Example | Status |
|---|---|---|
| Document | English Grammar B1.pdf | Sample |
| Scope | Unit 1 — Foundations | Sample |
| Language | English | Supported list TBD |
| Exercise types | multiple_choice, fill_in_the_blank | PROPOSED |
| Count | 20 | Range TBD |
| Difficulty | Intermediate | Scale TBD |
| Provider/model | Provider A / Model X | Placeholder |

### E. UI States
- Default: document context prefilled. Loading: providers/config validation. Empty: no eligible document/scope.
- Error: invalid config/provider/permission. Success: job created, route to SCR-31. Read-only: Start hidden/disabled.

### F. Interaction & Responsive Behavior
- Dependent fields update by scope/type. Summary before start [PROPOSED].
- Desktop two columns; tablet one column; mobile [TBD].

## SCR-31 — Processing Job Detail

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authorized roles [TBD]. **Related FR:** FR-13, FR-14, FR-17, FR-18.
- **Navigation:** Start processing → /jobs/:id → SCR-40 when review-ready.
- **Primary Action:** View result; Retry/Cancel only when eligible.
- **Above the fold:** job status/stage; document/scope; current error or next action.

### B. Layout & Regions
- Header with Job ID/status/actions; stage timeline; config summary; provider execution metadata; error/log summary; dataset link.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR31-01 | Job status | Header | Current status | Display | Persisted state | MSG-11 |
| CMP-SCR31-02 | Stage timeline | Main | Extraction → AI → Validation | Display | Real stages only | MSG-11 |
| CMP-SCR31-03 | Error panel | Main | Stage/code/summary | Display | Redact secrets/raw payload | MSG-12 |
| CMP-SCR31-04 | Retry/Cancel | Header/Footer | Retry / Cancel | Input | State-transition gated | MSG-12 |
| CMP-SCR31-05 | Result link | Main | View exercises | Input | Only when available | SCR-40 |

### D. Realistic Sample Data

| Job | Document | Stage | Status | Error |
|---|---|---|---|---|
| JOB-001 | English Grammar B1.pdf | Validation | NEEDS_REVIEW | — |
| JOB-002 | Reading Practice.pdf | OCR | PROCESSING | — |
| JOB-003 | Scanned Workbook.pdf | Extraction | FAILED | PDF_PARSE_ERROR |

### E. UI States
- Default: persisted status/timeline. Loading: initial skeleton. Empty: unknown Job ID.
- Error: detail-fetch failure distinct from job failure. Success: review link. Read-only: hide Retry/Cancel.

### F. Interaction & Responsive Behavior
- Polling/SSE/WebSocket [TBD]; do not fabricate progress percentage.
- Retry/Cancel require confirmation and server validation. Timeline stacks on narrow screens.

## SCR-40 — Exercise List

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authorized roles [TBD]. **Related FR:** FR-19, FR-20.
- **Navigation:** Job Detail → /exercises → SCR-41 / SCR-50.
- **Primary Action:** Open exercise for review.
- **Above the fold:** dataset context; validation/review summary; exercise list and filters.

### B. Layout & Regions
- Header/dataset summary; filter toolbar; exercise table; validation warning panel; pagination.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR40-01 | Exercise filters | Toolbar | Unit/type/status/difficulty | Input | Dataset values only | Empty result |
| CMP-SCR40-02 | Exercise table | Main | ID/question/type/status | Display | Truncate long question | MSG-16 |
| CMP-SCR40-03 | Validation summary | Header | Errors/warnings/valid count | Display | Separate structural vs content warnings | MSG-16 |
| CMP-SCR40-04 | Review action | Row | Open review | Input | Permission/revision gated | MSG-03 |

### D. Realistic Sample Data

| Exercise | Type | Unit | Status | Validation |
|---|---|---|---|---|
| EX-001 | multiple_choice | Unit 1 | NEEDS_REVIEW | Valid |
| EX-002 | fill_in_the_blank | Unit 1 | VALIDATION_FAILED | Missing answer |
| EX-003 | matching | Unit 2 | REVISION_REQUESTED | Source reference missing |

### E. UI States
- Default: selected dataset list. Loading: table skeleton. Empty: no generated exercises/no filter match.
- Error: dataset unavailable/permission. Success: refreshed validation summary. Read-only: hide edit/review actions.

### F. Interaction & Responsive Behavior
- Filters update list; row opens SCR-41. Bulk actions [TBD] must not bypass approval policy.
- Desktop table; tablet condensed; mobile cards [TBD].

## SCR-41 — Exercise Editor / Review

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** edit/review permissions TBD. **Related FR:** FR-21, FR-22.
- **Navigation:** SCR-40 → /exercises/:id → previous/next.
- **Primary Action:** Save revision or record review decision.
- **Above the fold:** question; options/answer; validation/source warnings.

### B. Layout & Regions
- Header with exercise/revision/status; question editor; type-specific options/answer editor; explanation; source reference; validation panel; footer review controls.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR41-01 | Question editor | Main | Question text | Input | Required; max TBD | MSG-16 |
| CMP-SCR41-02 | Options/answer editor | Main | Options / correct answer | Input | Type-specific validation | MSG-16 |
| CMP-SCR41-03 | Explanation editor | Main | Explanation | Input | Required policy TBD | Inline validation |
| CMP-SCR41-04 | Source reference | Main | Page / Unit / Section | Display/Input | Preserve provenance | Missing-source warning |
| CMP-SCR41-05 | Review controls | Footer | Approve / Reject / Request changes | Input | Role/state policy TBD | MSG-18 |

### D. Realistic Sample Data

| Field | Sample |
|---|---|
| Exercise ID | EX-001 |
| Type | multiple_choice |
| Question | Which sentence uses the present simple correctly? |
| Options | A. She go to school. / B. She goes to school. |
| Correct answer | B |
| Explanation | Third-person singular subjects take the -s form in present simple. |
| Source | DOC-001, page 12, Unit 1 |

### E. UI States
- Default: fields editable by permission. Loading: revision fetch/save. Empty: exercise unavailable.
- Error: validation/save conflict; preserve recoverable input. Success: revision/review confirmation. Read-only: no edit/decision actions.

### F. Interaction & Responsive Behavior
- Warn on unsaved changes; save creates revision/audit record [PROPOSED].
- Approval targets a specific revision. Desktop side validation panel; tablet stacked; mobile editing [TBD].

## SCR-50 — Export Center

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** export roles TBD. **Related FR:** FR-23..FR-27, FR-36.
- **Navigation:** Dataset/Exercise List → /exports → SCR-51.
- **Primary Action:** Create export.
- **Above the fold:** dataset/scope; single format selector; validation/approval/rights eligibility.

### B. Layout & Regions
- Header/export history link; dataset selector; scope selector; format selector; eligibility summary; Create Export footer.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR50-01 | Dataset selector | Main | Select dataset | Input | Required | MSG-19 |
| CMP-SCR50-02 | Scope selector | Main | All / Unit / selected exercises | Input | Scope belongs to dataset | MSG-19 |
| CMP-SCR50-03 | Format selector | Main | JSON / CSV / Excel (.xlsx) | Input | One format per request (confirmed interpretation) | MSG-20 |
| CMP-SCR50-04 | Eligibility panel | Main | Validation/approval/rights | Display | Do not infer policy outcome | MSG-30 |
| CMP-SCR50-05 | Create export | Footer | Create file | Input | Disabled if request invalid | Export error |

### D. Realistic Sample Data

| Dataset | Scope | Format | Eligibility |
|---|---|---|---|
| DATASET-001 | Unit 1 | JSON | Ready [sample] |
| DATASET-001 | All exercises | CSV | Mapping review needed |
| DATASET-002 | Unit 3 | XLSX | Rights status TBD |

### E. UI States
- Default: no dataset selected. Loading: dataset/eligibility fetch. Empty: no dataset available.
- Error: unsupported mapping/request failure. Success: export created and SCR-51 opened. Read-only: no create action.

### F. Interaction & Responsive Behavior
- Format selector is single-select. Multi-format-in-one-request remains TBD.
- Eligibility details link to validation/rights records. Desktop two columns; tablet stacked; mobile [TBD].

## SCR-51 — Export Detail

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authorized roles TBD. **Related FR:** FR-28, FR-29, FR-31, FR-32.
- **Navigation:** SCR-50 → /exports/:id.
- **Primary Action:** Download artifact or inspect API delivery result.
- **Above the fold:** export/delivery state; format/dataset; download or response summary.

### B. Layout & Regions
- Header with Export ID/status/format; artifact metadata; generation summary; download; API response summary when relevant.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR51-01 | Status summary | Header | Requested/Generating/Ready/Failed | Display | Persisted state only | MSG-25/26 |
| CMP-SCR51-02 | Artifact metadata | Main | Filename/size/created/expiry | Display | Expiry policy TBD | Missing artifact |
| CMP-SCR51-03 | Download action | Main | Download | Input | Check permission and expiry | MSG-24 |
| CMP-SCR51-04 | Delivery response | Main | Target status/reference | Display | Redact secrets/sensitive fields | MSG-27 |

### D. Realistic Sample Data

| Export | Format | Filename | Status | Created |
|---|---|---|---|---|
| EXP-001 | JSON | dataset-001.json | READY | 2026-12-22 |
| EXP-002 | CSV | dataset-001.csv | FAILED | 2026-12-22 |
| EXP-003 | XLSX | dataset-002.xlsx | EXPIRED | 2026-12-01 |

### E. UI States
- Default: export metadata/actions. Loading: status refresh. Empty: export not found.
- Error: generation/download failure. Success: artifact ready. Read-only: metadata only, no download.

### F. Interaction & Responsive Behavior
- Download via authorized endpoint or expiring URL [TBD].
- API delivery status is separate from file generation status. Responsive single column.

## SCR-60 — AI Provider Settings

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** proposed OWNER/INTEGRATION_ADMIN. **Related FR:** FR-15, FR-16, FR-18.
- **Navigation:** Settings → AI Providers → provider detail.
- **Primary Action:** Save/validate provider configuration.
- **Above the fold:** configured providers; status; safe credential controls.

### B. Layout & Regions
- Header/Add Provider; provider list; selected provider config; model availability/health result; Save/Validate/Enable actions.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR60-01 | Provider selector | Sidebar | Provider | Input | Supported providers only | MSG-13 |
| CMP-SCR60-02 | API key input | Config | API key | Input | Write-only; never return plaintext | MSG-13 |
| CMP-SCR60-03 | Model selector | Config | Model | Input | Provider-supported models | Unavailable model |
| CMP-SCR60-04 | Validate connection | Actions | Test connection | Input | Timeout/rate policy TBD | MSG-13 |
| CMP-SCR60-05 | Provider status | Header | Active/Disabled/Error | Display | Server status; redact details | Error summary |

### D. Realistic Sample Data

| Provider | Model | Status | Credential |
|---|---|---|---|
| Provider A | Model X | ACTIVE [sample] | •••••••• |
| Provider B | Model Y | ERROR [sample] | Not displayed |
| Provider C | — | DISABLED [sample] | Not configured |

### E. UI States
- Default: provider list/config. Loading: connection validation. Empty: no provider configured.
- Error: redacted validation failure. Success: saved and masked. Read-only: no secret readback.

### F. Interaction & Responsive Behavior
- Secret field write-only; blank means keep existing only if policy defines it [TBD].
- Model options depend on provider. Desktop split; tablet stacked; mobile [TBD].

## SCR-61 — Learning Platform Integration

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** proposed OWNER/INTEGRATION_ADMIN. **Related FR:** FR-30..FR-32.
- **Navigation:** Settings → Integrations → target detail.
- **Primary Action:** Save/validate target configuration.
- **Above the fold:** target identity; connection state; contract/auth readiness.

### B. Layout & Regions
- Header/Add Target; target list; endpoint/auth config; connection test; mapping/version info.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR61-01 | Target name | Config | Target name | Input | Required policy TBD | Inline validation |
| CMP-SCR61-02 | Endpoint URL | Config | API base URL | Input | Scheme/host validation; contract TBD | MSG-13 |
| CMP-SCR61-03 | Auth config | Config | Authentication method | Input | Methods TBD; secrets write-only | MSG-13 |
| CMP-SCR61-04 | Connection test | Actions | Test connection | Input | Only after required config | Connection error |
| CMP-SCR61-05 | Contract version | Main | API/schema version | Display/Input | No assumed endpoint/payload | Contract missing |

### D. Realistic Sample Data

| Target | Base URL | Auth | Status |
|---|---|---|---|
| LMS Dev | https://lms-dev.example.test/api | OAuth2 [placeholder] | NOT_CONFIGURED |
| LMS QA | https://lms-qa.example.test/api | API key [placeholder] | ERROR |
| Production LMS | — | — | TBD |

### E. UI States
- Default: target list/setup. Loading: connection test. Empty: no target configured.
- Error: invalid endpoint/auth/connection. Success: saved config + test timestamp. Read-only: safe metadata only.

### F. Interaction & Responsive Behavior
- Never show saved credentials in plaintext.
- Connection test must not send learner/content data; health-check contract [TBD].
- Desktop form; tablet stacked; mobile [TBD].

## SCR-72 — Rights & Usage Records

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** proposed OWNER/EDITOR/REVIEWER; final authority TBD.
- **Related FR:** FR-35, FR-36. **Navigation:** Document Detail → Rights → export eligibility.
- **Primary Action:** Record/update rights metadata.
- **Above the fold:** source document; rights state; permitted use/scope and missing evidence.

### B. Layout & Regions
- Header/document rights state; source/owner; permission basis; permitted purpose/audience/territory/time; evidence references; review history.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR72-01 | Source owner | Main | Owner/source | Input | Required policy TBD | Missing source |
| CMP-SCR72-02 | Permission basis | Main | License/permission basis | Input | Vocabulary TBD | MSG-29 |
| CMP-SCR72-03 | Permitted use | Main | Internal/derivative/distribution | Input | Values TBD; no legal inference | MSG-30 |
| CMP-SCR72-04 | Evidence reference | Main | Link/file reference/note | Input | Evidence standard TBD | Missing evidence |
| CMP-SCR72-05 | Rights decision | Header | Pending/Restricted/Cleared | Display/Input | Authorized reviewer only; policy TBD | MSG-30 |

### D. Realistic Sample Data

| Document | Source | Basis | Permitted use | Status |
|---|---|---|---|---|
| DOC-001 | Internal authoring team | Written permission [sample] | Internal review | PENDING_REVIEW |
| DOC-002 | Public-domain repository [sample] | License evidence required | Distribution subject to verification | TBD |
| DOC-003 | Commercial workbook | Purchase receipt only | Unknown | RESTRICTED [sample] |

### E. UI States
- Default: rights record for selected document. Loading: metadata/evidence loading. Empty: no rights record.
- Error: evidence/save failure. Success: revision and audit event recorded. Read-only: no edit/decision actions.

### F. Interaction & Responsive Behavior
- Rights record is document-scoped; distribution gate applies only after policy approval.
- Do not infer distribution rights from ownership/purchase alone.
- Evidence storage/retention and approval authority [TBD]. Responsive single-column form.

## Screen Coverage Remaining

The following screens are present in the Screen Registry but do not yet have complete A–F specifications in this annex: SCR-01, SCR-02, SCR-03, SCR-40? [covered], SCR-70, SCR-71, SCR-80 and SCR-81. SCR-40 is specified above; SCR-70/71/80/81 and authentication screens remain open. This annex is therefore partial, not UI-ready.
