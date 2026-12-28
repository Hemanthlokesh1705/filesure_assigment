import { COMPANY_CLASSES } from "../data/companyClasses";
import { lookupNicCode } from "../data/nicCodes";
import { STATE_CODES } from "../data/stateCodes";
import { ValidationIssue } from "../types/domain";

const EXCEL_TRUNCATED_SERIAL_RE = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{5}$/;
const EXCEL_TRUNCATED_NIC_RE = /^[LU]\d{4}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
const ALPHANUMERIC_RE = /^[A-Z0-9]+$/;
const DIGITS_RE = /^\d+$/;
const ALPHA_RE = /^[A-Z]+$/;
const LLPIN_ALLOWED_CHARS_RE = /^[A-Z0-9-]+$/;

export function validateCin(normalized: string): {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
} {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (/\s/.test(normalized)) {
    errors.push({
      code: "CIN_INTERNAL_WHITESPACE",
      severity: "ERROR",
      field: "format",
      message:
        "A CIN cannot contain internal spaces. Remove spaces inside the identifier.",
    });
    return { errors, warnings };
  }

  if (normalized.length === 20 && EXCEL_TRUNCATED_SERIAL_RE.test(normalized)) {
    errors.push({
      code: "CIN_LIKELY_EXCEL_LEADING_ZERO_STRIPPED",
      severity: "ERROR",
      field: "registration_number",
      message:
        "Expected 21 characters, got 20. The trailing ROC registration number has 5 digits instead of 6 — a leading zero may have been stripped by Excel/CSV.",
    });
    return { errors, warnings };
  }

  if (normalized.length === 20 && EXCEL_TRUNCATED_NIC_RE.test(normalized)) {
    errors.push({
      code: "CIN_LIKELY_NIC_LEADING_ZERO_STRIPPED",
      severity: "ERROR",
      field: "nic_code",
      message:
        "Expected 21 characters, got 20. The NIC activity code has 4 digits instead of 5 — a leading zero may have been dropped.",
    });
    return { errors, warnings };
  }

  if (normalized.length !== 21) {
    errors.push({
      code: "CIN_INVALID_LENGTH",
      severity: "ERROR",
      field: "length",
      message: `A CIN must be exactly 21 characters (received ${normalized.length}).`,
    });
    return { errors, warnings };
  }

  if (!ALPHANUMERIC_RE.test(normalized)) {
    errors.push({
      code: "CIN_INVALID_CHARACTERS",
      severity: "ERROR",
      field: "format",
      message:
        "A CIN must contain only uppercase letters (A–Z) and digits (0–9) with no spaces, hyphens, or symbols.",
    });
    return { errors, warnings };
  }

  const listing = normalized[0];
  const nic = normalized.slice(1, 6);
  const state = normalized.slice(6, 8);
  const yearStr = normalized.slice(8, 12);
  const compClass = normalized.slice(12, 15);
  const serial = normalized.slice(15, 21);

  if (listing !== "L" && listing !== "U") {
    errors.push({
      code: "CIN_INVALID_LISTING_STATUS",
      severity: "ERROR",
      field: "listing_status",
      message: `Position 1 must be 'L' (Listed) or 'U' (Unlisted), found '${listing}'.`,
    });
  }

  if (!DIGITS_RE.test(nic)) {
    errors.push({
      code: "CIN_INVALID_NIC_FORMAT",
      severity: "ERROR",
      field: "nic_code",
      message: `Positions 2–6 (NIC code) must be 5 digits, found '${nic}'.`,
    });
  }

  if (!ALPHA_RE.test(state)) {
    errors.push({
      code: "CIN_INVALID_STATE_FORMAT",
      severity: "ERROR",
      field: "state_code",
      message: `Positions 7–8 (State/UT code) must be 2 letters, found '${state}'.`,
    });
  }

  if (!DIGITS_RE.test(yearStr)) {
    errors.push({
      code: "CIN_INVALID_YEAR_FORMAT",
      severity: "ERROR",
      field: "incorporation_year",
      message: `Positions 9–12 (Incorporation Year) must be 4 digits, found '${yearStr}'.`,
    });
  }

  if (!ALPHA_RE.test(compClass)) {
    errors.push({
      code: "CIN_INVALID_CLASS_FORMAT",
      severity: "ERROR",
      field: "company_class",
      message: `Positions 13–15 (Company Class) must be 3 letters, found '${compClass}'.`,
    });
  }

  if (!DIGITS_RE.test(serial)) {
    errors.push({
      code: "CIN_INVALID_SERIAL_FORMAT",
      severity: "ERROR",
      field: "registration_number",
      message: `Positions 16–21 (ROC Registration Number) must be 6 digits, found '${serial}'.`,
    });
  }

  if (errors.length > 0) {
    return { errors, warnings };
  }

  // Semantic & domain checks
  const year = parseInt(yearStr, 10);
  const currentYear = new Date().getFullYear();

  if (year > currentYear) {
    errors.push({
      code: "FUTURE_INCORPORATION_YEAR",
      severity: "ERROR",
      field: "incorporation_year",
      message: `Incorporation year ${year} cannot be in the future (current year: ${currentYear}).`,
    });
  } else if (year < 1850) {
    warnings.push({
      code: "PRE_1850_INCORPORATION_YEAR",
      severity: "WARNING",
      field: "incorporation_year",
      message: `Incorporation year ${year} predates India's Joint Stock Companies Act (1850). Verify against MCA master data.`,
    });
  }

  if (serial === "000000") {
    warnings.push({
      code: "ZERO_SERIAL_NUMBER",
      severity: "WARNING",
      field: "registration_number",
      message:
        "Registration number is '000000'. Standard MCA sequences start at 000001; verify against MCA master data.",
    });
  }

  if (nic === "00000") {
    warnings.push({
      code: "ZERO_NIC_CODE",
      severity: "WARNING",
      field: "nic_code",
      message: "NIC code '00000' is non-standard in modern incorporations.",
    });
  } else if (Object.keys(lookupNicCode(nic)).length === 0) {
    warnings.push({
      code: "UNKNOWN_NIC_CODE",
      severity: "WARNING",
      field: "nic_code",
      message: `NIC code '${nic}' is not in the bundled NIC subset. It may be a valid MoSPI NIC-2008/2004 or legacy code; structural validity is preserved.`,
    });
  }

  const stateInfo = STATE_CODES[state];
  if (!stateInfo) {
    warnings.push({
      code: "UNKNOWN_STATE_CODE",
      severity: "WARNING",
      field: "state_code",
      message: `State/jurisdiction code '${state}' is not in the known MCA table. Verify against MCA master data.`,
    });
  } else if (stateInfo.confidence === "empirical_unverified") {
    warnings.push({
      code: "UNVERIFIED_STATE_ALIAS",
      severity: "WARNING",
      field: "state_code",
      message: `Code '${state}' is mapped to ${stateInfo.name} as an empirical/unverified alias. Confirm against official MCA master data.`,
    });
  }

  if (!COMPANY_CLASSES[compClass]) {
    warnings.push({
      code: "UNKNOWN_CLASS_CODE",
      severity: "WARNING",
      field: "company_class",
      message: `Company classification code '${compClass}' is not in the standard 12-code MCA table.`,
    });
  }

  if (listing === "L" && (compClass === "PTC" || compClass === "OPC")) {
    warnings.push({
      code: "ANOMALOUS_LISTING_CLASS",
      severity: "WARNING",
      field: "listing_status",
      message: `Listed ('L') paired with '${compClass}' is legally anomalous. Private companies/OPCs cannot list equity, and Rule 2A of the Companies (Specification of Definitions Details) Rules, 2014 (eff. 1 April 2021) excludes debt-listed private companies from listed status, though legacy pre-2021 records may still carry 'L'.`,
    });
  }

  if (compClass === "OPC" && year < 2014) {
    warnings.push({
      code: "ANOMALOUS_OPC_YEAR",
      severity: "WARNING",
      field: "company_class",
      message: `OPC was introduced under Companies Act, 2013 (effective April 2014), but year is ${year}. Only possible if an older private company converted to an OPC.`,
    });
  }

  return { errors, warnings };
}

export function validateLlpin(normalized: string): {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
} {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (/\s/.test(normalized)) {
    errors.push({
      code: "LLPIN_INTERNAL_WHITESPACE",
      severity: "ERROR",
      field: "format",
      message:
        "An LLPIN cannot contain spaces. Use canonical format AAA-1234 (or AAA1234).",
    });
    return { errors, warnings };
  }

  if (!LLPIN_ALLOWED_CHARS_RE.test(normalized)) {
    errors.push({
      code: "LLPIN_INVALID_CHARACTERS",
      severity: "ERROR",
      field: "format",
      message:
        "An LLPIN can only contain uppercase letters (A–Z), digits (0–9), and a single hyphen (e.g., AAA-1234).",
    });
    return { errors, warnings };
  }

  const hyphenParts = normalized.split("-");
  if (hyphenParts.length > 2) {
    errors.push({
      code: "LLPIN_MULTIPLE_HYPHENS",
      severity: "ERROR",
      field: "format",
      message:
        "An LLPIN can contain at most one hyphen between the 3 letters and 4 digits (e.g., AAA-1234).",
    });
    return { errors, warnings };
  }

  if (hyphenParts.length === 2) {
    const [prefix, suffix] = hyphenParts;
    if (prefix.length !== 3 || !ALPHA_RE.test(prefix)) {
      errors.push({
        code: "LLPIN_INVALID_PREFIX",
        severity: "ERROR",
        field: "prefix",
        message: `The segment before the hyphen must be exactly 3 uppercase letters (A–Z), found '${prefix}'.`,
      });
    }
    if (suffix.length !== 4 || !DIGITS_RE.test(suffix)) {
      errors.push({
        code: "LLPIN_INVALID_SUFFIX",
        severity: "ERROR",
        field: "registration_number",
        message: `The segment after the hyphen must be exactly 4 digits (0–9), found '${suffix}'.`,
      });
    }
    if (errors.length > 0) {
      return { errors, warnings };
    }
    if (suffix === "0000") {
      warnings.push({
        code: "ZERO_SERIAL_NUMBER",
        severity: "WARNING",
        field: "registration_number",
        message:
          "LLPIN numeric suffix is '0000'. Standard consecutive series starts at AAA-0001; verify against MCA master data.",
      });
    }
    return { errors, warnings };
  }

  // Unhyphenated malformed LLPIN (valid unhyphenated inputs were already normalized to AAA-1234)
  if (normalized.length !== 7) {
    errors.push({
      code: "LLPIN_INVALID_LENGTH",
      severity: "ERROR",
      field: "length",
      message: `An LLPIN must be 7 alphanumeric characters (or 8 with a hyphen, e.g., AAA-1234); received ${normalized.length}.`,
    });
    return { errors, warnings };
  }

  const prefix = normalized.slice(0, 3);
  const suffix = normalized.slice(3);
  if (!ALPHA_RE.test(prefix)) {
    errors.push({
      code: "LLPIN_INVALID_PREFIX",
      severity: "ERROR",
      field: "prefix",
      message: `Positions 1–3 of an LLPIN must be 3 letters (A–Z), found '${prefix}'.`,
    });
  }
  if (!DIGITS_RE.test(suffix)) {
    errors.push({
      code: "LLPIN_INVALID_SUFFIX",
      severity: "ERROR",
      field: "registration_number",
      message: `Positions 4–7 of an LLPIN must be 4 digits (0–9), found '${suffix}'.`,
    });
  }

  return { errors, warnings };
}

export function validateUnknown(
  normalized: string,
  hint?: string,
): ValidationIssue[] {
  return [
    {
      code: "UNRECOGNIZED_IDENTIFIER_FORMAT",
      severity: "ERROR",
      field: "format",
      message:
        hint ??
        `Unrecognized identifier format (length ${normalized.length}). Expected a 21-character CIN (e.g., L17110MH1973PLC019786) or 7-character LLPIN (8 with hyphen, e.g., AAA-1234).`,
    },
  ];
}
