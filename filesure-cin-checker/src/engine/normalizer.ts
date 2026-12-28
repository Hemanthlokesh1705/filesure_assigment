import { ValidationIssue } from "../types/domain";

const UNHYPHENATED_LLPIN_RE = /^[A-Z]{3}\d{4}$/;
const INVISIBLE_CHARS_RE = /[\u200B-\u200D\u2060\uFEFF]/g;

export interface NormalizedInput {
  raw: string;
  normalized: string;
  warnings: ValidationIssue[];
}

export function normalizeIdentifier(raw: string): NormalizedInput {
  const warnings: ValidationIssue[] = [];
  const cleaned = raw.replace(INVISIBLE_CHARS_RE, "");

  if (cleaned !== raw) {
    warnings.push({
      code: "INVISIBLE_CHARS_REMOVED",
      severity: "INFO",
      message:
        "Invisible formatting characters (such as zero-width spaces) were removed before validation.",
    });
  }

  const trimmed = cleaned.trim();

  if (trimmed !== cleaned) {
    warnings.push({
      code: "WHITESPACE_TRIMMED",
      severity: "INFO",
      message: "Leading or trailing whitespace was removed before validation.",
    });
  }

  const upper = trimmed.toUpperCase();
  if (upper !== trimmed) {
    warnings.push({
      code: "CASE_NORMALIZED",
      severity: "INFO",
      message: "Lowercase characters were converted to uppercase.",
    });
  }

  let normalized = upper;
  if (UNHYPHENATED_LLPIN_RE.test(upper)) {
    normalized = `${upper.slice(0, 3)}-${upper.slice(3)}`;
    warnings.push({
      code: "LLPIN_HYPHEN_NORMALIZED",
      severity: "WARNING",
      field: "format",
      message: `Missing hyphen in LLPIN. Normalized '${upper}' to canonical format '${normalized}'.`,
    });
  }

  return { raw, normalized, warnings };
}
