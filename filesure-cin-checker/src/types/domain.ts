export type EntityType = "COMPANY" | "LLP" | "UNKNOWN";

export type StructuralStatus = "VALID" | "VALID_WITH_WARNINGS" | "INVALID";

export type RegistryStatus = "UNVERIFIED";

export type IssueSeverity = "ERROR" | "WARNING" | "INFO";

export interface ValidationIssue {
  code: string;
  severity: IssueSeverity;
  field?: string;
  message: string;
}

export interface CinSegment {
  name: string;
  positions: string;
  value: string;
  meaning: string;
}

export interface NicDecodeInfo {
  code: string;
  primaryDescription: string | null;
  primaryRevision: string | null;
  alternateMatches: Record<string, string>;
  isAmbiguous: boolean;
  disclaimer: string;
}

export interface StateDecodeInfo {
  code: string;
  stateName: string | null;
  isMultiRoc: boolean | null;
  possibleRocs: string[];
  confidence: "verified" | "empirical_unverified" | "unknown";
  note?: string;
}

export interface ClassDecodeInfo {
  code: string;
  label: string | null;
  description?: string;
  officiallyDocumented?: boolean;
  note?: string;
}

export interface DecodedFields {
  entityType: EntityType;
  listingStatus: string | null;
  listingNote?: string;
  nic?: NicDecodeInfo;
  state?: StateDecodeInfo;
  incorporationYear?: number;
  companyClass?: ClassDecodeInfo;
  registrationNumber: string | null;
  segments: CinSegment[];
  notEncodedFields: string[];
}

export interface IdentifierResult {
  lineNumber: number;
  rawInput: string;
  normalizedInput: string;
  entityType: EntityType;
  structuralStatus: StructuralStatus;
  registryStatus: RegistryStatus;
  isDuplicate: boolean;
  firstSeenLine: number | null;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  decoded: DecodedFields | null;
}

export interface BatchSummary {
  totalProcessed: number;
  valid: number;
  validWithWarnings: number;
  invalid: number;
  companies: number;
  llps: number;
  unknown: number;
  duplicates: number;
  skippedEmptyLines: number;
  truncatedCount: number;
}

export interface BatchResponse {
  summary: BatchSummary;
  results: IdentifierResult[];
  datasetVersions: {
    stateCodes: string;
    companyClasses: string;
    nicCodes: string;
  };
}
