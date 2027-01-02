# PDF-to-Learning Tool — Data Contract Review

> **Version:** 0.2 · **Date:** 02/01/2027  
> **Review scope:** Data Contract v0.3, candidate JSON Schema v1.0.0, synthetic example v1.0.0, SRS Web v0.14, Test Vectors v0.2 and PD-07..PD-10.  
> **Status:** DOCUMENTATION REVIEW — PARTIAL VALIDATION EXECUTED; CONTRACT REMAINS PROPOSED.

## 1. Executive result

The canonical envelope and four core exercise shapes are a workable review baseline, but the first CSV package draft had a lossless-round-trip gap: it did not carry the fill-in-the-blank text template and did not provide a generic preservation path for extension payloads. The contract has been amended in v0.2 by adding lossless JSON payload columns to the normalized package.

The synthetic example contains five exercises with five unique exercise IDs and passes formal Draft 2020-12 validation using Python `jsonschema` 4.26.0 with `FormatChecker` enabled. Targeted semantic vectors were also executed, with schema-only and semantic-only outcomes recorded separately. This is not a full semantic validator or a runtime exporter round-trip test.

## 2. Findings

| ID | Severity | Finding | Disposition | Status |
|---|---|---|---|---|
| DCR-001 | High | Normalized CSV package omitted `fill_in_the_blank.content.text_template` and had no generic lossless carrier for unknown extension payloads. | Added `exercise_content.csv.content_json`; type-specific files are projections, not authoritative payloads. | FIXED IN DATA-CONTRACT v0.2 |
| DCR-002 | High | `answer_key_status.csv` carried status only; arbitrary answer payloads for extension types could be lost. | Added `answer_data_json` to preserve complete `answer_key.data`. | FIXED IN DATA-CONTRACT v0.2 |
| DCR-003 | Medium | Candidate schema enforces lowercase snake_case type names, while contract wording only recommended it. | Contract now states the candidate schema's actual pattern. | FIXED IN DATA-CONTRACT v0.2 |
| DCR-004 | Medium | Semantic rules were named but insufficiently enumerated for references, page ranges, placeholders and answer completeness. | Added a proposed semantic rule list and explicitly separated schema checks from semantic checks. | PARTIALLY RESOLVED; PO/TECH REVIEW REQUIRED |
| DCR-005 | Medium | Schema does not enforce BCP 47 language tags, page-range ordering, cross-record uniqueness, placeholder integrity or type-specific answer completeness. | Limitations are documented; these checks belong to semantic validation unless schema is revised. | DOCUMENTED; IMPLEMENTATION NOT TESTED |
| DCR-006 | Medium | JSON Schema `format: date-time` may be annotation-only depending on validator configuration. | Documented the need to configure format assertion or add explicit date-time validation. | DOCUMENTED; VALIDATOR CHOICE TBD |
| DCR-007 | Medium | Matching cardinality, answer-key exposure, extension registry, CSV dialect/package details and schema evolution remain unresolved. | Retained under DC-02, DC-04, DC-06, DC-07, DC-10 and related open decisions. | OPEN / TBD |

## 3. Example checks performed

| Check | Result | Scope / limitation |
|---|---|---|
| Parse example JSON | PASS | JSON syntax only |
| Exercise count | 5 | Four core types plus one `diagram_labeling` extension example |
| Unique exercise IDs | PASS — 5/5 unique | One example dataset only |
| Multiple-choice correct-option references | PASS | Example records only |
| Fill-in-the-blank answer references | PASS | Example records only |
| Fill-in-the-blank placeholder declarations | PASS | Example records only |
| Matching pair endpoint references | PASS | Example records only |
| Word-formation answer item references | PASS | Example records only |
| Formal JSON Schema 2020-12 validation | PASS | Python `jsonschema` 4.26.0; Draft 2020-12; format assertion enabled |
| Negative schema vectors DV-N01..N03 and DV-N11 | PASS — rejected | Required field, type pattern, required MC options and malformed date-time rejected |
| Targeted semantic vectors DV-N04..N10 | PASS — targeted harness rejected mutations | Not a complete/committed product semantic validator |
| Academic correctness / rights clearance | NOT ASSESSED | Outside structural example checks |

## 4. Contract review conclusions

1. `content_json` and `answer_data_json` in the normalized CSV package are the lossless preservation layer. Type-specific CSV files are projections only.
2. XLSX `Exercises.content_json` and `Exercises.answer_key_json` remain the full-fidelity source columns; convenience sheets must not override them.
3. Unknown extension types may be retained as opaque JSON, but must be marked unsupported for operations that cannot interpret them. This does not approve an extension registry or guarantee every target consumer can use an extension.
4. The candidate JSON Schema is a structural draft. Cross-record and source-structure checks require semantic validation with the saved structure revision available.
5. `APPROVED` exercise-dataset status and legal rights clearance remain separate concepts.
6. No schema, field name, export mapping or approval policy is PO/Tech Lead approved by this review.

## 5. Remaining decisions and evidence

- DC-01: Canonical field names and candidate schema version.
- DC-02 / DC-11: Answer-key inclusion, exposure and export lifecycle status.
- DC-03: Fill-blank normalization.
- DC-04: Matching cardinality and distractors.
- DC-05: Word-formation accepted-answer rules.
- DC-06: Extension registry/versioning and custom-type behavior.
- DC-07: CSV file/column/package/container details.
- DC-08: XLSX columns, formula safety and limits.
- DC-09: Source-reference granularity and provenance retention.
- DC-10: Dataset revision immutability and compatibility/migration policy.
- DC-12: External LMS/API contract.

## 6. Validation test design

`docs/DATA-CONTRACT-TEST-VECTORS.md` v0.2 records execution of DV-P01..P04 and DV-N01..N11. DV-X01..X05 remain NOT RUN because no exporter exists. The one-off semantic harness is partial and is not a product validator.

## 7. Governance

This review is documentation-only. It does not approve BRD/SRS/Data Contract or authorize implementation. Structural schema validation and a limited semantic test harness have run; product semantic validation and CSV/XLSX round-trip tests have not. No runtime product behavior is claimed.

## 8. Formal schema and targeted semantic validation — 2027-01-02

- Validator: Python `jsonschema` 4.26.0, Draft 2020-12. `Draft202012Validator.check_schema` passed.
- The committed synthetic example passed Draft 2020-12 validation with `FormatChecker` enabled.
- DV-P01..P04 and DV-N01..N11 were executed as recorded in `docs/DATA-CONTRACT-TEST-VECTORS.md` v0.2. Schema-level and targeted semantic results are distinguished.
- The semantic harness was a one-off targeted check, not a committed product validator and not complete semantic coverage. Unit/structure references, all child-ID uniqueness rules, matching cardinality, extension registry behavior and academic correctness remain unverified.
- DV-X01..X05 remain NOT RUN because no exporter exists.
- A mismatch in the original DV-N08 wording was corrected: the matching empty-pairs case is used to demonstrate a semantic-only failure; an empty multiple-choice correct-option list is already rejected by the current schema.
- DC-01..DC-12 remain open. A consolidated recommendation pack is available at `docs/DATA-CONTRACT-DECISION-REVIEW.md`; no PO/Tech Lead approval is inferred.
