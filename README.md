# pdf-to--json

Turns pages of a study-book PDF into exercise data. The requirements live in `docs/`; this folder is the first code: a command line engine.

What works now:

- `inspect`: tells, per page, whether a PDF has a text layer or is an image scan.
- `extract`: reads pages (text layer when present, otherwise the page image, using a vision model) and writes a canonical dataset (`schemas/exercise-dataset.schema.json`). Two modes: `extract_restructure` (copy what the book prints) and `generate_new`. Needs `ANTHROPIC_API_KEY`.
- `key` / `apply-key`: reads an answer-key PDF laid out as `101 (B)` (side-by-side columns become one sheet each), fills missing answers and flags disagreements as `needs_review`.
- `validate`: schema check plus rules a schema cannot express (unique ids, option and blank references, answer completeness).
- `detect-structure`: guesses units from headings like "Unit 3" or "Test 2" in the text layer and writes a structure file (a saved revision). Edit the file by hand to correct it. Image scans have no text layer, so the file comes out empty and you write the units yourself. `extract --structure file --unit UNIT-01` then reads that unit's pages and fills `unit_id` and `structure_revision_id`.
- `estimate`: rough token count for a run (and a cost if you pass the current per-million prices), before spending anything.
- `export-csv`: the normalized CSV package in one ZIP (manifest plus eleven files, as in `docs/DATA-CONTRACT.md` section 7.1), or one CSV with `--single`. Marked as a draft export.
- `export-xlsx`: a review workbook (Exercises, Options, MatchingPairs, Metadata, linked by exercise_id). Text is never written as a formula; text starting with `=`, `+`, `-` or `@` gets a leading apostrophe. A value longer than one cell can hold is rejected.
- `export-app`: converts a dataset to lesson JSON for the IELTS practice app's admin import page (drafts only).

Web UI: open http://127.0.0.1:3000 after `pnpm cli serve` (Vietnamese, plain HTML and JavaScript in `public/`, no build step): upload, page kinds, structure editor, run a job with live progress, review and fix multiple-choice answers, export.

Not built yet: structure detection for image scans, a distribution approval step and rights evidence (PD-04, PD-12), audit log, users and roles, job progress updates.

## Local server

`pnpm cli serve` starts a web server on `127.0.0.1:3000` (env: `PORT`, `HOST`, `WORK_DIR`, `MAX_UPLOAD_MB`, `ANTHROPIC_API_KEY`). JSON API, all under `/api`:

| Route | What it does |
|---|---|
| `GET /health` | liveness |
| `POST /documents?name=x.pdf` | upload a PDF (raw body, PDF header checked, size limit) |
| `GET /documents`, `GET /documents/:id/pages` | list; text or image per page |
| `GET/POST/PUT /documents/:id/structure` | read, auto-detect, save a corrected revision |
| `POST /documents/:id/jobs` | start a job: `{mode, pages:[..] or unit, group}` |
| `GET /jobs/:id`, `GET /jobs/:id/events` | state (polling); progress as server-sent events, replayed after `Last-Event-ID` |
| `POST /jobs/:id/cancel` | stop after the current group |
| `GET/PUT /jobs/:id/dataset` | read, or save a corrected dataset (validated) |
| `GET /jobs/:id/export?format=json\|csv\|csv-single\|xlsx\|app-lesson` | draft exports |

### Modes and sign-in

- **Local mode (default):** no login, one user. The server refuses to start on any address except loopback (`127.0.0.1`, `::1`).
- **Server mode (`AUTH_MODE=server`):** sign-in with roles. Create users first: `echo 'a-long-password' | pnpm cli add-user --name ann --role editor` (roles: `viewer` reads and exports, `editor` also uploads, edits and runs jobs, `admin` also changes the enabled models). Passwords are stored as salted scrypt hashes in `users.json` (mode 0600); sessions are 12-hour cookies (`HttpOnly`, `SameSite=Strict`, add `COOKIE_SECURE=1` behind HTTPS); writes need the `X-Requested-With: pdf-to-json` header; five wrong passwords block that name and address for 15 minutes. Put it behind HTTPS before using it across a network.
- **Models (`GET/PUT /api/providers`):** an administrator chooses which model ids people may pick; the API key stays in the server environment and no route returns it. Default list: `PDF_TO_JSON_MODEL` or the built-in default.

Files are kept under `WORK_DIR` (ignored by git). Without a key, everything works except starting a job (503).

## Usage

```bash
pnpm install
pnpm cli inspect book.pdf --pages 1-30
pnpm cli extract book.pdf --pages 20-25 --out work/unit1 --mode extract_restructure
pnpm cli key answers.pdf                      # lists sheets, e.g. "sheet 1 (TEST 1): 100 answers"
pnpm cli apply-key work/unit1/dataset.json answers.pdf --sheet 1 --out work/unit1/dataset.json
pnpm cli validate work/unit1/dataset.json
pnpm cli estimate book.pdf --pages 20-25 --price-in 3 --price-out 15   # use the current prices
pnpm cli export-csv work/unit1/dataset.json --out out/unit1.zip
pnpm cli export-app work/unit1/dataset.json --id my-unit-1 --title "Unit 1" --level B1 --order 1 --out work/unit1/lesson.json
```

Needs `pdfinfo`, `pdftotext` and `pdftoppm` (poppler) on the PATH and Node 22 or newer. Copy `.env.example` to `.env` for the API key.

The PDFs and everything in `work/` or `out/` are ignored by git on purpose: book content must not be committed.

## Checks

```bash
pnpm typecheck
pnpm test
```

Matching has no equivalent in the app yet, so it is exported as one choice question per left-hand item.
