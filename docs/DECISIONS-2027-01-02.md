# PDF-to-Learning Tool — Decisions of 02/01/2027

> **Status:** CONFIRMED by the PO ("ok hết", 02/01/2027), applying the recommendations below.
> **Scope:** documentation only. Implementation still needs a separate explicit go-ahead.

## Target change (PD-11 / DC-12)

The first integration target is the owner's own IELTS practice app. The tool produces lesson JSON matching that app's lesson schema (`docs/content-schema.md` in that repository), and the file is imported through its admin import page, which only creates drafts. An adapter maps the canonical dataset to the app schema:

| Canonical type | App exercise type |
|---|---|
| `multiple_choice` | `choice` |
| `fill_in_the_blank` | `fill` |
| `word_formation` | `fill` (base word added to the hint) |
| `matching` | no equivalent; split into several `choice` items, or add a new app type later (out of scope here) |

DC-12 stays blocked only for third-party LMS/API targets.

## Data Contract (DC-01..DC-11): recommendations accepted as written

- DC-01, DC-02, DC-11: keep current field names and schema 1.0.0. Answer keys are always stored; review exports include them, learner-facing exports exclude them. Lesson files imported into the app keep answers because the app grades itself.
- DC-03: store answers as authored; compare ignoring case and surrounding whitespace. When converting to the app, follow the app's own grading (it also ignores punctuation).
- DC-04: matching defaults to one-to-one, with optional distractors on the right side.
- DC-05: word formation stores explicit accepted answers; nothing is derived from morphology.
- DC-06..DC-10: as in DATA-CONTRACT-DECISION-REVIEW.md (extension registry, ZIP package for CSV, JSON columns authoritative in XLSX with formula-injection defense, approved revisions immutable, provenance by page and locator).

## Product decisions

- PD-12: the uploader is the owner, the basis is a purchased book for private study. The tool does not export outside the owner's account.
- PD-14: runs on the owner's machine, optional private server later. PDFs and extracted text stay out of git.
- PD-15: single user, a few hundred pages per run; no SLA or browser matrix for now.
- PD-17: Vietnamese UI.
- PD-18: reuse the IELTS app design tokens.

- PD-13: any PDF is accepted. Per page, use the text layer when present; otherwise a vision-capable model reads the page image (no separate OCR engine). Checked on a sample scanned book and its text-layer answer key.

## Still open

- Numeric file/page limits and API cost estimates (PD-13), to be set after the first measured run.
- Numeric retention values (PD-14).
