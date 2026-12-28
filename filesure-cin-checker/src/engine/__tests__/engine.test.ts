import { describe, expect, it } from "vitest";
import { escapeCsvCell } from "../../App";
import { MAX_BATCH_LINES, processBatch } from "../batchProcessor";

describe("Input handling & batch processing", () => {
  it("handles empty and whitespace-only input cleanly", () => {
    const res = processBatch("   \n\t\n  ");
    expect(res.summary.totalProcessed).toBe(0);
    expect(res.summary.skippedEmptyLines).toBe(3);
    expect(res.results).toHaveLength(0);
  });

  it("trims leading/trailing spaces and normalizes lowercase with INFO notes", () => {
    const res = processBatch("  u62011ka2024ptc123456  ");
    expect(res.results[0].normalizedInput).toBe("U62011KA2024PTC123456");
    expect(res.results[0].structuralStatus).toBe("VALID");
    expect(res.results[0].warnings.map((w) => w.code)).toContain(
      "WHITESPACE_TRIMMED",
    );
    expect(res.results[0].warnings.map((w) => w.code)).toContain(
      "CASE_NORMALIZED",
    );
  });

  it("flags internal spaces and multiple identifiers on one line (space, comma, semicolon)", () => {
    const spacedCin = processBatch("L17110 MH 1973 PLC 019786");
    expect(spacedCin.results[0].structuralStatus).toBe("INVALID");
    expect(spacedCin.results[0].errors[0].code).toBe("CIN_INTERNAL_WHITESPACE");

    const multiSpace = processBatch("AAA-1234 BBB-5678");
    expect(multiSpace.results[0].structuralStatus).toBe("INVALID");
    expect(multiSpace.results[0].errors[0].message).toMatch(
      /2 identifiers on the same line/i,
    );

    const multiComma = processBatch("L17110MH1973PLC019786, L85110KA1981PLC013115");
    expect(multiComma.results[0].structuralStatus).toBe("INVALID");
    expect(multiComma.results[0].errors[0].message).toMatch(
      /2 identifiers on the same line/i,
    );

    const multiSemi = processBatch("AAA-1234;BBB-5678");
    expect(multiSemi.results[0].structuralStatus).toBe("INVALID");
    expect(multiSemi.results[0].errors[0].message).toMatch(
      /2 identifiers on the same line/i,
    );
  });

  it("strips invisible zero-width formatting characters with an INFO note", () => {
    const res = processBatch("\u200BL17110MH1973PLC019786\uFEFF");
    expect(res.results[0].normalizedInput).toBe("L17110MH1973PLC019786");
    expect(res.results[0].structuralStatus).toBe("VALID");
    expect(res.results[0].warnings.map((w) => w.code)).toContain(
      "INVISIBLE_CHARS_REMOVED",
    );
  });

  it("counts duplicate invalid identifiers without inflating validWithWarnings", () => {
    const res = processBatch("F01234\nF01234");
    expect(res.summary.duplicates).toBe(1);
    expect(res.summary.invalid).toBe(2);
    expect(res.summary.validWithWarnings).toBe(0);
  });

  it("detects duplicates across normalized forms and preserves accurate summary counts", () => {
    const input = [
      "L17110MH1973PLC019786",
      "",
      "l17110mh1973plc019786",
      "AAA-1234",
      "aaa1234",
      "INVALID_ID",
    ].join("\n");

    const res = processBatch(input);
    expect(res.summary.totalProcessed).toBe(5);
    expect(res.summary.skippedEmptyLines).toBe(1);
    expect(res.summary.duplicates).toBe(2);
    expect(
      res.summary.valid + res.summary.validWithWarnings + res.summary.invalid,
    ).toBe(res.summary.totalProcessed);
    expect(res.results[1].isDuplicate).toBe(true);
    expect(res.results[1].firstSeenLine).toBe(1);
  });

  it("tracks truncatedCount when batch exceeds MAX_BATCH_LINES", () => {
    const lines = Array.from(
      { length: MAX_BATCH_LINES + 15 },
      (_, i) => `U62011KA2024PTC${String(i + 1).padStart(6, "0")}`,
    ).join("\n");

    const res = processBatch(lines);
    expect(res.summary.totalProcessed).toBe(MAX_BATCH_LINES);
    expect(res.summary.truncatedCount).toBe(15);
  });
});

describe("CIN validation & decoding", () => {
  it("decodes Reliance Industries (1973) using NIC-2004 textiles without false NIC-2008 paper match", () => {
    const res = processBatch("L17110MH1973PLC019786");
    const r = res.results[0];
    expect(r.structuralStatus).toBe("VALID");
    expect(r.registryStatus).toBe("UNVERIFIED");
    expect(r.decoded?.nic?.primaryRevision).toBe("NIC-2004");
    expect(r.decoded?.nic?.primaryDescription).toMatch(/textile/i);
    expect(r.decoded?.state?.isMultiRoc).toBe(true);
  });

  it("catches Excel leading-zero stripping in registration number and NIC code", () => {
    const res1 = processBatch("U62011KA2024PTC12345");
    expect(res1.results[0].errors[0].code).toBe(
      "CIN_LIKELY_EXCEL_LEADING_ZERO_STRIPPED",
    );

    const res2 = processBatch("U1110MH2020PTC123456");
    expect(res2.results[0].errors[0].code).toBe(
      "CIN_LIKELY_NIC_LEADING_ZERO_STRIPPED",
    );
  });

  it("rejects future incorporation years and warns on pre-1850 years", () => {
    const future = processBatch("U62011KA2099PTC123456");
    expect(future.results[0].structuralStatus).toBe("INVALID");
    expect(future.results[0].errors[0].code).toBe("FUTURE_INCORPORATION_YEAR");

    const old = processBatch("U62011KA1840PTC123456");
    expect(old.results[0].structuralStatus).toBe("VALID_WITH_WARNINGS");
    expect(old.results[0].warnings.map((w) => w.code)).toContain(
      "PRE_1850_INCORPORATION_YEAR",
    );
  });

  it("warns (does not hard-fail) on unknown state/class/NIC codes, zero serial, and suspicious L+PTC / OPC<2014", () => {
    const unknownCodes = processBatch("U99999ZZ2024XYZ000000");
    expect(unknownCodes.results[0].structuralStatus).toBe(
      "VALID_WITH_WARNINGS",
    );
    const codes = unknownCodes.results[0].warnings.map((w) => w.code);
    expect(codes).toContain("ZERO_SERIAL_NUMBER");
    expect(codes).toContain("UNKNOWN_NIC_CODE");
    expect(codes).toContain("UNKNOWN_STATE_CODE");
    expect(codes).toContain("UNKNOWN_CLASS_CODE");

    const suspicious = processBatch("L62011DL2010OPC000001");
    expect(suspicious.results[0].structuralStatus).toBe("VALID_WITH_WARNINGS");
    const susCodes = suspicious.results[0].warnings.map((w) => w.code);
    expect(susCodes).toContain("ANOMALOUS_LISTING_CLASS");
    expect(susCodes).toContain("ANOMALOUS_OPC_YEAR");
  });

  it("reports all bad segments simultaneously on a 21-char alphanumeric malformed CIN", () => {
    const res = processBatch("X12A4512ABCD123ABCDEF");
    expect(res.results[0].entityType).toBe("COMPANY");
    expect(res.results[0].errors.length).toBeGreaterThanOrEqual(4);
  });

  it("detects mistakenly pasted FCRN and DIN identifiers", () => {
    const res = processBatch("F01234\n12345678");
    expect(res.results[0].errors[0].message).toMatch(/FCRN/i);
    expect(res.results[1].errors[0].message).toMatch(/DIN/i);
  });
});

describe("LLPIN validation & decoding", () => {
  it("validates canonical LLPIN and normalizes unhyphenated LLPIN with warning", () => {
    const res = processBatch("AAA-1234\nAAB5678");
    expect(res.results[0].structuralStatus).toBe("VALID");
    expect(res.results[0].decoded?.state).toBeUndefined();
    expect(res.results[0].decoded?.incorporationYear).toBeUndefined();

    expect(res.results[1].structuralStatus).toBe("VALID_WITH_WARNINGS");
    expect(res.results[1].normalizedInput).toBe("AAB-5678");
    expect(res.results[1].warnings.map((w) => w.code)).toContain(
      "LLPIN_HYPHEN_NORMALIZED",
    );
  });

  it("warns on 0000 serial and gives segment-level errors for malformed LLPINs", () => {
    const zero = processBatch("AAA-0000");
    expect(zero.results[0].structuralStatus).toBe("VALID_WITH_WARNINGS");
    expect(zero.results[0].warnings.map((w) => w.code)).toContain(
      "ZERO_SERIAL_NUMBER",
    );

    const badPrefix = processBatch("12A-1234");
    expect(badPrefix.results[0].errors[0].code).toBe("LLPIN_INVALID_PREFIX");

    const badSuffix = processBatch("AAA-12AB");
    expect(badSuffix.results[0].errors[0].code).toBe("LLPIN_INVALID_SUFFIX");

    const doubleHyphen = processBatch("AAA--1234");
    expect(doubleHyphen.results[0].errors[0].code).toBe(
      "LLPIN_MULTIPLE_HYPHENS",
    );

    const badLength = processBatch("AAA12345");
    expect(badLength.results[0].errors[0].code).toBe("LLPIN_INVALID_LENGTH");
  });
});

describe("CSV export sanitization", () => {
  it("neutralizes spreadsheet formula prefixes", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+1234")).toBe("'+1234");
    expect(escapeCsvCell("\t=1+1")).toBe("'\t=1+1");
    expect(escapeCsvCell("\r@foo")).toBe("\"'\\r@foo\"".replace("\\r", "\r"));
    expect(escapeCsvCell("plain,text")).toBe('"plain,text"');
  });
});
