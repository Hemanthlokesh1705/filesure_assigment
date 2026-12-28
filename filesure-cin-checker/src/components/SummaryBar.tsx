import { useState } from "react";
import { BatchSummary, StructuralStatus } from "../types/domain";

export type FilterMode = "ALL" | StructuralStatus;
export type ViewMode = "cards" | "table";

interface SummaryStatsProps {
  summary: BatchSummary;
  filter: FilterMode;
  onFilterChange: (mode: FilterMode) => void;
}

export function SummaryStats({
  summary,
  filter,
  onFilterChange,
}: SummaryStatsProps) {
  const processedMetaParts = [
    `${summary.companies} Co`,
    `${summary.llps} LLP`,
  ];
  if (summary.unknown > 0) {
    processedMetaParts.push(`${summary.unknown} Other`);
  }
  if (summary.duplicates > 0) {
    processedMetaParts.push(`${summary.duplicates} dup`);
  }

  return (
    <div className="fs-summary-section">
      {summary.truncatedCount > 0 && (
        <div className="fs-truncation-banner" role="alert">
          <strong>Batch Limit Reached:</strong> Processed the first{" "}
          {summary.totalProcessed} identifiers and skipped{" "}
          {summary.truncatedCount} additional non-empty{" "}
          {summary.truncatedCount === 1 ? "line" : "lines"}.
        </div>
      )}

      <div className="fs-stat-grid" aria-label="Validation summary counts">
        <button
          type="button"
          className={`fs-stat-card ${filter === "ALL" ? "is-selected" : ""}`}
          aria-pressed={filter === "ALL"}
          onClick={() => onFilterChange("ALL")}
        >
          <span className="fs-stat-label">Processed</span>
          <strong className="fs-stat-value">{summary.totalProcessed}</strong>
          <span
            className="fs-stat-meta"
            title={`${summary.companies} Companies, ${summary.llps} LLPs, ${summary.unknown} Unknown, ${summary.duplicates} Duplicates`}
          >
            {processedMetaParts.join(" · ")}
          </span>
        </button>

        <button
          type="button"
          className={`fs-stat-card is-valid ${filter === "VALID" ? "is-selected" : ""}`}
          aria-pressed={filter === "VALID"}
          onClick={() => onFilterChange("VALID")}
        >
          <span className="fs-stat-label">Structurally Valid</span>
          <strong className="fs-stat-value">{summary.valid}</strong>
          <span className="fs-stat-meta">No warnings</span>
        </button>

        <button
          type="button"
          className={`fs-stat-card is-warn ${filter === "VALID_WITH_WARNINGS" ? "is-selected" : ""}`}
          aria-pressed={filter === "VALID_WITH_WARNINGS"}
          onClick={() => onFilterChange("VALID_WITH_WARNINGS")}
        >
          <span className="fs-stat-label">Valid with Warnings</span>
          <strong className="fs-stat-value">{summary.validWithWarnings}</strong>
          <span className="fs-stat-meta">Format or domain notes</span>
        </button>

        <button
          type="button"
          className={`fs-stat-card is-invalid ${filter === "INVALID" ? "is-selected" : ""}`}
          aria-pressed={filter === "INVALID"}
          onClick={() => onFilterChange("INVALID")}
        >
          <span className="fs-stat-label">Invalid</span>
          <strong className="fs-stat-value">{summary.invalid}</strong>
          <span className="fs-stat-meta">Syntax or domain error</span>
        </button>
      </div>
    </div>
  );
}

interface ResultsToolbarProps {
  summary: BatchSummary;
  filter: FilterMode;
  viewMode: ViewMode;
  searchQuery: string;
  filteredCount: number;
  isFiltered: boolean;
  onFilterChange: (mode: FilterMode) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onSearchChange: (value: string) => void;
  onExportCsv: () => void;
  onCopySummary: () => Promise<boolean>;
}

export function ResultsToolbar({
  summary,
  filter,
  viewMode,
  searchQuery,
  filteredCount,
  isFiltered,
  onFilterChange,
  onViewModeChange,
  onSearchChange,
  onExportCsv,
  onCopySummary,
}: ResultsToolbarProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  const tabs: { key: FilterMode; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: summary.totalProcessed },
    { key: "VALID", label: "Valid", count: summary.valid },
    {
      key: "VALID_WITH_WARNINGS",
      label: "Warnings",
      count: summary.validWithWarnings,
    },
    { key: "INVALID", label: "Invalid", count: summary.invalid },
  ];

  const handleCopy = async () => {
    const ok = await onCopySummary();
    setCopyState(ok ? "copied" : "failed");
    setTimeout(() => setCopyState("idle"), 2000);
  };

  return (
    <div className="fs-toolbar-sticky">
      <div className="fs-toolbar">
        <div className="fs-toolbar-left">
          <div
            className="fs-tabs"
            role="tablist"
            aria-label="Filter results by status"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={filter === tab.key}
                className={`fs-tab ${filter === tab.key ? "is-active" : ""}`}
                onClick={() => onFilterChange(tab.key)}
              >
                {tab.label} <span className="fs-tab-count">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="fs-search-wrap">
            <label htmlFor="result-search" className="fs-sr-only">
              Search results
            </label>
            <input
              id="result-search"
              type="search"
              className="fs-search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search ID, state, class, NIC, or error…"
            />
          </div>
        </div>

        <div className="fs-toolbar-actions">
          <div
            className="fs-view-toggle"
            role="group"
            aria-label="Result view layout"
          >
            <button
              type="button"
              className={`fs-view-btn ${viewMode === "cards" ? "is-active" : ""}`}
              aria-pressed={viewMode === "cards"}
              onClick={() => onViewModeChange("cards")}
            >
              Cards
            </button>
            <button
              type="button"
              className={`fs-view-btn ${viewMode === "table" ? "is-active" : ""}`}
              aria-pressed={viewMode === "table"}
              onClick={() => onViewModeChange("table")}
            >
              Table
            </button>
          </div>

          <button
            type="button"
            className="fs-btn fs-btn-secondary"
            onClick={handleCopy}
            disabled={filteredCount === 0}
            aria-live="polite"
          >
            {copyState === "copied"
              ? "Copied!"
              : copyState === "failed"
                ? "Copy Failed"
                : isFiltered
                  ? `Copy (${filteredCount})`
                  : "Copy Summary"}
          </button>
          <button
            type="button"
            className="fs-btn fs-btn-secondary"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
          >
            {isFiltered ? `Export (${filteredCount})` : "Export CSV"}
          </button>
        </div>
      </div>
    </div>
  );
}
