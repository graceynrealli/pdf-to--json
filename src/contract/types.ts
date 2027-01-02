/** Canonical dataset types (docs/DATA-CONTRACT.md, schema 1.0.0). Only the core payloads are typed; other types stay opaque. */
export type AnswerStatus = "provided" | "not_provided" | "needs_review";

export type AnswerKey = { status: AnswerStatus; data: Record<string, unknown> };

export type SourceRef = {
  source_document_id: string;
  unit_id?: string | null;
  page_start?: number;
  page_end?: number;
  locator?: string;
};

export type Exercise = {
  exercise_id: string;
  unit_id?: string | null;
  type: string;
  question_text: string;
  instructions?: string;
  content: Record<string, unknown>;
  answer_key: AnswerKey;
  explanation?: string;
  language?: string;
  difficulty?: string;
  tags?: string[];
  provenance: { origin: "generated" | "extracted" | "human_authored"; source_refs: SourceRef[] };
  metadata?: Record<string, unknown>;
};

export type ProcessingMode = "generate_new" | "extract_restructure";

export type Dataset = {
  schema_version: string;
  dataset_id: string;
  revision: number;
  status: "DRAFT" | "NEEDS_REVIEW" | "APPROVED" | "REJECTED";
  source_document_id: string;
  processing_job_id: string;
  structure_revision_id: string;
  processing_mode: ProcessingMode;
  language: string;
  created_at: string;
  updated_at: string;
  exercises: Exercise[];
  metadata?: Record<string, unknown>;
};

export type Option = { option_id: string; text: string; position?: number };
