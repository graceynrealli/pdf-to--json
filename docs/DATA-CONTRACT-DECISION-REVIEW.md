# PDF-to-Learning Tool — Data Contract Decision Review

> **Version:** 0.1 · **Date:** 02/01/2027  
> **Status:** DC-01..DC-11 CONFIRMED by the PO on 02/01/2027 (see [DECISIONS-2027-01-02.md](./DECISIONS-2027-01-02.md)); DC-12 remains blocked for third-party LMS targets  
> **Scope:** DC-01..DC-12 from Data Contract v0.2. This document consolidates options and recommended defaults; it does not close the decisions.

## 1. Decision summary

| ID | Recommended direction | Status / required owner |
|---|---|---|
| DC-01 | Keep the current canonical field names and candidate schema version 1.0.0 as the review baseline; approve only after PO + Tech Lead review. | CONFIRMED 02/01/2027 (PO) — PO + Tech Lead |
| DC-02 | Always retain answer keys in the canonical dataset; make export exposure an explicit export-profile/permission decision, not a destructive data-model choice. | CONFIRMED 02/01/2027 (PO) — PO |
| DC-03 | Preserve authored answer strings; use a conservative comparison policy: Unicode NFC, trim/collapse surrounding whitespace and case-insensitive comparison by default. Do not strip punctuation or use fuzzy matching unless a Learning SME approves it. | CONFIRMED 02/01/2027 (PO) — PO + Learning SME |
| DC-04 | Support explicit matching cardinality in the type definition; default new exercises to one-to-one, with optional distractors on the right side. Do not assume full coverage until approved. | CONFIRMED 02/01/2027 (PO) — Learning SME |
| DC-05 | Store one or more explicit accepted answers per item; do not derive answers automatically from morphology at validation time. Keep normalization separate from stored values. | CONFIRMED 02/01/2027 (PO) — Learning SME |
| DC-06 | Establish a versioned extension registry with a stable type identifier, schema version, schema definition and capability flags. Unknown types remain opaque and round-trip-safe; unsupported editing/export operations must be blocked or explicitly degraded. | CONFIRMED 02/01/2027 (PO) — PO + Tech Lead |
| DC-07 | Use a ZIP package for normalized CSV, with a manifest and stable filenames; UTF-8, comma delimiter and RFC 4180-compatible quoting. Keep the single-CSV JSON-string fallback. | CONFIRMED 02/01/2027 (PO) — PO + Tech Lead |
| DC-08 | Keep full-fidelity JSON columns authoritative in XLSX; treat convenience sheets as projections. Write all user-controlled text as text, neutralize formula-triggering values, and define explicit workbook/cell limits before implementation. | CONFIRMED 02/01/2027 (PO) — PO + Tech Lead |
| DC-09 | Capture source document ID, Unit ID where available, page range and locator; avoid duplicating long source passages. Apply retention/deletion by data class once PD-14 is resolved. | CONFIRMED 02/01/2027 (PO) — PO + Tech Lead |
| DC-10 | Treat approved dataset revisions as immutable snapshots; edits create a new revision. Use explicit migration/adaptation between schema major versions and preserve the original export revision. | CONFIRMED 02/01/2027 (PO) — PO + Tech Lead |
| DC-11 | Keep dataset review status and answer-key status distinct. Include both in canonical data; export them according to an explicit audience/profile policy, with learner-facing output excluding answer keys by default. | CONFIRMED 02/01/2027 (PO) — PO |
| DC-12 | Do not design an LMS/API payload until the target platform documentation, authentication, sandbox and test contract are supplied. | BLOCKED_EXTERNAL_INPUT — Integration owner |

## 2. Rationale and decision boundaries

### DC-01 — Canonical fields and schema version
The current schema and example provide a coherent starting point and are already referenced by the Data Contract and SRS. Avoid renaming fields before review. Candidate version 1.0.0 must not be represented as an approved production contract. Any breaking change before approval should update the candidate directly; after approval, use an explicit versioning policy.

### DC-02 and DC-11 — Answer-key exposure and export lifecycle
These questions overlap but are not identical:
- DC-02 governs whether answer data is retained and who can expose it.
- DC-11 governs which lifecycle/review fields travel with an export and how the recipient interprets them.

Recommended baseline: the canonical dataset always retains answer-key status and data. Export profiles decide whether to include answer keys. Internal review exports may include them for authorized reviewers; learner-facing exports exclude them by default. Public/API distribution remains subject to the already confirmed approval and rights gates. This is a recommendation, not a new confirmed policy.

### DC-03 — Fill-in-the-blank normalization
Do not mutate the stored accepted answer. Normalize only at comparison time. NFC and whitespace handling are conservative defaults; punctuation stripping can change meaning (for example, contractions, decimals and punctuation-sensitive language tasks), so it should not be silently enabled. A Learning SME must review language-specific behavior.

### DC-04 — Matching cardinality
The current payload supports pairs but does not express whether one-to-one, many-to-one or many-to-many behavior is intended. A type-level rule should make cardinality explicit. One-to-one with optional unused right-side distractors is the simplest recommended default, but the schema must not silently impose it until the Learning SME approves.

### DC-05 — Word formation
Accepted answers should be explicit data authored or verified during review. Inflection, spelling variants and multiple valid forms should be represented as separate accepted answers. Automatic morphological generation is not a safe substitute for a reviewed answer key.

### DC-06 — Extension registry
The extensible type string is necessary but insufficient for strict validation and UI editing. Registry entries should declare type ID, version, schema, renderer/editor capability and export projection capability. Unknown payloads must be preserved without coercion; an unsupported operation must be visibly blocked rather than silently dropping content.

### DC-07 — CSV package
A ZIP package is recommended because the normalized representation contains related files. The manifest should identify package/schema version, dataset revision and file inventory. Exact columns remain those in Data Contract v0.2 until approved. CSV encoding, escaping and package-size behavior require implementation tests.

### DC-08 — XLSX
The Exercises sheet's JSON payload columns should remain authoritative. Convenience sheets must never overwrite or become the only carrier for complex/extension data. Formula-injection defense and workbook limits must be specified and tested before release; styling is secondary to semantic fidelity and safety.

### DC-09 — Provenance
Use page and Unit references where available, plus a locator for finer-grained traceability. Avoid storing long copied source passages as provenance by default. Retention and deletion must follow the data-class policy under PD-14; this recommendation does not define retention durations.

### DC-10 — Revisioning
An approved revision should be immutable so exports and reviews remain reproducible. Any content change after approval creates a new revision and returns it to the required review state. Schema compatibility and migration rules need a separate approved policy; never silently rewrite old revisions.

### DC-12 — External API
The missing target contract is a hard dependency. Do not infer endpoint names, authentication, payload fields, idempotency, retry semantics or success criteria from a generic LMS assumption.

## 3. Consolidated PO / Tech Lead review agenda

1. Approve or amend DC-01, DC-02 and DC-11 as one answer-key/export-policy discussion.
2. Have a Learning SME decide DC-03, DC-04 and DC-05 together because they affect exercise evaluation semantics.
3. Review DC-06, DC-07, DC-08, DC-09 and DC-10 as technical contract decisions.
4. Keep DC-12 blocked until the integration owner supplies the target API contract and sandbox.
5. Record each accepted decision in the PO Decision Pack and update the Data Contract/schema only after explicit approval.

## 4. Approval record

| Role | Decision | Approver | Date |
|---|---|---|---|
| Product Owner | PENDING | Not assigned | — |
| Tech Lead / Solution Architect | PENDING | Not assigned | — |
| Learning SME | PENDING | Not assigned | — |
| Integration owner (DC-12) | BLOCKED_EXTERNAL_INPUT | Not assigned | — |

**Governance:** This review is a recommendation artifact only. It does not close DC-01..DC-12, approve the canonical schema/export mappings, or authorize implementation.
