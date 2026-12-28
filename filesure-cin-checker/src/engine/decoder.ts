import { COMPANY_CLASSES } from "../data/companyClasses";
import { lookupNicCode } from "../data/nicCodes";
import { STATE_CODES } from "../data/stateCodes";
import { DecodedFields } from "../types/domain";

export function decodeCin(normalized: string): DecodedFields {
  const listing = normalized[0];
  const nicCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const year = parseInt(normalized.slice(8, 12), 10);
  const classCode = normalized.slice(12, 15);
  const serial = normalized.slice(15, 21);

  const listingStatus = listing === "L" ? "Listed" : "Unlisted";
  const listingNote =
    listing === "L"
      ? "Listed on a recognised Indian stock exchange per MCA master record (may lag behind actual listing/delisting until MCA CRF update)."
      : "Unlisted per MCA master record (may lag until MCA CRF update; under Rule 2A eff. 1 April 2021, certain debt-only listed companies are excluded from 'listed company' status).";

  const nicMatches = lookupNicCode(nicCode);
  let primaryRevision: string | null = null;
  let primaryDescription: string | null = null;
  const alternateMatches: Record<string, string> = {};

  if (nicMatches["NIC-2008"]) {
    primaryRevision = "NIC-2008";
    primaryDescription = nicMatches["NIC-2008"];
    for (const [k, v] of Object.entries(nicMatches)) {
      if (k !== "NIC-2008") alternateMatches[k] = v;
    }
  } else if (nicMatches["NIC-2004"]) {
    primaryRevision = "NIC-2004";
    primaryDescription = nicMatches["NIC-2004"];
    if (nicMatches["NIC-1998"])
      alternateMatches["NIC-1998"] = nicMatches["NIC-1998"];
  } else if (nicMatches["NIC-1998"]) {
    primaryRevision = "NIC-1998";
    primaryDescription = nicMatches["NIC-1998"];
  }

  const uniqueDescriptions = new Set(Object.values(nicMatches));
  const stateRecord = STATE_CODES[stateCode];
  const classRecord = COMPANY_CLASSES[classCode];

  return {
    entityType: "COMPANY",
    listingStatus,
    listingNote,
    nic: {
      code: nicCode,
      primaryDescription,
      primaryRevision,
      alternateMatches,
      isAmbiguous: uniqueDescriptions.size > 1,
      disclaimer:
        "CIN NIC codes reflect historical allotment and may differ from current actual business activity.",
    },
    state: stateRecord
      ? {
          code: stateCode,
          stateName: stateRecord.name,
          isMultiRoc: stateRecord.isMultiRoc,
          possibleRocs: stateRecord.rocs,
          confidence: stateRecord.confidence,
          note:
            stateRecord.note ??
            (stateRecord.isMultiRoc
              ? "Multi-ROC state (post-16 Feb 2026 restructuring). A CIN does not encode district or exact ROC office — verify via MCA master data."
              : undefined),
        }
      : {
          code: stateCode,
          stateName: null,
          isMultiRoc: null,
          possibleRocs: [],
          confidence: "unknown",
          note: "Code not found in local MCA state/jurisdiction table.",
        },
    incorporationYear: year,
    companyClass: classRecord
      ? {
          code: classCode,
          label: classRecord.label,
          description: classRecord.description,
          officiallyDocumented: classRecord.officiallyDocumented,
          note: classRecord.note,
        }
      : {
          code: classCode,
          label: null,
          note: "Code not found in standard 12-code MCA classification table.",
        },
    registrationNumber: serial,
    segments: [
      {
        name: "Listing Status",
        positions: "1",
        value: listing,
        meaning: listingStatus,
      },
      {
        name: "NIC Industry Code",
        positions: "2–6",
        value: nicCode,
        meaning: primaryDescription ?? "Not in local NIC table",
      },
      {
        name: "State / UT Code",
        positions: "7–8",
        value: stateCode,
        meaning: stateRecord?.name ?? "Unknown code",
      },
      {
        name: "Incorporation Year",
        positions: "9–12",
        value: String(year),
        meaning: String(year),
      },
      {
        name: "Company Class",
        positions: "13–15",
        value: classCode,
        meaning: classRecord?.label ?? "Unknown class",
      },
      {
        name: "ROC Registration No.",
        positions: "16–21",
        value: serial,
        meaning: "6-digit ROC serial number",
      },
    ],
    notEncodedFields: [
      "Legal Name",
      "Active / Struck-Off / Liquidation Status",
      "Exact Incorporation Date (DD-MM-YYYY)",
      "Registered Office Address",
      "Exact ROC Office (for multi-ROC states)",
    ],
  };
}

export function decodeLlpin(normalized: string): DecodedFields {
  return {
    entityType: "LLP",
    listingStatus: "Unlisted (LLPs cannot list)",
    listingNote:
      "Limited Liability Partnerships cannot list equity securities on stock exchanges.",
    registrationNumber: normalized,
    segments: [],
    notEncodedFields: [
      "State / UT (Not encoded in LLPIN — requires MCA lookup)",
      "ROC Jurisdiction (Not encoded in LLPIN — requires MCA lookup)",
      "Incorporation Year & Date (Not encoded in LLPIN — requires MCA lookup)",
      "Industry / NIC Code (Not encoded in LLPIN — requires MCA lookup)",
      "Legal Name & Operational Status (Requires MCA lookup)",
    ],
  };
}
