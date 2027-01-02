# PDF-to-Learning Tool — Canonical Data Contract Test Vectors

> **Version:** 0.2 · **Date:** 02/01/2027  
> **Status:** PARTIALLY EXECUTED — SEE §6; EXPORT ROUND-TRIP NOT RUN.  
> **References:** `docs/DATA-CONTRACT.md` v0.3, `schemas/exercise-dataset.schema.json` candidate v1.0.0, `examples/canonical-dataset.example.json`.

## 1. Purpose

Define positive and negative cases that a Draft 2020-12 schema validator and the future semantic validator should execute. These vectors are documentation test design, not evidence that a validator or exporter has run.

## 2. Positive vectors

| ID | Input / setup | Expected layer | Expected result | Execution status |
|---|---|---|---|---|
| DV-P01 | Unmodified `examples/canonical-dataset.example.json` | JSON parse + JSON Schema + semantic | Pass; 5 exercise records, four core types and one extension type. | PASS — Draft 2020-12 schema + targeted semantic checks; see validation report |
| DV-P02 | Core exercise with valid option/blank/matching/word-formation references | Semantic | Pass when all references resolve and answer status/data are consistent. | PASS — four core types isolated from the synthetic example; targeted checks passed |
| DV-P03 | Unknown extension type with opaque `content` and `answer_key.data` objects | Schema + extension handling | Structurally retain exact type and payload; mark unsupported for operations without a registered handler. | PASS — schema accepts extension payload; in-memory nested payload retention checked |
| DV-P04 | Dataset with no optional metadata and a `not_provided` answer key with empty data | Schema + semantic | Pass; absence of answer must not be treated as a correct answer. | PASS — schema and targeted semantic checks |

## 3. Negative vectors

| ID | Mutation | Expected layer | Expected result | Schema expectation | Execution status |
|---|---|---|---|---|---|
| DV-N01 | Remove required dataset field `processing_mode`. | JSON Schema | Reject missing required property. | Reject | PASS — rejected |
| DV-N02 | Set `type` to `Multiple Choice` or a value outside the lowercase snake_case pattern. | JSON Schema | Reject invalid type naming pattern. | Reject | PASS — rejected |
| DV-N03 | Remove `content.options` from a `multiple_choice` exercise. | JSON Schema | Reject missing core payload property. | Reject | PASS — rejected |
| DV-N04 | Duplicate an `exercise_id` within one dataset revision. | Semantic | Reject duplicate identity; JSON Schema alone does not enforce array-wide uniqueness. | May pass | PASS — schema accepts; targeted semantic check rejects |
| DV-N05 | Set `page_end` lower than `page_start`. | Semantic | Reject reversed source page range. | May pass | PASS — schema accepts; targeted semantic check rejects |
| DV-N06 | Set `correct_option_ids` to an ID absent from `content.options`. | Semantic | Reject unresolved answer reference. | May pass | PASS — schema accepts; targeted semantic check rejects |
| DV-N07 | Remove a declared blank placeholder from `text_template`, or add an answer reference to an unknown blank ID. | Semantic | Reject placeholder/reference mismatch. | May pass | PASS — schema accepts; targeted semantic check rejects missing placeholder |
| DV-N08 | Set a `matching` answer status to `provided` but leave `pairs` empty. | Semantic | Reject incomplete provided answer payload. | Schema may pass because `pairs` has no `minItems`; semantic validation must reject. | PASS — schema accepts; targeted semantic check rejects. Note: MC empty `correct_option_ids` is already rejected by schema `minItems: 1`. |
| DV-N09 | Set a matching pair endpoint to an unknown left/right item ID. | Semantic | Reject unresolved matching reference. | May pass | PASS — schema accepts; targeted semantic check rejects |
| DV-N10 | Set a word-formation answer item ID to an unknown content item. | Semantic | Reject unresolved word-formation reference. | May pass | PASS — schema accepts; targeted semantic check rejects |
| DV-N11 | Use malformed date-time strings with a validator configured only for format annotation. | Validator configuration | Confirm whether format assertion is enabled; if not, add explicit date-time validation. | Validator-dependent | PASS — rejected with FormatChecker enabled |

## 4. Export round-trip vectors (future implementation tests)

| ID | Canonical input | Export/import assertion | Execution status |
|---|---|---|---|
| DV-X01 | `fill_in_the_blank` with multiple blanks and accepted answers | Normalized CSV preserves `text_template`, blank IDs/positions and all accepted answers. | NOT RUN — exporter not implemented |
| DV-X02 | Extension exercise with nested content and answer payload | Normalized CSV and XLSX preserve opaque JSON payloads without coercion or omission. | NOT RUN — exporter not implemented |
| DV-X03 | Multiple-choice with `provided`, `needs_review` and `not_provided` answer states | Export does not invent correctness; nullable projections and full answer payload remain distinguishable. | NOT RUN — exporter not implemented |
| DV-X04 | Dataset with Unicode, quotes, commas and embedded line breaks | CSV serialization and parse-back preserve exact values under the selected dialect. | NOT RUN — exporter not implemented |
| DV-X05 | XLSX values beginning with formula-triggering characters | Export treats user content as text and does not execute spreadsheet formulas. | NOT RUN — exporter not implemented; formula policy TBD |

## 5. Test execution and exit criteria

1. Select a Draft 2020-12 validator and explicitly enable format assertion, or document an equivalent date-time check.
2. Execute DV-P01..P04 and DV-N01..N11; record validator name/version, command/configuration, actual result and evidence.
3. Implement semantic validation only after the proposed semantic rules are reviewed; execute all semantic vectors separately from schema validation.
4. Execute DV-X01..X05 only after exporter implementation is separately authorized and available.
5. Report only the executed results and evidence boundary recorded in §7; never infer unexecuted semantic or export coverage.

## 6. Governance

These vectors do not approve the canonical schema, settle DC-01..DC-12, or authorize source code, database, API, exporter or deployment work.

## 7. Execution record — 2027-01-02

**Environment:** Python `jsonschema` 4.26.0; Draft 2020-12; `Draft202012Validator.check_schema` passed; `FormatChecker` explicitly enabled for date-time assertions.

| Vector | Actual result | Evidence boundary |
|---|---|---|
| DV-P01 | PASS | Committed five-exercise example passed schema and targeted semantic checks. |
| DV-P02 | PASS | Four core exercise records isolated from the example passed schema and targeted local-reference checks. |
| DV-P03 | PASS | Unknown `diagram_labeling` type and nested opaque payload passed schema; in-memory payload retention checked. No extension handler exists. |
| DV-P04 | PASS | Optional metadata omitted and `not_provided` empty answer data passed schema and targeted checks. |
| DV-N01..N03 | PASS — rejected | Required field, type pattern and required MC options mutations rejected by schema. |
| DV-N04..N07 | PASS — semantic rejection | Schema accepted the mutations; targeted one-off semantic checks rejected duplicate exercise ID, reversed page range, unresolved MC answer reference and missing blank placeholder. |
| DV-N08 | PASS — semantic rejection | Empty provided matching pairs passed schema but were rejected by targeted semantic check. An empty MC correct-option list is already rejected by schema. |
| DV-N09..N10 | PASS — semantic rejection | Schema accepted mutations; targeted checks rejected unresolved matching and word-formation references. |
| DV-N11 | PASS — rejected | Malformed date-time rejected with `FormatChecker` enabled. |
| DV-X01..X05 | NOT RUN | No CSV/XLSX exporter exists; these remain future implementation tests. |

**Limitations:** The semantic checks above were a targeted one-off validation harness, not a committed product validator and not full semantic coverage. It did not verify every proposed invariant, including Unit references against a saved structure revision, all duplicate child IDs, matching cardinality, extension registry behavior or academic correctness. No exporter, UI, API, database or runtime product behavior was tested.
