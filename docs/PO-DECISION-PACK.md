# PDF-to-Learning Tool — PO Decision Pack

> **Version:** v0.2 · **Status:** PROPOSED / PENDING PO REVIEW · **Date:** 02/01/2027  
> **Source baseline:** BRD v0.2, SRS Web v0.6 and open questions Q-02..Q-24.  
> **Purpose:** Batch unresolved product decisions with options, impact and a recommendation. Nothing in this document is confirmed until the PO explicitly decides.

## Decision status rules

- **CONFIRMED:** only after explicit user/PO decision.
- **RECOMMENDED:** BA/product recommendation for review; not approved.
- **TBD:** missing input or external dependency.
- Recommendations in this document must not be treated as implementation permission.

## 1. Product workflow

### PD-01 — Unit / Section identification (BRD Q-04; SRS Q-04)

**Question:** How should document structure be identified and corrected?

| Option | Behavior | Impact |
|---|---|---|
| A | Automatic detection only | Lowest manual effort, but weak control when PDF structure is irregular |
| B | Manual Unit/Section definition only | Predictable but labor-intensive |
| C | Automatic detection with manual review/correction | Balanced; requires structure editor and revision tracking |

**Recommendation:** C. Use automatic detection as a draft, let the editor correct names/order/page ranges, and preserve the saved structure revision used by each processing job.

**PO decision:** **CONFIRMED — Option C**, explicitly selected by the PO on 02/01/2027. The system automatically detects Unit/Section candidates, then allows the user to review and correct names, order and page ranges. The saved structure revision is the one referenced by each processing job.

**Status:** CONFIRMED (Option C).

### PD-02 — MVP exercise types (BRD Q-05)

**Question:** Which exercise types are included in MVP?

| Option | Scope | Impact |
|---|---|---|
| A | Multiple choice only | Simplest schema/export; narrow coverage |
| B | Multiple choice + fill in the blank + matching | Moderate schema complexity |
| C | All four BRD proposals: multiple choice, fill in the blank, matching, word formation | Broader coverage; more type-specific validation and export mapping |

**Recommendation:** C as the candidate MVP list, but validate each type against representative PDFs before freezing schema. If schedule/capacity is tight, phase word formation separately rather than silently omitting it.

**PO decision:** **CONFIRMED — Option C**, explicitly selected by the PO on 02/01/2027. MVP includes `multiple_choice`, `fill_in_the_blank`, `matching`, and `word_formation`. The supported exercise-type set must be extensible: when a PDF contains another exercise type, the product should be able to represent/support it rather than forcing it into one of the four predefined types. The exact extension mechanism, schema, validation and export mapping for additional types remain TBD.

**Status:** CONFIRMED (core four types + extensibility requirement); implementation details for additional types TBD.

### PD-03 — Generation mode (BRD Q-06)

**Question:** Should the tool generate new exercises, extract/restructure existing exercises, or both?

| Option | Behavior | Impact |
|---|---|---|
| A | Generate new questions from source content | Stronger authoring workflow; higher hallucination/quality-control risk |
| B | Extract and normalize existing exercises | More faithful to source; depends heavily on PDF layout/OCR |
| C | Support both as explicit processing modes | Covers both workflows; requires separate prompts, validations and provenance |

**Recommendation:** C, with explicit mode selection per job and distinct provenance labels. Do not mix generated and extracted records without identifying origin.

**PO decision:** **CONFIRMED — Option C**, explicitly selected by the PO on 02/01/2027. The tool supports both generating new exercises from source content and extracting/restructuring existing exercises as distinct processing modes. The selected mode must be identifiable for each processing job. Provenance fields/labels and the exact differences in prompts, validation rules and output handling remain to be specified.

**Status:** CONFIRMED (both processing modes); detailed provenance and mode-specific behavior TBD.

### PD-04 — Approval and draft export policy (BRD Q-09; SRS Q-09)

**Question:** Is approval mandatory before every export/API delivery?

| Option | Behavior | Impact |
|---|---|---|
| A | Only approved datasets can be exported or delivered | Strong control; slower internal iteration |
| B | Draft export allowed for internal use; API/public distribution requires approval | Supports QA/review while retaining a distribution gate; needs clear draft labeling |
| C | Any dataset can be exported/delivered | Fastest but highest quality and rights risk |

**Recommendation:** B as a proposed operating model: allow clearly marked draft artifacts for internal review, block external API/public distribution until approval and rights policy are satisfied. The exact rights gate must be decided separately.

**PO decision:** **CONFIRMED — Option B**, authorized by the PO on 02/01/2027. Draft exports are permitted for internal review with clear draft labeling; external API delivery/public distribution requires approval and satisfaction of the applicable rights policy.

**Status:** CONFIRMED (Option B); approval roles and detailed rights policy remain governed by PD-12 and detailed requirements.

## 2. Users, access and AI configuration

### PD-05 — User model and authentication (BRD Q-10; SRS Q-19)

**Question:** Is the product single-user or multi-user, and should local/server modes differ?

| Option | Behavior | Impact |
|---|---|---|
| A | Single-user, no login in all modes | Simplest; unsuitable for shared server use and audit accountability |
| B | Authentication and RBAC in both local and server modes | Consistent security model; more setup for local users |
| C | Local single-user mode; server mode requires authentication/RBAC | Easier local onboarding while protecting shared deployments; two operating modes to document/test |

**Recommendation:** C, subject to deployment/security requirements. Keep roles proposed until user model is approved.

**PO decision:** **CONFIRMED — Option C**, authorized by the PO on 02/01/2027. Local deployment is single-user without mandatory login; server deployment requires authentication and role-based access control.

**Status:** CONFIRMED (Option C); detailed RBAC and local security controls TBD.

### PD-06 — Provider/model administration (BRD Q-07/Q-08)

**Question:** Which providers/models are supported first, and who controls them?

- Confirmed direction: multi-provider support.
- Still TBD: initial provider list, model allowlist, fallback, quota/cost controls, prompt editing, temperature/token settings.
- Option A: administrators configure providers/models; editors select only enabled options.
- Option B: editors can also add/edit provider configuration.
- Option C: one centrally managed provider config per deployment.

**Recommendation:** A. Keep secrets server-side and write-only; expose only enabled provider/model choices to processing users. Start with a provider adapter contract and add providers after model/API review.

**PO decision:** **CONFIRMED — Option A**, authorized by the PO on 02/01/2027. Provider/model configuration is centrally administered; processing users can select only enabled provider/model configurations. Initial provider list and model allowlist remain TBD.

**Status:** CONFIRMED (Option A); provider/model catalogue TBD.

## 3. Data and delivery contracts

Detailed Data Contract decisions DC-01..DC-12 and recommended defaults are consolidated in [DATA-CONTRACT-DECISION-REVIEW.md](./DATA-CONTRACT-DECISION-REVIEW.md). Those recommendations remain PROPOSED and do not replace the PD decisions below.

### PD-07 — Canonical exercise schema (BRD Q-13; SRS Q-13)

**Question:** Reuse an existing schema or design a new one?

| Option | Behavior | Impact |
|---|---|---|
| A | Adopt an existing LMS schema | Fast if a target platform/schema is known; creates target coupling |
| B | Define a versioned canonical schema owned by this tool | Supports multi-format exports and multiple targets; requires schema governance |
| C | Define a minimal common schema and target-specific extensions | Flexible but more complex validation/versioning |

**Recommendation:** B for the first baseline, with explicit schema version and extensible type-specific payloads. Add target adapters only when an LMS contract is provided.

**PO decision:** **CONFIRMED — Option B**, authorized by the PO on 02/01/2027. The tool owns a versioned canonical exercise schema independent of export targets; target-specific adapters/extensions may be added when required.

**Status:** CONFIRMED (Option B); schema fields, versioning policy and extension contract TBD.

### PD-08 — CSV representation (BRD Q-14)

**Question:** How should nested options, matching pairs, answers and metadata be represented?

| Option | Behavior | Impact |
|---|---|---|
| A | One row per exercise; complex fields serialized as JSON strings in cells | Simple single-file export and loss-minimizing; less spreadsheet-friendly |
| B | Multiple normalized CSV files (exercises, options, pairs, metadata) | Better relational structure; more files and import complexity |
| C | Flatten repeated values into columns | Easy for simple MCQ; fragile across exercise types |

**Recommendation:** B if the receiving workflow can accept a ZIP/package of CSV files; otherwise A with a documented, versioned column contract. Do not choose C as a universal format.

**PO decision:** **CONFIRMED — Option B with Option A compatibility fallback**, authorized by the PO on 02/01/2027. Prefer normalized related CSV files in a package; if the receiving workflow cannot consume a package, export one CSV with complex fields serialized as JSON strings. Do not use flattened repeated columns as a universal representation.

**Status:** CONFIRMED (B with A fallback); exact package and column contract TBD.

### PD-09 — XLSX workbook layout (BRD Q-15)

**Question:** What worksheet structure is required?

| Option | Behavior | Impact |
|---|---|---|
| A | One Exercises sheet with all fields | Easy to browse; nested data becomes difficult |
| B | Exercises + Options + MatchingPairs + Metadata sheets linked by exercise_id | Preserves relationships and supports filtering; more complex workbook |
| C | One sheet per Unit or exercise type | Familiar to reviewers; inconsistent layouts and difficult cross-unit analysis |

**Recommendation:** B as the canonical review workbook candidate. Keep the sheet/column contract TBD until a representative output is reviewed.

**PO decision:** **CONFIRMED — Option B**, authorized by the PO on 02/01/2027. The candidate workbook contains Exercises, Options, MatchingPairs and Metadata sheets linked by exercise_id.

**Status:** CONFIRMED (Option B); final columns, formatting and large-file behavior TBD.

### PD-10 — Multi-format export request (SRS Q-23)

**Question:** Can one request create multiple formats?

- Current confirmed interpretation: user chooses an output format.
- Option A: exactly one format per request.
- Option B: multi-select formats and create several artifacts from one request.

**Recommendation:** A for initial scope. Option B can be added later without changing the canonical dataset model.

**PO decision:** **CONFIRMED — Option A**, authorized by the PO on 02/01/2027. One export request produces exactly one selected output format in the initial scope; multi-format generation can be considered later.

**Status:** CONFIRMED (Option A).

### PD-11 — LMS/API target (BRD Q-12; SRS Q-12)

**Question:** Which learning platform and contract should the first integration target?

Required inputs: platform name, API docs, sandbox, auth method, payload/schema, rate limits, idempotency, error semantics and test credentials.

**Recommendation:** Do not freeze endpoint or payload design before receiving target documentation. Keep API integration as a confirmed direction only; implementation remains blocked on target contract.

**Status:** RESOLVED BY TARGET CHANGE (PO decision 02/01/2027) — the first integration target is the owner's own IELTS practice app: lesson JSON imported via its admin import page, as drafts. The target contract is that app's lesson schema, not an external LMS API. See [DECISIONS-2027-01-02.md](./DECISIONS-2027-01-02.md). Third-party LMS/API targets remain out of scope (DC-12 stays blocked for them).

## 4. Rights, security and operations

### PD-12 — Rights responsibility and evidence (BRD Q-16; SRS Q-16)

**Question:** Who confirms rights, and what evidence is acceptable?

| Option | Behavior | Impact |
|---|---|---|
| A | Uploader self-declares only | Low friction; weak evidence |
| B | Uploader records source/basis/evidence; designated owner/reviewer approves distribution | Stronger governance; requires role and evidence workflow |
| C | Legal/compliance review required for every source | Strong control; potentially high operational overhead |

**Recommendation:** B as a proposed workflow. The system should record evidence and scope, not make legal conclusions automatically. The responsible approver and evidence standard require PO/content-owner/legal input.

**PO decision:** **CONFIRMED — Option B**, authorized by the PO on 02/01/2027. The uploader records source, permission basis and evidence; a designated owner/reviewer approves distribution. The system records evidence and workflow state but does not make legal conclusions automatically.

**Status:** CONFIRMED (Option B); responsible approver and acceptable evidence standard TBD.

### PD-13 — PDF limits and OCR (BRD Q-02/Q-03; SRS Q-02/Q-03)

Required decisions:
- Maximum file size, pages, concurrent uploads and batch size.
- Whether scanned PDFs are in MVP.
- OCR languages, engine/provider, confidence handling and per-page failure behavior.

**Recommendation:** Support text extraction first and design an OCR extension point; decide scan/OCR scope after testing representative source PDFs. Do not set numeric limits without deployment capacity and sample-document evidence.

**Status:** Direction confirmed by PO delegation: support text extraction first and maintain an OCR extension point. Whether scanned PDFs/OCR languages are in MVP, numeric limits and engine choice remain TBD pending representative-PDF evaluation. **PO decision 02/01/2027:** the tool accepts any PDF. It detects per page whether a text layer exists: pages with text use direct text extraction; image-only pages are read by a vision-capable model instead of a separate OCR engine. Evidence: a sample 290-page scanned book (no text layer, clean 400 dpi images) and its answer-key PDF (text layer, two-column layout). Numeric file/page limits and API cost estimates remain TBD until the first measured run.

### PD-14 — Deployment topology and retention (BRD Q-11/Q-17)

Required decisions:
- Supported local OS and server OS.
- Docker/container requirement.
- Database, object/file storage and backup strategy.
- Retention/deletion rules for PDFs, extracted text, prompts, AI outputs, exports, secrets and audit logs.

**Recommendation:** Define local/server topology and retention by data class before architecture freeze. Avoid assuming a database, cloud vendor or container runtime.

**Status:** Direction confirmed by PO delegation: define topology and retention by data class before architecture freeze. OS, container, database/storage and retention values remain TBD. **PO decision 02/01/2027:** local machine first, optional private server later; PDFs and extracted text stay on the local machine and out of git. Numeric retention values remain TBD.

### PD-15 — Scale, SLA and browser support (BRD Q-18; SRS Q-18/Q-21)

Required decisions: concurrent users, PDFs/day, max pages, processing time targets, availability, RPO/RTO and browser/version matrix.

**Recommendation:** Collect a small workload profile (normal day, peak day, largest expected PDF) and derive measurable NFR targets from it. Do not publish invented SLA values.

**Status:** Direction confirmed by PO delegation: derive measurable NFR/browser support from workload and support needs; actual targets remain TBD pending evidence. **PO decision 02/01/2027:** single user, a few hundred pages per run; no SLA or browser matrix needed for the first release.

### PD-16 — Job updates (SRS Q-22)

| Option | Behavior | Impact |
|---|---|---|
| A | Polling | Simplest infrastructure; repeated requests |
| B | Server-Sent Events | Efficient one-way progress updates; reconnect behavior required |
| C | WebSocket | Bidirectional and flexible; more operational complexity |

**Recommendation:** B with polling fallback if deployment/proxy constraints permit. Confirm after local/server topology is known.

**PO decision:** **CONFIRMED — Option B**, authorized by the PO on 02/01/2027, subject to deployment/proxy feasibility. Use Server-Sent Events for one-way job progress updates with polling fallback.

**Status:** CONFIRMED (SSE with polling fallback); operational details TBD.

## 5. UX foundation

### PD-17 — UI language (SRS Q-20)

Options: Vietnamese only; English only; bilingual Vietnamese/English.

**Recommendation:** Keep UI localization-ready; select the initial language based on the actual operator group. Do not infer UI language from the language of PDF content.

**Status:** Direction confirmed by PO delegation: keep localization-ready; select initial UI language based on operator group. Initial language remains TBD. **PO decision 02/01/2027:** initial UI language is Vietnamese.

### PD-18 — Design System (SRS Q-24)

Required input: existing Figma, logo, brand guideline, component library or explicit permission to define a new visual system.

**Recommendation:** Reuse an existing company/product Design System if one exists. Otherwise propose a small admin-tool UI kit for PO/design review before visual implementation.

**Status:** Direction confirmed by PO delegation: reuse an existing company/product Design System if available; otherwise prepare a small admin-tool UI kit for PO/design review. No visual system is approved yet. **PO decision 02/01/2027:** reuse the IELTS app design tokens (`packages/shared/src/design-tokens.ts` in that app).

## 6. PO decision register

| Decision ID | Related question | Recommendation | Current status | Owner |
|---|---|---|---|---|
| PD-01 | Q-04 | Auto-detect + manual correction (Option C) | CONFIRMED | PO |
| PD-02 | Q-05 | Four core MVP types + extensibility for other types found in source PDFs | CONFIRMED | PO |
| PD-03 | Q-06 | Both generation and extraction/restructuring modes, selected per processing job | CONFIRMED | PO |
| PD-04 | Q-09 | Draft internal export; approval for distribution | CONFIRMED | PO |
| PD-05 | Q-10/Q-19 | Local single-user; server authenticated/RBAC | CONFIRMED | PO |
| PD-06 | Q-07/Q-08 | Centrally administered providers; editor selects enabled config | CONFIRMED | PO |
| PD-07 | Q-13 | Versioned canonical schema owned by this tool | CONFIRMED | PO |
| PD-08 | Q-14 | Normalized CSV package; JSON-in-cell fallback | CONFIRMED | PO |
| PD-09 | Q-15 | Multi-sheet XLSX linked by exercise_id | CONFIRMED | PO |
| PD-10 | Q-23 | One format per export request initially | CONFIRMED | PO |
| PD-11 | Q-12 | Defer contract until target API supplied | BLOCKED_EXTERNAL_INPUT | PO/Integration |
| PD-12 | Q-16 | Evidence capture + designated distribution approval | CONFIRMED | PO |
| PD-13 | Q-02/Q-03 | Per-page: text layer if present, else vision model; limits TBD | CONFIRMED (approach); limits TBD | PO/Tech Lead |
| PD-14 | Q-11/Q-17 | Decide topology and retention by data class before architecture freeze | TBD | Tech Lead/PO |
| PD-15 | Q-18/Q-21 | Derive NFR/browser matrix from workload and support needs | TBD_EVIDENCE | PO/Tech Lead |
| PD-16 | Q-22 | SSE with polling fallback | CONFIRMED | PO/Tech Lead |
| PD-17 | Q-20 | Localization-ready; initial UI language based on operator group | TBD | PO |
| PD-18 | Q-24 | Reuse existing Design System or propose small admin UI kit for review | TBD | PO/Designer |

## 7. Governance note

The PO explicitly authorized applying the remaining recommendations on 02/01/2027. Concrete recommended options PD-04..PD-10, PD-12 and PD-16 are therefore recorded as CONFIRMED. For PD-13..PD-15 and PD-17..PD-18, only the recommended planning direction is accepted; values or product details that require evidence, external input or design review remain TBD. PD-11 remains BLOCKED_EXTERNAL_INPUT. This pack and the related BRD/SRS remain DRAFT / IN REVIEW and do not authorize coding, DB/API implementation or deployment.
