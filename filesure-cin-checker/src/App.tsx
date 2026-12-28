import { useEffect, useMemo, useRef, useState } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { InputWorkbench } from "./components/InputWorkbench";
import { ResultCard } from "./components/ResultCard";
import { ResultsTable } from "./components/ResultsTable";
import {
  FilterMode,
  ResultsToolbar,
  SummaryStats,
  ViewMode,
} from "./components/SummaryBar";
import { processBatch } from "./engine/batchProcessor";
import { BatchResponse } from "./types/domain";

const SAMPLE_BATCH = [
  "L17110MH1973PLC019786",
  "L85110KA1981PLC013115",
  "u62011ka2024ptc123456",
  "AAA-1234",
  "AAB5678",
  "L62011DL2023PTC000001",
  "U62011KA2024PTC12345",
  "F01234",
  "12345678",
  "L17110MH1973PLC019786",
].join("\n");

const PAGE_STEP = 50;
const AUTO_TABLE_THRESHOLD = 25;

export function escapeCsvCell(val: string | number | null | undefined): string {
  let str = String(val ?? "");
  // Prevent CSV formula injection in spreadsheet tools
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function App() {
  const [inputText, setInputText] = useState("");
  const [response, setResponse] = useState<BatchResponse | null>(null);
  const [filter, setFilter] = useState<FilterMode>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);
  const [isStale, setIsStale] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [runNotice, setRunNotice] = useState<string | null>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const pendingScrollRef = useRef(false);

  // Scroll only AFTER React commits the newly mounted results section
  useEffect(() => {
    if (!pendingScrollRef.current || !response) return;
    pendingScrollRef.current = false;
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [response]);

  const applyBatch = (text: string, notice?: string) => {
    const next = processBatch(text);
    setResponse(next);
    setFilter("ALL");
    setSearchQuery("");
    setVisibleLimit(PAGE_STEP);
    setViewMode(
      next.results.length > AUTO_TABLE_THRESHOLD ? "table" : "cards",
    );
    setIsStale(false);
    setInputError(null);
    setRunNotice(notice ?? null);
    pendingScrollRef.current = true;
  };

  const handleInputChange = (value: string) => {
    setInputText(value);
    setInputError(null);
    setRunNotice(null);
    if (response) setIsStale(true);
  };

  const handleValidate = () => {
    const hasContent = inputText
      .split(/\r?\n/)
      .some((line) => line.trim().length > 0);
    if (!hasContent) {
      setInputError("Enter at least one CIN or LLPIN before validating.");
      return;
    }
    applyBatch(inputText);
  };

  const handleLoadSample = () => {
    setInputText(SAMPLE_BATCH);
    applyBatch(SAMPLE_BATCH, "Loaded 10 sample CINs, LLPINs, and edge cases.");
  };

  const handleClear = () => {
    setInputText("");
    setInputError(null);
    setRunNotice(null);
    setResponse(null);
    setFilter("ALL");
    setSearchQuery("");
    setVisibleLimit(PAGE_STEP);
    setIsStale(false);
  };

  const isFiltered = filter !== "ALL" || searchQuery.trim().length > 0;

  const filteredResults = useMemo(() => {
    if (!response) return [];
    const query = searchQuery.trim().toLowerCase();

    return response.results.filter((r) => {
      if (filter !== "ALL" && r.structuralStatus !== filter) return false;
      if (!query) return true;

      const haystack = [
        r.rawInput,
        r.normalizedInput,
        r.entityType,
        r.structuralStatus,
        r.decoded?.listingStatus,
        r.decoded?.state?.stateName,
        r.decoded?.state?.code,
        r.decoded?.companyClass?.label,
        r.decoded?.companyClass?.code,
        r.decoded?.nic?.code,
        r.decoded?.nic?.primaryDescription,
        String(r.decoded?.incorporationYear ?? ""),
        ...r.errors.map((e) => e.message),
        ...r.warnings.map((w) => w.message),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [response, filter, searchQuery]);

  const visibleResults = useMemo(
    () => filteredResults.slice(0, visibleLimit),
    [filteredResults, visibleLimit],
  );
  const remainingCount = filteredResults.length - visibleResults.length;

  const handleFilterChange = (mode: FilterMode) => {
    setFilter(mode);
    setVisibleLimit(PAGE_STEP);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleLimit(PAGE_STEP);
  };

  const handleCopySummary = async (): Promise<boolean> => {
    if (filteredResults.length === 0) return false;
    const lines = filteredResults.map(
      (r) =>
        `#${r.lineNumber}\t${r.normalizedInput}\t${r.entityType}\t${r.structuralStatus}\t${
          r.decoded?.state?.stateName ?? "-"
        }\t${r.decoded?.incorporationYear ?? "-"}`,
    );
    const text = ["Line\tIdentifier\tType\tStatus\tState\tYear", ...lines].join(
      "\n",
    );
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleExportCsv = () => {
    if (filteredResults.length === 0) return;
    const headers = [
      "Line",
      "Normalized ID",
      "Entity Type",
      "Structural Status",
      "Registry Status",
      "Listing Status",
      "State",
      "Incorporation Year",
      "Company Class",
      "NIC Code",
      "Errors",
      "Warnings",
    ];
    const rows = filteredResults.map((r) => [
      r.lineNumber,
      r.normalizedInput,
      r.entityType,
      r.structuralStatus,
      r.registryStatus,
      r.decoded?.listingStatus ?? "",
      r.decoded?.state?.stateName ?? "",
      r.decoded?.incorporationYear ?? "",
      r.decoded?.companyClass?.label ?? "",
      r.decoded?.nic?.code ?? "",
      r.errors.map((e) => e.message).join(" | "),
      r.warnings.map((w) => w.message).join(" | "),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = isFiltered
      ? "filesure-cin-llpin-filtered.csv"
      : "filesure-cin-llpin-results.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setFilter("ALL");
    setSearchQuery("");
    setVisibleLimit(PAGE_STEP);
  };

  return (
    <div id="top" className="fs-page">
      <Header />

      <main className="fs-main">
        <section className="fs-hero">
          <div className="fs-container fs-hero-inner">
            <p className="fs-eyebrow">Indian Corporate Identifier Tool</p>
            <h1>
              Validate and decode <em>CINs &amp; LLPINs</em> in bulk
            </h1>
            <p className="fs-lead">
              Paste one or more 21-character Corporate Identity Numbers or
              7-character LLPINs. Instantly check structural validity, diagnose
              formatting errors, and decode listing status, state, incorporation
              year, industry code, and company class.
            </p>
          </div>
        </section>

        <div className="fs-container fs-workspace">
          <InputWorkbench
            inputText={inputText}
            inputError={inputError}
            onChange={handleInputChange}
            onValidate={handleValidate}
            onLoadSample={handleLoadSample}
            onClear={handleClear}
          />

          <div className="fs-disclaimer" role="note">
            <strong>Structural Validation Only:</strong> Passing format and
            reference checks does not confirm live MCA registration, entity
            existence, or <em>Active / Struck-Off</em> status.
          </div>

          {runNotice && !isStale && (
            <div className="fs-notice-banner" role="status">
              {runNotice}
            </div>
          )}

          {isStale && response && (
            <div className="fs-stale-banner" role="status">
              Input has changed since the last run. Click{" "}
              <strong>Validate &amp; Decode</strong> to refresh results.
            </div>
          )}

          {response && (
            <section
              ref={resultsRef}
              className="fs-results-area"
              aria-live="polite"
            >
              <SummaryStats
                summary={response.summary}
                filter={filter}
                onFilterChange={handleFilterChange}
              />

              <ResultsToolbar
                summary={response.summary}
                filter={filter}
                viewMode={viewMode}
                searchQuery={searchQuery}
                filteredCount={filteredResults.length}
                isFiltered={isFiltered}
                onFilterChange={handleFilterChange}
                onViewModeChange={setViewMode}
                onSearchChange={handleSearchChange}
                onExportCsv={handleExportCsv}
                onCopySummary={handleCopySummary}
              />

              {filteredResults.length === 0 ? (
                <div className="fs-empty-state">
                  <p>No identifiers match your current filter or search.</p>
                  <button
                    type="button"
                    className="fs-btn fs-btn-secondary"
                    onClick={handleResetFilters}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  {viewMode === "table" ? (
                    <ResultsTable items={visibleResults} />
                  ) : (
                    <div className="fs-results-list">
                      {visibleResults.map((item) => (
                        <ResultCard
                          key={`${item.lineNumber}-${item.rawInput}`}
                          item={item}
                        />
                      ))}
                    </div>
                  )}

                  {(remainingCount > 0 || filteredResults.length > 10) && (
                    <div className="fs-list-footer">
                      <span className="fs-list-count">
                        Showing {visibleResults.length} of{" "}
                        {filteredResults.length}
                      </span>
                      <div className="fs-list-footer-actions">
                        {remainingCount > 0 && (
                          <>
                            <button
                              type="button"
                              className="fs-btn fs-btn-secondary"
                              onClick={() =>
                                setVisibleLimit((prev) => prev + PAGE_STEP)
                              }
                            >
                              Show {Math.min(PAGE_STEP, remainingCount)} more
                            </button>
                            <button
                              type="button"
                              className="fs-btn fs-btn-ghost"
                              onClick={() =>
                                setVisibleLimit(filteredResults.length)
                              }
                            >
                              Show all ({filteredResults.length})
                            </button>
                          </>
                        )}
                        <a href="#top" className="fs-btn fs-btn-ghost">
                          Back to top ↑
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer versions={response?.datasetVersions} />
    </div>
  );
}
