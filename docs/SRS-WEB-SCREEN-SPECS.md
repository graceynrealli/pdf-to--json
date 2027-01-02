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
- Header with document readiness; scope selector; language/type/count/difficulty; explicit processing mode (generate new / extract and restructure); provider/model; configuration summary; footer Save/Start.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR30-01 | Scope selector | Main | Whole document / Unit / Section | Input | Selected nodes belong to document | MSG-08 |
| CMP-SCR30-02 | Language selector | Main | Output language | Input | Supported values TBD | MSG-09 |
| CMP-SCR30-03 | Exercise type selector | Main | Exercise types | Input | Core MVP: multiple_choice, fill_in_the_blank, matching, word_formation; allow future source-PDF types through an extensible mechanism (extension contract TBD) | Unsupported/unmapped type must be surfaced; never silently remap |
| CMP-SCR30-04 | Count/difficulty | Main | Count / Difficulty | Input | Range and scale TBD | Inline validation |
| CMP-SCR30-05 | Provider/model | Main | AI provider / model | Input | Only centrally enabled provider/model configs are selectable | Provider unavailable |
| CMP-SCR30-07 | Processing mode | Main | Generate new / Extract and restructure | Input | Exactly one mode per processing job; provenance recorded by job/output (field contract TBD) | Mode required |
| CMP-SCR30-06 | Start processing | Footer | Start | Input | Disabled when invalid | MSG-09/10 |

### D. Realistic Sample Data

| Field | Example | Status |
|---|---|---|
| Document | English Grammar B1.pdf | Sample |
| Scope | Unit 1 — Foundations | Sample |
| Language | English | Supported list TBD |
| Exercise types | multiple_choice, fill_in_the_blank, matching, word_formation | CONFIRMED core MVP; additional source-PDF types supported through future extensibility (details TBD) |
| Count | 20 | Range TBD |
| Difficulty | Intermediate | Scale TBD |
| Provider/model | Provider A / Model X | Placeholder |
| Processing mode | generate_new | CONFIRMED mode; sample selection |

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
| CMP-SCR50-04 | Eligibility panel | Main | Validation/approval/rights | Display | Draft export: internal-only label; API/public distribution blocked until approval and rights policy pass | MSG-30 |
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
- Format selector is single-select: one format per export request in initial scope [CONFIRMED — PD-10].
- Draft exports are for internal review only and must be clearly labeled. API/public distribution requires approval and rights eligibility [CONFIRMED — PD-04/PD-12].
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
- **Type:** Full Page. **Access:** provider configuration is centrally administered by authorized admin roles [CONFIRMED — PD-06]; exact role mapping TBD. **Related FR:** FR-15, FR-16, FR-18.
- **Navigation:** Settings → AI Providers → provider detail.
- **Primary Action:** Save/validate provider configuration.
- **Above the fold:** configured providers; status; safe credential controls.

### B. Layout & Regions
- Header/Add Provider; centrally managed provider list; selected provider config; model availability/health result; Save/Validate/Enable actions. Processing users can select only enabled configurations.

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
- **Type:** Full Page. **Access:** uploader/editor records source, permission basis and evidence; designated owner/reviewer approves distribution [CONFIRMED — PD-12]. Exact role assignment TBD.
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
- Rights record is document-scoped. Uploader records source, permission basis and evidence; designated owner/reviewer approves distribution [CONFIRMED — PD-12].
- Draft exports are internal-only; API/public distribution requires approval and rights eligibility [CONFIRMED — PD-04].
- Do not infer distribution rights from ownership/purchase alone. Evidence standard, storage/retention and exact approver assignment [TBD]. Responsive single-column form.

## SCR-01 — Login [Server deployment only; conditional]

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page/Auth frame. **Design Mode:** EXPLORE [PROPOSED].
- **Access:** Server deployment sign-in route. Local single-user deployment does not require this screen [CONFIRMED — PD-05]. SSO/password method remains TBD.
- **Navigation:** /login → workspace landing route [TBD]. **Primary Action:** Sign in.
- **Above the fold:** sign-in method; credential/identity fields; authentication error.

### B. Layout & Regions
- Auth frame with product identity; sign-in form; support/forgot-password link; legal/help links [TBD].

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR01-01 | Identity field | Form | Email/username [TBD] | Input | Depends on auth provider | Invalid identity |
| CMP-SCR01-02 | Secret field | Form | Password [TBD] | Input | Never persist/display secret | Invalid credentials |
| CMP-SCR01-03 | Sign-in action | Form | Sign in | Input | Disabled while submitting | Auth error |
| CMP-SCR01-04 | SSO action | Form | Continue with SSO [TBD] | Input | Only if SSO selected | Provider error |

### D. Realistic Sample Data
*No real credentials. Synthetic placeholder only.*

| Identity | Secret | Result |
|---|---|---|
| user@example.test | [not displayed] | Valid user [sample] |
| unknown@example.test | [not displayed] | Authentication rejected |
| — | — | Required-field validation |

### E. UI States
- Default: sign-in form in server deployment; not used in local single-user mode. Loading: submitting state. Empty: no identity entered.
- Error: generic authentication failure without account enumeration. Success: redirect to allowed landing route.
- Read-only/no permission: N/A for public sign-in; account lock state [TBD].

### F. Interaction & Responsive Behavior
- Password visibility toggle and password reset link [TBD].
- Keyboard accessible; auth frame adapts to narrow viewports. Exact auth/session behavior TBD.

## SCR-02 — Forgot Password [TBD pending authentication decision]

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page/Auth frame. **Design Mode:** EXPLORE [PROPOSED].
- **Access:** Public only if password-based authentication is selected. **Related:** Q-19.
- **Navigation:** SCR-01 → /forgot-password → reset flow [TBD].
- **Primary Action:** Request reset. **Above the fold:** account identity field; privacy-safe response; return-to-login link.

### B. Layout & Regions
- Auth frame; short instructions; identity input; submit; return link. Reset token screen/route [TBD].

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR02-01 | Email/identity field | Form | Account email [TBD] | Input | Format validation | Invalid format |
| CMP-SCR02-02 | Request reset | Form | Send reset instructions | Input | Rate-limit policy TBD | Generic response |
| CMP-SCR02-03 | Return link | Footer | Back to login | Input | Route to SCR-01 | N/A |

### D. Realistic Sample Data

| Identity | UI response |
|---|---|
| user@example.test | If account exists, instructions will be sent |
| invalid-email | Enter a valid email |
| — | Required field |

### E. UI States
- Default: identity form. Loading: request pending. Empty: no identity.
- Error: generic service/rate-limit message. Success: generic response that does not reveal account existence.
- Read-only/no permission: N/A; password-reset availability TBD.

### F. Interaction & Responsive Behavior
- Do not reveal whether an account exists. Reset token expiry, delivery channel and MFA [TBD].
- Responsive auth frame; keyboard accessible.

## SCR-03 — Dashboard

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authenticated/authorized roles [TBD].
- **Related:** FR-02, FR-13, FR-20, FR-29, FR-34. **Navigation:** workspace landing → /dashboard.
- **Primary Action:** Continue recent work or upload PDF.
- **Above the fold:** recent documents; active/failed jobs; review-needed datasets.

### B. Layout & Regions
- Header; summary cards [PROPOSED]; recent documents; active jobs; review queue; recent exports. Metric definitions [TBD].

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR03-01 | Summary cards | Top | Documents/jobs/review/export counts | Display | Define count semantics before implementation | Loading/error |
| CMP-SCR03-02 | Recent documents | Main | Latest documents | Display | Permission-scoped | Empty list |
| CMP-SCR03-03 | Active jobs | Main | Running/failed jobs | Display | Persisted status only | MSG-11 |
| CMP-SCR03-04 | Review queue | Main | Needs review | Display | Only authorized dataset records | Empty queue |

### D. Realistic Sample Data

| Metric | Example | Note |
|---|---:|---|
| Documents | 12 | Synthetic |
| Jobs processing | 2 | Synthetic |
| Needs review | 5 | Synthetic |
| Failed jobs | 1 | Synthetic |

### E. UI States
- Default: role-scoped dashboard. Loading: card/list skeleton. Empty: first-run onboarding CTA.
- Error: section-level error with retry. Success: refreshed data. Read-only: metrics and links only.

### F. Interaction & Responsive Behavior
- Cards navigate to filtered lists; no destructive action from dashboard.
- Desktop grid; tablet 2-column; mobile stacking [TBD].

## SCR-70 — Users & Roles

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** OWNER only [PROPOSED]; depends on Q-10/Q-19.
- **Related:** FR-33. **Navigation:** Settings → /settings/users.
- **Primary Action:** Invite/create user or change role [TBD].
- **Above the fold:** user list; role/status; pending invitations.

### B. Layout & Regions
- Header/invite CTA; search/filter; user table; selected user detail/drawer; role assignment controls.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR70-01 | User search | Toolbar | Name/email | Input | Permission-scoped | Empty results |
| CMP-SCR70-02 | User table | Main | User, role, status, last active | Display | No sensitive auth metadata | Load error |
| CMP-SCR70-03 | Role selector | Detail | Assign role | Input | Only approved roles | Invalid role |
| CMP-SCR70-04 | Invite/deactivate | Actions | Invite / Disable | Input | Confirm and audit | Permission error |

### D. Realistic Sample Data

| User | Role | Status | Last active |
|---|---|---|---|
| editor@example.test | EDITOR [proposed] | ACTIVE | 2026-12-22 |
| reviewer@example.test | REVIEWER [proposed] | INVITED | — |
| owner@example.test | OWNER [proposed] | ACTIVE | 2026-12-21 |

### E. UI States
- Default: user list. Loading: skeleton table. Empty: no users besides owner.
- Error: authorization/server error. Success: user/role update confirmed. Read-only/no permission: route denied.

### F. Interaction & Responsive Behavior
- Role changes require confirmation and audit record [PROPOSED].
- Prevent removing the last owner [PROPOSED, needs PO approval].
- Desktop table; tablet condensed; mobile [TBD].

## SCR-71 — Processing History

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authorized roles [TBD].
- **Related:** FR-18, FR-29, FR-32, FR-34. **Navigation:** Administration → /history.
- **Primary Action:** Find a past job/export/delivery.
- **Above the fold:** date/status filters; resource type; searchable event/job history.

### B. Layout & Regions
- Header; filter toolbar; event/job table; detail panel with timeline and safe error summary.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR71-01 | Date range | Toolbar | From/to | Input | Timezone display TBD | Invalid range |
| CMP-SCR71-02 | Event filters | Toolbar | Job/export/delivery/admin | Input | Event taxonomy TBD | Empty result |
| CMP-SCR71-03 | History table | Main | Time, actor, action, resource, outcome | Display | Actor/resource scope enforced | MSG-28 |
| CMP-SCR71-04 | Event detail | Drawer | Stage/error/metadata | Display | Redact secrets and sensitive payloads | Missing event |

### D. Realistic Sample Data

| Time | Actor | Action | Resource | Outcome |
|---|---|---|---|---|
| 2026-12-22 10:00 | editor@example.test | START_JOB | JOB-001 | SUCCESS |
| 2026-12-22 10:08 | system | VALIDATE_DATASET | DATASET-001 | WARNING |
| 2026-12-22 10:15 | reviewer@example.test | APPROVE_REVISION | EX-001 | SUCCESS |

### E. UI States
- Default: newest permitted events. Loading: skeleton. Empty: no history in selected range.
- Error: MSG-28. Success: updated results. Read-only/no permission: show only authorized event fields.

### F. Interaction & Responsive Behavior
- Filters apply server-side; event detail opens without exposing raw secrets.
- Desktop table/detail; tablet stacks; mobile [TBD].

## SCR-80 — Profile & Preferences

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page. **Access:** authenticated user [TBD].
- **Related:** user/session and localization decisions Q-19/Q-20. **Navigation:** account menu → /profile.
- **Primary Action:** Save preferences.
- **Above the fold:** account identity; UI language/timezone; session/security settings if supported.

### B. Layout & Regions
- Header; account profile; preferences; session/security section [TBD].

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR80-01 | Display name | Profile | Display name | Input | Max length TBD | Inline validation |
| CMP-SCR80-02 | UI language | Preferences | Language | Input | Supported locales TBD | Unsupported locale |
| CMP-SCR80-03 | Timezone | Preferences | Timezone | Input | IANA timezone list [PROPOSED] | Invalid timezone |
| CMP-SCR80-04 | Save preferences | Footer | Save | Input | Save only changed fields | Save error |

### D. Realistic Sample Data

| Preference | Example | Status |
|---|---|---|
| Display name | Content Editor | Sample |
| UI language | vi-VN | TBD |
| Timezone | Asia/Ho_Chi_Minh | Proposed |
| Theme | Light | TBD |

### E. UI States
- Default: current profile/preferences. Loading: fetch/save. Empty: default values.
- Error: invalid preference/save failure. Success: saved preferences. Read-only: fields disabled.

### F. Interaction & Responsive Behavior
- Locale/timezone changes apply after save [PROPOSED]; account email/password changes [TBD].
- Responsive single-column settings layout.

## SCR-81 — System Error Pages

### A. Screen Info, Design Mode & Visual Hierarchy
- **Type:** Full Page/system state. **Access:** system-generated.
- **Related:** global error/session handling in SRS §1.3. **Navigation:** triggered by 403/404/500/session expiry.
- **Primary Action:** Return to a safe route or sign in again if authentication is enabled.
- **Above the fold:** error category; human-readable explanation; safe next action.

### B. Layout & Regions
- Minimal system shell; status illustration/icon [Design System TBD]; message; reference/correlation ID if available; safe navigation action.

### C. UI Components & UI-Facing Rules

| ID | Component / Type | Position | Label / Hint | Source | UI constraint | Visibility / Error |
|---|---|---|---|---|---|---|
| CMP-SCR81-01 | Error title | Main | Access denied / Not found / Server error | Display | No stack trace | Corresponding status |
| CMP-SCR81-02 | Explanation | Main | What happened / next step | Display | No internal detail leakage | Safe message |
| CMP-SCR81-03 | Reference ID | Main | Error reference | System-generated | Only if available | Copy support [TBD] |
| CMP-SCR81-04 | Navigation action | Footer | Back / Dashboard / Sign in | Input | Destination must be safe | Session state |

### D. Realistic Sample Data

| Error | HTTP/status | Reference | User-facing message |
|---|---|---|---|
| Forbidden | 403 | ERR-403-A1 | You do not have permission to access this resource. |
| Not found | 404 | ERR-404-B2 | The requested page could not be found. |
| Server error | 500 | ERR-500-C3 | Something went wrong. Try again later. |

### E. UI States
- Default: render correct error category. Loading: N/A. Empty: N/A.
- Error: avoid recursive error rendering. Success: safe navigation succeeds. Read-only/no permission: 403 explanation and return path.

### F. Interaction & Responsive Behavior
- Never display stack traces, secrets, SQL, file paths or raw provider payload.
- Session-expired redirect behavior [TBD]. Responsive minimal layout.


## Screen Coverage Remaining

All 21 screens in the Screen Registry now have A–F coverage across this annex and the SRS. Seven low-priority/authentication/admin screens above intentionally retain TBDs where product decisions are unresolved. A–F coverage does not mean the behaviors are PO-approved or implementation-ready.
