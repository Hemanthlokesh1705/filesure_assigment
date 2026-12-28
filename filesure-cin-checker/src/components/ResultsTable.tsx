import { Fragment, useState } from "react";
import { IdentifierResult } from "../types/domain";
import { ResultCard } from "./ResultCard";

interface ResultsTableProps {
  items: IdentifierResult[];
}

const STATUS_SHORT = {
  VALID: { label: "Valid", className: "badge-valid" },
  VALID_WITH_WARNINGS: { label: "Warning", className: "badge-warn" },
  INVALID: { label: "Invalid", className: "badge-invalid" },
} as const;

export function ResultsTable({ items }: ResultsTableProps) {
  const [expandedLine, setExpandedLine] = useState<number | null>(null);

  const toggleRow = (lineNumber: number) => {
    setExpandedLine((prev) => (prev === lineNumber ? null : lineNumber));
  };

  return (
    <div className="fs-table-card">
      <div className="fs-table-scroll">
        <table className="fs-table">
          <thead>
            <tr>
              <th className="col-line">#</th>
              <th>Identifier</th>
              <th className="col-type">Type</th>
              <th className="col-status">Status</th>
              <th>State / Year</th>
              <th>Summary</th>
              <th className="col-action">Details</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const status = STATUS_SHORT[item.structuralStatus];
              const isOpen = expandedLine === item.lineNumber;
              const displayId = item.normalizedInput || item.rawInput;
              const warningCount = item.warnings.filter(
                (w) => w.severity === "WARNING",
              ).length;
              const issueSummary =
                item.errors.length > 0
                  ? item.errors[0].message
                  : warningCount > 0
                    ? item.warnings.find((w) => w.severity === "WARNING")
                        ?.message
                    : item.decoded?.companyClass?.label ?? "OK";
              const stateYear =
                item.entityType === "COMPANY" && item.decoded
                  ? `${item.decoded.state?.code ?? "—"} · ${item.decoded.incorporationYear ?? "—"}`
                  : "—";

              return (
                <Fragment key={`${item.lineNumber}-${item.rawInput}`}>
                  <tr
                    className={`fs-tr status-${item.structuralStatus.toLowerCase()} ${isOpen ? "is-open" : ""}`}
                    onClick={() => toggleRow(item.lineNumber)}
                  >
                    <td className="col-line fs-mono-cell">
                      {item.lineNumber}
                    </td>
                    <td>
                      <code className="fs-table-id">{displayId}</code>
                      {item.isDuplicate && (
                        <span className="fs-table-dup">
                          dup #{item.firstSeenLine}
                        </span>
                      )}
                    </td>
                    <td className="col-type">{item.entityType}</td>
                    <td className="col-status">
                      <span className={`fs-status-badge ${status.className}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="fs-table-meta">{stateYear}</td>
                    <td className="fs-table-summary" title={issueSummary}>
                      {issueSummary}
                    </td>
                    <td className="col-action">
                      <button
                        type="button"
                        className="fs-copy-btn"
                        aria-expanded={isOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRow(item.lineNumber);
                        }}
                      >
                        {isOpen ? "Hide" : "View"}
                      </button>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="fs-tr-detail">
                      <td colSpan={7}>
                        <ResultCard item={item} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
