import { useState } from "react";
import { IdentifierResult } from "../types/domain";

interface ResultCardProps {
  item: IdentifierResult;
}

const STATUS_META = {
  VALID: { label: "Structurally Valid", className: "badge-valid" },
  VALID_WITH_WARNINGS: {
    label: "Valid with Warnings",
    className: "badge-warn",
  },
  INVALID: { label: "Invalid", className: "badge-invalid" },
} as const;

const SEGMENT_TONES = [
  "seg-listing",
  "seg-nic",
  "seg-state",
  "seg-year",
  "seg-class",
  "seg-serial",
] as const;

const SEGMENT_SHORT_LABELS: Record<string, string> = {
  "Listing Status": "Listing",
  "NIC Industry Code": "NIC Code",
  "State / UT Code": "State / UT",
  "Incorporation Year": "Year",
  "Company Class": "Class",
  "ROC Registration No.": "Reg. No.",
};

export function ResultCard({ item }: ResultCardProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const statusInfo = STATUS_META[item.structuralStatus];
  const entityLabel =
    item.entityType === "COMPANY"
      ? "Company (CIN)"
      : item.entityType === "LLP"
        ? "LLP (LLPIN)"
        : "Unknown Format";

  const displayId = item.normalizedInput || item.rawInput;
  const trimmedRaw = item.rawInput.trim();
  const wasNormalized =
    Boolean(item.normalizedInput) && trimmedRaw !== item.normalizedInput;

  const warningItems = item.warnings.filter((w) => w.severity === "WARNING");
  const infoItems = item.warnings.filter((w) => w.severity === "INFO");

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(displayId);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 1600);
  };

  return (
    <article
      className={`fs-result-card status-${item.structuralStatus.toLowerCase()}`}
    >
      <div className="fs-result-head">
        <div className="fs-result-id-group">
          <span className="fs-line-num" title={`Source line ${item.lineNumber}`}>
            #{item.lineNumber}
          </span>
          <code className="fs-id-code">{displayId}</code>
          <button
            type="button"
            className="fs-copy-btn"
            onClick={handleCopyId}
            aria-label={`Copy ${displayId}`}
            aria-live="polite"
          >
            {copyState === "copied"
              ? "Copied"
              : copyState === "failed"
                ? "Failed"
                : "Copy"}
          </button>
          <span className="fs-entity-pill">{entityLabel}</span>
          {item.isDuplicate && (
            <span className="fs-dup-pill">
              Duplicate of #{item.firstSeenLine}
            </span>
          )}
        </div>

        <div className="fs-badge-group">
          <span className={`fs-status-badge ${statusInfo.className}`}>
            {statusInfo.label}
          </span>
          <span
            className="fs-registry-badge"
            title="No live MCA registry lookup performed"
          >
            MCA: Unverified
          </span>
        </div>
      </div>

      {wasNormalized && (
        <p className="fs-raw-diff">
          Normalized from <code>{trimmedRaw}</code>
        </p>
      )}

      {item.errors.length > 0 && (
        <ul className="fs-issue-list fs-issue-errors" role="list">
          {item.errors.map((err, idx) => (
            <li key={`${err.code}-${idx}`}>
              <strong>Error:</strong> {err.message}
            </li>
          ))}
        </ul>
      )}

      {warningItems.length > 0 && (
        <ul className="fs-issue-list fs-issue-warnings" role="list">
          {warningItems.map((warn, idx) => (
            <li key={`${warn.code}-${idx}`}>
              <strong>Warning:</strong> {warn.message}
            </li>
          ))}
        </ul>
      )}

      {infoItems.length > 0 && (
        <ul className="fs-issue-list fs-issue-info" role="list">
          {infoItems.map((info, idx) => (
            <li key={`${info.code}-${idx}`}>
              <strong>Note:</strong> {info.message}
            </li>
          ))}
        </ul>
      )}

      {item.decoded && item.entityType === "COMPANY" && (
        <div className="fs-decoded-body">
          {item.decoded.segments.length > 0 && (
            <div
              className="fs-segments-bar"
              aria-label="CIN character-by-character segment breakdown"
            >
              {item.decoded.segments.map((seg, idx) => (
                <div
                  key={seg.name}
                  className={`fs-segment ${SEGMENT_TONES[idx] ?? ""}`}
                  title={`${seg.name} (pos ${seg.positions}): ${seg.meaning}`}
                >
                  <span className="fs-seg-value">{seg.value}</span>
                  <span className="fs-seg-label">
                    {SEGMENT_SHORT_LABELS[seg.name] ?? seg.name}
                  </span>
                  <span className="fs-seg-pos">Pos {seg.positions}</span>
                </div>
              ))}
            </div>
          )}

          <dl className="fs-facts-grid">
            <div>
              <dt>Listing Status</dt>
              <dd>{item.decoded.listingStatus}</dd>
            </div>
            <div>
              <dt>State / UT</dt>
              <dd>
                {item.decoded.state?.stateName ?? "Unknown"} (
                {item.decoded.state?.code})
              </dd>
            </div>
            <div>
              <dt>Incorporation Year</dt>
              <dd>{item.decoded.incorporationYear}</dd>
            </div>
            <div>
              <dt>Company Class</dt>
              <dd>
                {item.decoded.companyClass?.label ?? "Unknown"} (
                {item.decoded.companyClass?.code})
              </dd>
            </div>
            <div>
              <dt>ROC Reg. No.</dt>
              <dd className="fs-mono">{item.decoded.registrationNumber}</dd>
            </div>
            <div className="fs-fact-wide-mobile">
              <dt>NIC Industry ({item.decoded.nic?.code})</dt>
              <dd>
                {item.decoded.nic?.primaryDescription
                  ? `${item.decoded.nic.primaryDescription} [${item.decoded.nic.primaryRevision}]`
                  : "Not in bundled NIC subset"}
              </dd>
            </div>
          </dl>

          <div className="fs-meta-notes">
            {item.decoded.state &&
              item.decoded.state.possibleRocs.length > 0 && (
                <p>
                  <strong>Possible ROC Jurisdiction(s):</strong>{" "}
                  {item.decoded.state.possibleRocs.join(" · ")}
                  {item.decoded.state.note
                    ? ` — ${item.decoded.state.note}`
                    : ""}
                </p>
              )}
            {item.decoded.companyClass?.note && (
              <p>
                <strong>Classification Note:</strong>{" "}
                {item.decoded.companyClass.note}
              </p>
            )}
            {item.decoded.nic?.isAmbiguous && (
              <p>
                <strong>NIC Revision Ambiguity:</strong>{" "}
                {Object.entries(item.decoded.nic.alternateMatches)
                  .map(([rev, desc]) => `${rev}: ${desc}`)
                  .join(" | ")}
              </p>
            )}
            <p className="fs-muted-note">
              <strong>Requires MCA Master Data:</strong>{" "}
              {item.decoded.notEncodedFields.join(", ")}.
            </p>
          </div>
        </div>
      )}

      {item.decoded && item.entityType === "LLP" && (
        <div className="fs-decoded-body">
          <dl className="fs-facts-grid is-llp">
            <div>
              <dt>Entity Type</dt>
              <dd>Indian Limited Liability Partnership (LLP)</dd>
            </div>
            <div>
              <dt>Canonical LLPIN</dt>
              <dd className="fs-mono">{item.decoded.registrationNumber}</dd>
            </div>
            <div>
              <dt>Listing Status</dt>
              <dd>{item.decoded.listingStatus}</dd>
            </div>
            <div>
              <dt>State / Year / Industry</dt>
              <dd className="fs-not-encoded">Not encoded in LLPIN</dd>
            </div>
          </dl>
          <div className="fs-meta-notes">
            <p className="fs-muted-note">
              An LLPIN is a sequential serial key (LLP Rules, 2009 Rule 14(2))
              and encodes no state, year, or industry metadata. Verify legal
              name, state, incorporation date, and active status on MCA Master
              Data.
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
