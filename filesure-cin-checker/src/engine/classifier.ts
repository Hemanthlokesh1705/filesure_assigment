import { EntityType } from "../types/domain";

const FCRN_RE = /^F\d{5}$/;
const DIN_RE = /^\d{8}$/;
const LLPIN_LIKE_RE = /^[A-Z]{3}-?\d{4}$/;
const MALFORMED_LLPIN_COMPACT_RE = /^(?=.*[A-Z])(?=.*\d)[A-Z0-9]{6,9}$/;
const MULTI_TOKEN_ID_RE = /^([LU][A-Z0-9]{19,20}|[A-Z]{3}-?\d{4})$/;

export interface ClassificationResult {
  entityType: EntityType;
  hint?: string;
}

export function classifyIdentifier(normalized: string): ClassificationResult {
  // Check for multiple identifiers separated by whitespace, commas, or semicolons
  if (/[\s,;]/.test(normalized)) {
    const tokens = normalized.split(/[\s,;]+/).filter(Boolean);
    if (tokens.length > 1 && tokens.every((t) => MULTI_TOKEN_ID_RE.test(t))) {
      return {
        entityType: "UNKNOWN",
        hint: `Found ${tokens.length} identifiers on the same line. Paste one CIN or LLPIN per line.`,
      };
    }

    if (/\s/.test(normalized)) {
      const compact = normalized.replace(/\s+/g, "");
      if (compact.length === 21 && (compact[0] === "L" || compact[0] === "U")) {
        return { entityType: "COMPANY" };
      }
      if (LLPIN_LIKE_RE.test(compact) || normalized.includes("-")) {
        return { entityType: "LLP" };
      }
      return {
        entityType: "UNKNOWN",
        hint: "Identifier contains internal spaces. Remove spaces within a CIN or LLPIN, or place each identifier on its own line.",
      };
    }
  }

  if (LLPIN_LIKE_RE.test(normalized)) {
    return { entityType: "LLP" };
  }

  if (FCRN_RE.test(normalized)) {
    return {
      entityType: "UNKNOWN",
      hint: "Looks like a Foreign Company Registration Number (FCRN), not a domestic CIN.",
    };
  }

  if (DIN_RE.test(normalized)) {
    return {
      entityType: "UNKNOWN",
      hint: "Looks like an 8-digit Director Identification Number (DIN/DPIN), not a company or LLP ID.",
    };
  }

  // Hyphenated short strings -> evaluate as LLPIN for granular diagnostics
  if (normalized.includes("-") && normalized.length <= 12) {
    return { entityType: "LLP" };
  }

  // Compact alphanumeric strings of length 6-9 with both letters and digits -> likely malformed LLPIN
  if (MALFORMED_LLPIN_COMPACT_RE.test(normalized)) {
    return { entityType: "LLP" };
  }

  // 20-21 char strings -> evaluate as CIN for segment-level diagnostics
  if (normalized.length === 20 || normalized.length === 21) {
    return { entityType: "COMPANY" };
  }

  // Longer strings starting with L/U -> evaluate as CIN
  if (
    normalized.length >= 15 &&
    (normalized[0] === "L" || normalized[0] === "U")
  ) {
    return { entityType: "COMPANY" };
  }

  return { entityType: "UNKNOWN" };
}
