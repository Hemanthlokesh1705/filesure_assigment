interface FooterProps {
  versions?: {
    stateCodes: string;
    companyClasses: string;
    nicCodes: string;
  };
}

export function Footer({ versions }: FooterProps) {
  return (
    <footer className="fs-footer">
      <div className="fs-container fs-footer-inner">
        <div className="fs-footer-brand">
          <span className="fs-footer-wordmark">FILESURE</span>
          <p>
            Deterministic CIN &amp; LLPIN structural validator and decoder for
            Chartered Accountants, lawyers, and business owners.
          </p>
        </div>

        <div className="fs-footer-meta">
          <p>
            Structural validation checks MCA format rules and local reference
            tables only. It does not confirm live entity existence or
            operational status.
          </p>
          {versions && (
            <p className="fs-footer-versions">
              Reference Datasets — State/ROC: {versions.stateCodes} · Class:{" "}
              {versions.companyClasses} · NIC: {versions.nicCodes}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
