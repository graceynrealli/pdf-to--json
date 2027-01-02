import type { Dataset } from "../contract/types.js";

export type Unit = { unit_id: string; title: string; page_start: number; page_end: number };

/** A saved, user-correctable document structure (PD-01). Jobs record the `structure_revision_id` they used. */
export type Structure = {
  structure_revision_id: string;
  source_document_id: string;
  revision: number;
  /** true while it is only the automatic guess, false once a person saved it. */
  detected: boolean;
  created_at: string;
  units: Unit[];
};

export type PageText = { page: number; text: string };

const HEADING = /^\s*(unit|test|part|chapter|lesson|section|module)\s+(\d{1,3})\b[\s:.\-–—]*(.*)$/i;

/** First heading-like line of a page (only the top lines are looked at, where book headings sit). */
const headingOf = (text: string): { kind: string; number: number; rest: string } | undefined => {
  for (const line of text.split("\n").slice(0, 8)) {
    const m = HEADING.exec(line.trim());
    // "Unit 1 ..... 3" is a contents line, not a heading.
    if (m && !/(\.{3,}|·{3,}|…)/.test(line)) return { kind: (m[1] ?? "").toLowerCase(), number: Number(m[2]), rest: (m[3] ?? "").trim() };
  }
  return undefined;
};

const unitIdOf = (kind: string, number: number): string => `${kind.toUpperCase()}-${String(number).padStart(2, "0")}`;

/**
 * Proposes units from the text layer: a page whose top lines start with "Unit 3", "Test 2", "Part 5" and so on opens a unit that
 * runs until the next heading. Image-only pages have no text here, so they stay inside the unit before them; the person fixes
 * the ranges in the structure file or the web editor.
 */
export const detectUnits = (pages: PageText[]): Unit[] => {
  const last = pages[pages.length - 1]?.page ?? 0;
  const starts: { page: number; unit_id: string; title: string }[] = [];
  for (const p of pages) {
    const h = headingOf(p.text);
    if (!h) continue;
    const unit_id = unitIdOf(h.kind, h.number);
    if (starts.some((s) => s.unit_id === unit_id)) continue;
    starts.push({ page: p.page, unit_id, title: h.rest === "" ? `${h.kind[0]?.toUpperCase() ?? ""}${h.kind.slice(1)} ${h.number}` : h.rest });
  }
  return starts.map((s, i) => ({ unit_id: s.unit_id, title: s.title, page_start: s.page, page_end: (starts[i + 1]?.page ?? last + 1) - 1 }));
};

export const newStructure = (sourceDocumentId: string, units: Unit[], now: Date = new Date(), detected = true): Structure => ({
  structure_revision_id: `STRUCT-${sourceDocumentId}-r1`,
  source_document_id: sourceDocumentId,
  revision: 1,
  detected,
  created_at: now.toISOString(),
  units,
});

export type StructureIssue = { message: string };

/** Ranges must be valid, ordered and must not overlap; unit ids must be unique. */
export const validateStructure = (structure: Structure, pageTotal?: number): StructureIssue[] => {
  const out: StructureIssue[] = [];
  const seen = new Set<string>();
  let previousEnd = 0;
  for (const u of structure.units) {
    if (seen.has(u.unit_id)) out.push({ message: `unit_id ${u.unit_id} is not unique` });
    seen.add(u.unit_id);
    if (!Number.isInteger(u.page_start) || !Number.isInteger(u.page_end) || u.page_start < 1 || u.page_end < u.page_start) out.push({ message: `${u.unit_id}: bad page range ${u.page_start}-${u.page_end}` });
    if (u.page_start <= previousEnd) out.push({ message: `${u.unit_id}: starts on page ${u.page_start}, inside the previous unit` });
    if (pageTotal !== undefined && u.page_end > pageTotal) out.push({ message: `${u.unit_id}: ends after the last page (${pageTotal})` });
    previousEnd = Math.max(previousEnd, u.page_end);
  }
  return out;
};

/** Saving a corrected structure makes a new revision; the old one is never overwritten. */
export const reviseStructure = (previous: Structure, units: Unit[], now: Date = new Date()): Structure => {
  const revision = previous.revision + 1;
  return { ...previous, structure_revision_id: `STRUCT-${previous.source_document_id}-r${revision}`, revision, detected: false, created_at: now.toISOString(), units };
};

export const pagesOfUnit = (structure: Structure, unitId: string): number[] => {
  const unit = structure.units.find((u) => u.unit_id === unitId);
  if (!unit) throw new Error(`No unit ${unitId} in ${structure.structure_revision_id}`);
  return Array.from({ length: unit.page_end - unit.page_start + 1 }, (_v, i) => unit.page_start + i);
};

export const unitOfPage = (structure: Structure, page: number): Unit | undefined => structure.units.find((u) => page >= u.page_start && page <= u.page_end);

/** Fills unit_id (and the unit in each source ref) from the page an exercise starts on, and records the structure revision. */
export const assignUnits = (dataset: Dataset, structure: Structure): void => {
  dataset.structure_revision_id = structure.structure_revision_id;
  for (const ex of dataset.exercises) {
    const page = ex.provenance.source_refs[0]?.page_start;
    const unit = page === undefined ? undefined : unitOfPage(structure, page);
    if (!unit) continue;
    ex.unit_id = unit.unit_id;
    for (const ref of ex.provenance.source_refs) ref.unit_id = unit.unit_id;
  }
};
