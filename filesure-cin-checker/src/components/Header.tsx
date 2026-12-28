export function Header() {
  return (
    <header className="fs-header">
      <div className="fs-container fs-header-inner">
        <a
          href="#top"
          className="fs-brand"
          aria-label="FileSure CIN and LLPIN Validator"
        >
          <svg
            className="fs-brand-mark"
            viewBox="0 0 28 24"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="0"
              y="0"
              width="11"
              height="10"
              rx="1.2"
              fill="currentColor"
            />
            <rect x="4" y="0" width="3.5" height="3.2" fill="#ffffff" />
            <rect
              x="14"
              y="0"
              width="14"
              height="8"
              rx="1.2"
              fill="currentColor"
            />
            <rect x="23" y="2.5" width="5" height="3" fill="#ffffff" />
            <rect
              x="0"
              y="13"
              width="11"
              height="11"
              rx="1.2"
              fill="currentColor"
            />
            <rect x="4" y="20.8" width="3.5" height="3.2" fill="#ffffff" />
            <rect
              x="14"
              y="11"
              width="11"
              height="10"
              rx="1.2"
              fill="currentColor"
            />
            <rect x="14" y="11" width="3.5" height="3.5" fill="#ffffff" />
            <rect x="21" y="14" width="4" height="2.8" fill="#ffffff" />
          </svg>
          <span className="fs-brand-wordmark">FILESURE</span>
          <span className="fs-header-sep" aria-hidden="true" />
          <span className="fs-tool-name">CIN &amp; LLPIN Checker</span>
        </a>

        <span
          className="fs-mode-badge"
          title="Runs 100% locally in your browser with deterministic MCA & MoSPI reference rules"
        >
          Offline Structural Check
        </span>
      </div>
    </header>
  );
}
