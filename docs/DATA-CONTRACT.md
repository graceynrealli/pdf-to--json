# PDF-to-Learning Tool — Canonical Data & Export Contract

> **Version:** 0.3 · **Status:** PROPOSED / DRAFT · **Date:** 02/01/2027  
> **Applies to:** Canonical exercise dataset, JSON, CSV and XLSX  
> **Source decisions:** PD-02, PD-04, PD-07, PD-08, PD-09, PD-10  
> **Approval:** Not PO-approved. This is a review baseline, not implementation authorization.

## 1. Purpose and governing principles

This contract defines one canonical representation for exercise data. JSON, CSV and XLSX are serializations of the same dataset, not separate business data models.

1. The canonical dataset is the source of truth. Exporters must not change its semantic content.
2. Every dataset declares a schema version. Consumers must not guess how to interpret an unknown major version.
3. Each exercise has a stable `exercise_id` within a dataset revision.
4. Exercise `type` is extensible. MVP core types are `multiple_choice`, `fill_in_the_blank`, `matching`, and `word_formation`. Unknown types must never be silently coerced to a core type.
5. Content and answer key are separate. Whether answer keys are included in learner-facing exports remains an open decision.
6. Provenance is recorded per exercise. A processing job selects exactly one mode: `generate_new` or `extract_restructure`.
7. Schema validation checks structure and references. It does not prove academic correctness, source fidelity, copyright clearance or distribution rights.
8. Draft/internal exports carry an explicit draft label. They do not grant permission for public/API distribution.

## 2. Contract status

| Decision | Contract treatment | Status |
|---|---|---|
| Versioned tool-owned canonical schema | `schema_version` required; candidate version `1.0.0` | [CONFIRMED] approach; version details [PROPOSED] |
| Four core types + extensibility | Extensible `type` string; core payloads below | Core list/direction [CONFIRMED]; extension details [PROPOSED] |
| Both processing modes | `generate_new` or `extract_restructure` | [CONFIRMED] |
| CSV normalized multi-file package | Package inventory below | [CONFIRMED] approach; exact files/columns [PROPOSED] |
| CSV single-file fallback | Complex fields serialized as JSON strings | [CONFIRMED] approach; columns [PROPOSED] |
| XLSX workbook sheets | Exercises, Options, MatchingPairs, Metadata | [CONFIRMED] sheets; columns [PROPOSED] |
| One format per export request | Exactly one of JSON, CSV, XLSX | [CONFIRMED] |
| Draft export policy | Internal-only and clearly labelled | [CONFIRMED] |
| Target LMS/API mapping | Not specified here | [BLOCKED_EXTERNAL_INPUT] |

## 3. Canonical dataset envelope

Candidate top-level fields:

| Field | Type | Required | Meaning / rule | Status |
|---|---|---:|---|---|
| `schema_version` | string | Yes | Canonical schema version; candidate `1.0.0` | [PROPOSED] |
| `dataset_id` | string | Yes | Stable dataset identifier | [PROPOSED] |
| `revision` | integer | Yes | Positive revision number within dataset | [PROPOSED] |
| `status` | enum | Yes | `DRAFT`, `NEEDS_REVIEW`, `APPROVED`, `REJECTED` | [PROPOSED] |
| `source_document_id` | string | Yes | Source PDF identifier | [PROPOSED] |
| `processing_job_id` | string | Yes | Job that produced this dataset | [PROPOSED] |
| `structure_revision_id` | string | Yes | Saved document structure revision used by the job | [PROPOSED] |
| `processing_mode` | enum | Yes | `generate_new` or `extract_restructure` | [CONFIRMED] |
| `language` | string | Yes | BCP 47 language tag, e.g. `en`, `vi`, `en-US` | [PROPOSED] |
| `created_at`, `updated_at` | date-time | Yes | ISO 8601 timestamp with timezone; UTC recommended | [PROPOSED] |
| `exercises` | array | Yes | Ordered exercise records | [PROPOSED] |
| `metadata` | object | No | Non-critical extension metadata; namespaced keys recommended | [PROPOSED] |

`status` is a dataset lifecycle value, not a legal rights decision. `APPROVED` must not be interpreted as `rights_cleared` unless a separately approved policy defines that relationship.

## 4. Canonical exercise record

| Field | Type | Required | Rule |
|---|---|---:|---|
| `exercise_id` | string | Yes | Unique within a dataset revision |
| `unit_id` | string/null | No | Must reference a Unit in the source document when present |
| `type` | string | Yes | Core type or registered extension type; lowercase snake_case recommended |
| `question_text` | string | Yes | Learner-facing prompt/question |
| `instructions` | string | No | Instructions for the exercise |
| `content` | object | Yes | Type-specific learner-facing structure |
| `answer_key` | object | Yes | Status plus type-specific data; may indicate not supplied |
| `explanation` | string | No | Explanation/feedback |
| `language` | string | No | Overrides dataset language only when needed |
| `difficulty` | string | No | Free-form until difficulty taxonomy is approved |
| `tags` | string[] | No | Search/classification labels |
| `provenance` | object | Yes | Origin and source references |
| `metadata` | object | No | Namespaced extension metadata |

### 4.1. Provenance

`provenance.origin` is one of:
- `generated`: new exercise authored by AI from source material;
- `extracted`: existing exercise extracted/restructured from the PDF;
- `human_authored`: created or materially rewritten by a human.

`provenance.source_refs` is an array of source locations. A reference should include `source_document_id` and page number/range when known. `unit_id` is optional. Page/structure references are preferred to copying long source passages into provenance.

`processing_mode` is job-level and must not replace per-exercise `origin`. An `extract_restructure` job may contain a human-authored correction after review.

### 4.2. Type-specific payloads

The outer Exercise shape stays stable. Type-specific fields live under `content` and `answer_key.data`.

**`multiple_choice`**
- `content.options[]`: `option_id`, `text`, optional `position`.
- `answer_key.data.correct_option_ids[]`: one or more option IDs.
- Option IDs must be unique within the exercise; every correct option ID must reference an option.

**`fill_in_the_blank`**
- `content.text_template`: learner-facing text containing placeholders such as `{{blank_1}}`.
- `content.blanks[]`: declared `blank_id` values matching placeholders.
- `answer_key.data.blanks[]`: `blank_id` and `accepted_answers[]`.
- Case sensitivity, punctuation normalization and whitespace matching are [TBD].

**`matching`**
- `content.left_items[]` and `content.right_items[]`: each has a stable item ID and text.
- `answer_key.data.pairs[]`: `left_item_id` to `right_item_id`.
- Pair cardinality, one-to-one vs many-to-one matching and distractor rules are [TBD].

**`word_formation`**
- `content.items[]`: `item_id`, `base_word`, and `sentence_template` with a placeholder for the target form.
- `answer_key.data.items[]`: `item_id` and `accepted_answers[]`.
- Multiple accepted forms, inflection policy and spelling variants are [TBD].

**Additional exercise types**
- Preserve the exact `type` string and store type-specific data under `content` and `answer_key.data`.
- An extension type must have a registered definition/version before strict validation or UI editing.
- Unknown extension payloads may be retained as opaque JSON for round-trip safety, but must be marked unsupported for operations that cannot interpret them.
- Never coerce an unknown type to one of the four core types.

## 5. Answer-key and review semantics

Candidate `answer_key.status` values:
- `provided`: answer data is present and structurally complete;
- `not_provided`: source did not provide an answer or none has been authored;
- `needs_review`: an answer exists but requires human verification.

An empty answer object must not be interpreted as a correct/complete answer. A schema-valid answer is not necessarily academically correct. Review approval and rights approval are separate workflows.

A complete example containing all four core types plus an extensible example type is available at [examples/canonical-dataset.example.json](../examples/canonical-dataset.example.json). The example is illustrative and uses synthetic identifiers/content.

## 6. JSON contract

- One JSON document represents one canonical dataset revision.
- Validate against `schemas/exercise-dataset.schema.json` for the declared candidate version.
- Preserve Unicode as UTF-8.
- IDs are strings and remain stable across exports of the same revision.
- Array order is meaningful for exercise order, option order and item order.
- Consumers should preserve unknown namespaced metadata and extension payloads where possible.
- Unknown major schema versions must be rejected or handled through an explicit compatibility adapter.

## 7. CSV contract

### 7.1. Normalized package (preferred)

One export request creates one logical package. Candidate files and grain:

| File | Grain | Required columns / purpose |
|---|---|---|
| `manifest.json` | One package | schema_version, dataset_id, revision, language, processing_mode, source_document_id, processing_job_id, structure_revision_id, file list |
| `exercises.csv` | One row per exercise | dataset_id, exercise_id, unit_id, type, question_text, instructions, explanation, language, difficulty, provenance_origin |
| `exercise_options.csv` | One row per option | exercise_id, option_id, position, text, is_correct (nullable when answer is not provided or needs review) |
| `exercise_content.csv` | One row per exercise | exercise_id, content_json; lossless JSON payload for every core/extension type, including `fill_in_the_blank.text_template` |
| `exercise_blanks.csv` | One row per blank | exercise_id, blank_id, position |
| `exercise_matching_items.csv` | One row per matching item | exercise_id, side (`left`/`right`), item_id, position, text |
| `matching_pairs.csv` | One row per answer pair | exercise_id, left_item_id, right_item_id |
| `word_formation_items.csv` | One row per item | exercise_id, item_id, position, base_word, sentence_template |
| `accepted_answers.csv` | One row per accepted answer | exercise_id, item_id, answer_scope, answer_value, position |
| `answer_key_status.csv` | One row per exercise | exercise_id, answer_status, answer_data_json; preserves the complete answer payload, including extension data |
| `source_refs.csv` | One row per source reference | exercise_id, source_document_id, unit_id, page_start, page_end, locator |
| `metadata.csv` | One row per metadata entry | scope (`dataset`/`exercise`), record_id, key, value_json |

`accepted_answers.csv` uses `answer_scope` to distinguish `blank` and `word_formation_item`; `item_id` is the corresponding blank/item ID. Multiple accepted answers use multiple rows with `position`. Multiple-choice correct option references are represented by `is_correct` in `exercise_options.csv`; matching answers are represented in `matching_pairs.csv`.

`exercise_content.csv.content_json` and `answer_key_status.csv.answer_data_json` are the lossless payload columns and are authoritative for round-trip reconstruction. The other type-specific CSV files are query-friendly projections and must not replace or override these payloads. This explicitly preserves `fill_in_the_blank.text_template` and opaque extension payloads even when no normalized child table exists. An exporter may additionally emit registered extension files, but it must not silently omit or reinterpret data. The extension-file registry and projection rules are [TBD].

### 7.2. Single-CSV fallback

If the consumer cannot handle a multi-file package, one CSV may be generated. Candidate columns:

`dataset_id, revision, exercise_id, unit_id, type, question_text, instructions, explanation, language, difficulty, provenance_origin, content_json, answer_key_json, source_refs_json, metadata_json`.

In the single-file fallback, `content_json`, `answer_key_json`, `source_refs_json` and `metadata_json` must be valid JSON strings, not ad-hoc delimiter concatenations. In the normalized package, `content_json` and `answer_data_json` carry the lossless payloads. JSON strings must be UTF-8 and correctly escaped under the selected CSV dialect.

### 7.3. CSV serialization rules

- Candidate encoding: UTF-8; BOM policy [TBD].
- Candidate delimiter: comma; quoting/escaping follows RFC 4180-compatible behavior [PROPOSED].
- Embedded line breaks and quotes must be escaped by a standards-compliant CSV writer.
- Empty string, missing value and JSON `null` are distinct and must not be collapsed without an explicit mapping.
- File naming, ZIP/container type, compression and maximum package size are [TBD].
- A CSV package is one logical export artifact even though it contains multiple files.

## 8. XLSX contract

The workbook must contain the four confirmed sheets. Column definitions below are proposed.

### `Exercises` sheet
One row per exercise. Candidate columns:
`dataset_id, revision, exercise_id, unit_id, type, question_text, instructions, explanation, language, difficulty, provenance_origin, content_json, answer_key_json, source_refs_json`.

`content_json`, `answer_key_json` and `source_refs_json` preserve full fidelity for every core and extension type. Convenience sheets are projections, not alternative sources of truth.

### `Options` sheet
One row per multiple-choice option:
`exercise_id, option_id, position, text, is_correct` (nullable unless answer_key.status is `provided`).

### `MatchingPairs` sheet
One row per matching answer pair:
`exercise_id, left_item_id, left_text, right_item_id, right_text, position`.

### `Metadata` sheet
Key/value rows for dataset and exercise metadata:
`scope, record_id, key, value_json`.

Workbook rules:
- `exercise_id` is the join key; child rows without a matching exercise are invalid.
- Do not rely on visual row order as identity.
- Cells containing JSON must contain valid JSON text.
- Formula-injection handling, cell-length limits, worksheet naming constraints, large-workbook behavior, freeze panes, filters and styling are [TBD].
- XLSX must round-trip to the same canonical semantics; convenience sheet projections must not overwrite richer JSON payloads.

## 9. Export envelope and eligibility

Every export record should capture `dataset_id`, dataset revision, selected format, schema version, actor, creation time, artifact reference, result and draft/internal label. Exact audit fields and retention are [TBD].

- Exactly one format is selected per export request [CONFIRMED].
- Draft export is allowed for internal review only and must be clearly labelled [CONFIRMED].
- API/public distribution requires approved review and rights gates [CONFIRMED direction]; exact policy and evidence standard remain TBD.
- A successful file export is not equivalent to successful external delivery.
- Export must fail explicitly if required data cannot be represented without loss and no approved extension mapping exists.

## 10. Validation layers

The following semantic rules are proposed for review and are not all expressible in the candidate JSON Schema:

- IDs must be unique within their declared scope: exercise IDs within a dataset revision; option IDs within an exercise; blank IDs within an exercise; matching item IDs within each side; word-formation item IDs within an exercise.
- A source reference with both `page_start` and `page_end` must satisfy `page_end >= page_start`. A source reference must identify the dataset source document unless multi-source datasets are explicitly introduced.
- For `fill_in_the_blank`, every declared blank must have its placeholder in `text_template`; every answer blank reference must resolve to a declared blank. When status is `provided`, every declared blank must have at least one accepted answer. Placeholder multiplicity and escaping rules remain to be finalized.
- For `multiple_choice`, each `correct_option_ids[]` entry must resolve to an option. If answer status is `provided`, the list must be non-empty. `not_provided` must not imply a correct answer; `needs_review` data is provisional.
- For `matching`, every pair endpoint must resolve to an item on the corresponding side. A `provided` answer must contain at least one valid pair; duplicate-pair, full-coverage and cardinality rules remain subject to DC-04.
- For `word_formation`, every answer item must resolve to a content item; a `provided` answer must contain at least one accepted answer per required item.
- `unit_id` references must resolve against the saved source-document structure revision used by the job; that structure is external to this dataset JSON and must be supplied to semantic validation.
- Dataset `APPROVED` status must not imply rights clearance.

The candidate schema currently enforces the exercise type naming pattern but only checks `language` as a string of at least two characters. BCP 47 conformance is not enforced. JSON Schema `format: date-time` may be annotation-only unless the validator is configured to assert formats. The candidate schema also does not enforce cross-record uniqueness, page-range ordering, placeholder/reference integrity or answer completeness; those require semantic validation.

| Layer | Checks | Does not prove |
|---|---|---|
| JSON Schema | Required fields, primitive types, core payload shapes | Academic correctness, rights, all cross-record references |
| Semantic validation | Unique IDs, page-range ordering, source/Unit references, placeholder-to-blank consistency, answer references, status/data consistency and type-specific invariants | Correctness of answer content |
| Review | Human content quality and answer correctness | Legal distribution permission by itself |
| Rights gate | Evidence and approval according to policy | Accuracy of exercise content |
| Export validation | Format mapping, package completeness, round-trip semantics | Target LMS acceptance |
| Integration validation | Target-specific contract and response | Not applicable until target contract is supplied |

## 11. Open decisions / evidence required

| ID | Open item | Why it matters | Owner / input |
|---|---|---|---|
| DC-01 | Approve canonical field names and candidate schema version | API and all exporters depend on stable names | PO + Tech Lead |
| DC-02 | Decide whether answer keys are always included in exports or selectable/redacted | Security and learner-facing use | PO |
| DC-03 | Confirm fill-blank normalization: case, punctuation, whitespace, Unicode | Answer evaluation consistency | PO + Learning SME |
| DC-04 | Confirm matching cardinality and distractor behavior | Prevent assumptions about one-to-one matching | Learning SME |
| DC-05 | Confirm word-formation item and accepted-answer rules | Type-specific validation | Learning SME |
| DC-06 | Confirm extension registry/versioning and custom-type export behavior | Preserve additional PDF exercise types | PO + Tech Lead |
| DC-07 | Approve CSV filenames, columns, manifest, package/container and fallback | Consumer interoperability | PO + Tech Lead |
| DC-08 | Approve XLSX columns, formula safety, limits and formatting | Spreadsheet usability and security | PO + Tech Lead |
| DC-09 | Decide source reference granularity and provenance retention | Traceability and storage/privacy | PO + Tech Lead |
| DC-10 | Define dataset revision/immutability and compatibility/migration policy | Reproducible exports and future schema evolution | PO + Tech Lead |
| DC-11 | Decide whether exports include draft/review status and answer keys | Avoid unintended external use | PO |
| DC-12 | Provide target LMS contract before API payload mapping | Avoid inventing endpoint and target schema | Integration owner |

## 12. Contract acceptance criteria

| ID | Acceptance criterion | Status |
|---|---|---|
| DC-AC-01 | A dataset declares a schema version and a processing mode. | [PROPOSED] |
| DC-AC-02 | Every exercise has a stable ID, type, question, content, answer-key status and provenance. | [PROPOSED] |
| DC-AC-03 | All four core types have distinct payload definitions; unknown types are not coerced to a core type. | [CONFIRMED direction / schema detail PROPOSED] |
| DC-AC-04 | JSON, CSV and XLSX represent the same canonical exercise semantics. | [PROPOSED] |
| DC-AC-05 | XLSX contains Exercises, Options, MatchingPairs and Metadata sheets. | [CONFIRMED] |
| DC-AC-06 | CSV package and single-file fallback preserve complex fields without silent loss. | [CONFIRMED direction / mapping PROPOSED] |
| DC-AC-07 | Export request selects one format only. | [CONFIRMED] |

## 13. Approval and change control

This contract remains PROPOSED until PO and Tech Lead review. A change to canonical field semantics requires:
1. a schema versioning decision;
2. compatibility/migration impact analysis;
3. updates to JSON Schema, CSV and XLSX mapping;
4. updates to SRS, traceability and acceptance criteria.

No database, API, exporter or application code is defined or authorized by this document.


### 11.1. Decision review and validation evidence

- Consolidated recommendations for DC-01..DC-12: [DATA-CONTRACT-DECISION-REVIEW.md](./DATA-CONTRACT-DECISION-REVIEW.md). All recommendations remain PROPOSED; DC-12 remains BLOCKED_EXTERNAL_INPUT.
- Draft 2020-12 schema validation and targeted semantic vector results: [DATA-CONTRACT-REVIEW.md](./DATA-CONTRACT-REVIEW.md) and [DATA-CONTRACT-TEST-VECTORS.md](./DATA-CONTRACT-TEST-VECTORS.md).
- Validation evidence does not constitute PO/Tech Lead approval, product validator implementation, exporter verification or implementation authorization.
