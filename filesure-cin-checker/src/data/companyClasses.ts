export interface CompanyClassRecord {
  label: string;
  description: string;
  status: "active" | "active_rare" | "historical_rare";
  officiallyDocumented: boolean;
  note?: string;
}

export const COMPANY_CLASSES_VERSION = "2026.12-v1";

export const COMPANY_CLASSES: Record<string, CompanyClassRecord> = {
  PTC: {
    label: "Private Limited Company",
    description:
      "Private company limited by shares (Companies Act, 2013 Sec. 2(68)). Also used by private Producer Companies.",
    status: "active",
    officiallyDocumented: true,
  },
  PLC: {
    label: "Public Limited Company",
    description:
      "Public company limited by shares (Sec. 2(71)). Also used by Nidhi and public Producer Companies.",
    status: "active",
    officiallyDocumented: true,
  },
  OPC: {
    label: "One Person Company",
    description:
      "Private company with a single member (Sec. 2(62)), introduced under Companies Act, 2013.",
    status: "active",
    officiallyDocumented: true,
  },
  NPL: {
    label: "Not-for-Profit License Company (Section 8)",
    description:
      "Licensed charitable/non-profit company under Section 8 (formerly Section 25 of the 1956 Act).",
    status: "active",
    officiallyDocumented: true,
  },
  GOI: {
    label: "Government of India Company",
    description:
      "Central Government-owned company (>=51% paid-up share capital held by Central Government).",
    status: "active",
    officiallyDocumented: true,
  },
  SGC: {
    label: "State Government Company",
    description:
      "State Government-owned company (>=51% paid-up share capital held by State Government).",
    status: "active",
    officiallyDocumented: true,
  },
  FTC: {
    label: "Subsidiary of a Foreign Company",
    description:
      "Private limited company incorporated as a subsidiary of a foreign body corporate.",
    status: "active",
    officiallyDocumented: false,
    note: "Widely observed in MCA master data; newer foreign subsidiaries frequently receive PTC.",
  },
  FLC: {
    label: "Financial Lease Company / Foreign Subsidiary (Public)",
    description: "Rare/historical public company classification.",
    status: "historical_rare",
    officiallyDocumented: false,
    note: "Secondary practice guides conflict on exact expansion (Financial Lease Company vs. Public subsidiary of a foreign company).",
  },
  GAP: {
    label: "Public Company Limited by Guarantee / Association",
    description: "Public company limited by guarantee or trade association.",
    status: "historical_rare",
    officiallyDocumented: false,
    note: "Exact expansion varies between 'General Association Public' and 'Guarantee and Association Public'.",
  },
  GAT: {
    label: "Private Company Limited by Guarantee / Association",
    description: "Private company limited by guarantee or trade association.",
    status: "historical_rare",
    officiallyDocumented: false,
    note: "Exact expansion varies between 'General Association Private' and 'Guarantee and Association Private'.",
  },
  ULL: {
    label: "Public Company with Unlimited Liability",
    description: "Public company where members have unlimited liability.",
    status: "active_rare",
    officiallyDocumented: false,
  },
  ULT: {
    label: "Private Company with Unlimited Liability",
    description: "Private company where members have unlimited liability.",
    status: "active_rare",
    officiallyDocumented: false,
  },
};
