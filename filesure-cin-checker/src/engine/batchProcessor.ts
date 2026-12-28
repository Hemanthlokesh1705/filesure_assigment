import { COMPANY_CLASSES_VERSION } from "../data/companyClasses";
import { NIC_CODES_VERSION } from "../data/nicCodes";
import { STATE_CODES_VERSION } from "../data/stateCodes";
import {
  BatchResponse,
  IdentifierResult,
  StructuralStatus,
  ValidationIssue,
} from "../types/domain";
import { classifyIdentifier } from "./classifier";
import { decodeCin, decodeLlpin } from "./decoder";
import { normalizeIdentifier } from "./normalizer";
import { validateCin, validateLlpin, validateUnknown } from "./validator";

export const MAX_BATCH_LINES = 500;

export function processBatch(inputText: string): BatchResponse {
  const rawLines = inputText.split(/\r?\n/);
  const results: IdentifierResult[] = [];
  const seenNormalized = new Map<string, number>();

  let skippedEmptyLines = 0;
  let valid = 0;
  let validWithWarnings = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let unknown = 0;
  let duplicates = 0;
  let truncatedCount = 0;
  let nonEmptySeen = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const lineNumber = i + 1;

    if (!rawLine.trim()) {
      skippedEmptyLines++;
      continue;
    }

    nonEmptySeen++;
    if (nonEmptySeen > MAX_BATCH_LINES) {
      truncatedCount++;
      continue;
    }

    const norm = normalizeIdentifier(rawLine);
    const classification = classifyIdentifier(norm.normalized);
    const entityType = classification.entityType;

    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [...norm.warnings];
    let decoded = null;

    if (entityType === "COMPANY") {
      const res = validateCin(norm.normalized);
      errors.push(...res.errors);
      warnings.push(...res.warnings);
      if (errors.length === 0) {
        decoded = decodeCin(norm.normalized);
      }
    } else if (entityType === "LLP") {
      const res = validateLlpin(norm.normalized);
      errors.push(...res.errors);
      warnings.push(...res.warnings);
      if (errors.length === 0) {
        decoded = decodeLlpin(norm.normalized);
      }
    } else {
      errors.push(...validateUnknown(norm.normalized, classification.hint));
    }

    let isDuplicate = false;
    let firstSeenLine: number | null = null;
    if (seenNormalized.has(norm.normalized)) {
      isDuplicate = true;
      firstSeenLine = seenNormalized.get(norm.normalized) ?? null;
      duplicates++;
      warnings.push({
        code: "DUPLICATE_IN_BATCH",
        severity: "WARNING",
        message: `Duplicate identifier (first appeared on line ${firstSeenLine}).`,
      });
    } else {
      seenNormalized.set(norm.normalized, lineNumber);
    }

    const hasRealWarnings = warnings.some((w) => w.severity === "WARNING");
    let structuralStatus: StructuralStatus;
    if (errors.length > 0) {
      structuralStatus = "INVALID";
      invalid++;
    } else if (hasRealWarnings) {
      structuralStatus = "VALID_WITH_WARNINGS";
      validWithWarnings++;
    } else {
      structuralStatus = "VALID";
      valid++;
    }

    if (entityType === "COMPANY") companies++;
    else if (entityType === "LLP") llps++;
    else unknown++;

    results.push({
      lineNumber,
      rawInput: rawLine,
      normalizedInput: norm.normalized,
      entityType,
      structuralStatus,
      registryStatus: "UNVERIFIED",
      isDuplicate,
      firstSeenLine,
      errors,
      warnings,
      decoded,
    });
  }

  return {
    summary: {
      totalProcessed: results.length,
      valid,
      validWithWarnings,
      invalid,
      companies,
      llps,
      unknown,
      duplicates,
      skippedEmptyLines,
      truncatedCount,
    },
    results,
    datasetVersions: {
      stateCodes: STATE_CODES_VERSION,
      companyClasses: COMPANY_CLASSES_VERSION,
      nicCodes: NIC_CODES_VERSION,
    },
  };
}
