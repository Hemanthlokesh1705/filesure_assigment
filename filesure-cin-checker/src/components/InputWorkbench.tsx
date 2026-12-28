import { useEffect, useRef } from "react";
import { MAX_BATCH_LINES } from "../engine/batchProcessor";

interface InputWorkbenchProps {
  inputText: string;
  inputError: string | null;
  onChange: (value: string) => void;
  onValidate: () => void;
  onLoadSample: () => void;
  onClear: () => void;
}

export function InputWorkbench({
  inputText,
  inputError,
  onChange,
  onValidate,
  onLoadSample,
  onClear,
}: InputWorkbenchProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const nonEmptyCount = inputText
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0).length;
  const isOverLimit = nonEmptyCount > MAX_BATCH_LINES;

  useEffect(() => {
    if (inputError) {
      textareaRef.current?.focus();
    }
  }, [inputError]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onValidate();
    }
  };

  const handleClearClick = () => {
    onClear();
    textareaRef.current?.focus();
  };

  const describedBy = inputError
    ? "cin-input-hint cin-input-error"
    : "cin-input-hint";

  return (
    <section className="fs-card fs-workbench">
      <div className="fs-card-head">
        <div>
          <label htmlFor="cin-input" className="fs-label-title">
            Enter CINs or LLPINs (one per line)
          </label>
          <p id="cin-input-hint" className="fs-label-sub">
            Supports up to {MAX_BATCH_LINES} identifiers per batch. Blank lines
            are skipped automatically.
          </p>
        </div>
        <div className="fs-quick-actions">
          <button
            type="button"
            className="fs-btn fs-btn-secondary"
            onClick={onLoadSample}
          >
            Load Sample Batch
          </button>
          <button
            type="button"
            className="fs-btn fs-btn-secondary"
            onClick={handleClearClick}
            disabled={!inputText}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        id="cin-input"
        className={`fs-textarea ${inputError ? "is-invalid" : ""}`}
        rows={7}
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        aria-invalid={Boolean(inputError)}
        aria-describedby={describedBy}
        value={inputText}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={
          "e.g. L17110MH1973PLC019786\nL85110KA1981PLC013115\nAAA-1234\nAAB5678"
        }
      />

      {inputError && (
        <p id="cin-input-error" className="fs-input-error" role="alert">
          {inputError}
        </p>
      )}

      <div className="fs-workbench-foot">
        <div className="fs-workbench-meta">
          <span className={`fs-counter ${isOverLimit ? "is-error" : ""}`}>
            {nonEmptyCount} {nonEmptyCount === 1 ? "identifier" : "identifiers"}{" "}
            ready
            {isOverLimit &&
              ` (only first ${MAX_BATCH_LINES} will be processed)`}
          </span>
          <span className="fs-shortcut-hint" aria-hidden="true">
            Tip: press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> / <kbd>⌘</kbd>+
            <kbd>Enter</kbd> to validate
          </span>
        </div>

        <button
          type="button"
          className="fs-btn fs-btn-primary"
          onClick={onValidate}
        >
          Validate &amp; Decode
        </button>
      </div>
    </section>
  );
}
