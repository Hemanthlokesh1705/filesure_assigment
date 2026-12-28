# Engineering Decisions & Architecture Log

**Status:** Implemented (v1.0 — offline deterministic frontend)  
**Product:** FileSure CIN & LLPIN Checker (`filesure-cin-checker`)

---

## 1. Problem Framing & Target Users

Build a web application where Chartered Accountants (CAs), corporate lawyers, and business owners can paste multiple Indian CINs and LLPINs (one per line), validate their structure independently, diagnose exact errors, and decode every field that is actually encoded in the identifier without misrepresenting structural validity as live MCA existence.

---

## 2. Key Architectural & Domain Decisions

### ADR-01: Pivot from Modular Monolith Backend to Frontend-Only TypeScript
- **Initial proposal:** Stateless backend service + thin React client (see [system_architecture.md](./system_architecture.md)).
- **Final decision:** Pure client-side **Vite + React + TypeScript** app (`src/engine/` contains zero React imports).
- **Why:** Every v1 check is deterministic string parsing plus in-memory table lookup. Running it in the browser eliminates backend hosting cost, network latency, and cold starts while preserving the exact same modular boundary (`normalizer` → `classifier` → `validator` → `decoder` → `batchProcessor`) so `src/engine/` can move behind a Node/API service later without rewriting logic.
- **Trade-off:** Reference datasets ship with the client bundle; dataset versions are displayed in the UI footer (`stateCodes`, `companyClasses`, `nicCodes`) for transparency.

### ADR-02: Three-Tier Structural Status + Independent Registry Status
- **Decision:** Keep `structuralStatus` (`VALID` | `VALID_WITH_WARNINGS` | `INVALID`) strictly separate from `registryStatus` (always `UNVERIFIED` in offline v1).
- **Why:** Neither CIN nor LLPIN has a checksum, and there is no unauthenticated public MCA lookup API. Hard-rejecting an identifier just because a code is missing from a local subset table creates false negatives, while calling a syntax check "Verified" misleads CAs and lawyers.

### ADR-03: Confidence-Tiered State & Alias Mappings (`S.O. 4850(E)` / `S.O. 6112(E)`)
- **Problem:** Research documents conflicted on whether `S.O. 4850(E)` introduced new 2-letter codes (`DC`, `UW`, `MR`, `ME`, `WR`) and whether Ladakh uses `LA` or `LH`.
- **Decision:** Store each record in `src/data/stateCodes.ts` with `confidence: "verified" | "empirical_unverified"` and `isMultiRoc`. Verified codes decode cleanly; unverified/empirical aliases decode with an `UNVERIFIED_STATE_ALIAS` warning rather than failing or pretending to be Gazette-confirmed.
- **Multi-ROC rule:** For `DL`, `MH`, `UP`, `WB`, and `TN`, the UI lists possible ROC offices and explicitly states that exact ROC lookup requires MCA master data.

### ADR-04: Zero Serial Numbers (`000000` / `0000`) & Cross-Field Anomalies as Warnings
- **Decision:** Treat `000000` (CIN), `0000` (LLPIN), `L` + `PTC`/`OPC`, and `OPC` with year `< 2014` as `WARNING` (producing `VALID_WITH_WARNINGS`) rather than hard `ERROR`.
- **Why:** Legacy migrations, delayed MCA CRF filings, pre-2021 debt-listed private companies (prior to Rule 2A eff. 1 April 2021), and company conversions (`PTC` → `OPC`) can legitimately produce unusual combinations. Future incorporation years (`> currentYear`) remain hard errors.

### ADR-05: Normalization & Mistaken-Identifier Diagnostics
- **Decision:**
  - Strip invisible formatting characters (`\u200B-\u200D`, `\u2060`, `\uFEFF`), trim outer whitespace, and uppercase inputs with `INFO` notices (not warnings).
  - Normalize unhyphenated LLPINs (`AAA1234` → `AAA-1234`) with a `WARNING` so duplicates across hyphenated/unhyphenated forms are detected consistently.
  - Detect Excel leading-zero truncation (20-char CINs missing a digit in NIC or serial), internal spaces, multi-identifier lines, FCRNs (`F\d{5}`), and DIN/DPINs (`\d{8}`).

### ADR-06: Batch Safety & Export Hardening
- **Decision:**
  - Enforce `MAX_BATCH_LINES = 500` with explicit `truncatedCount` reporting so accidental huge pastes don't freeze the browser.
  - Auto-switch to compact table view above 25 results with pagination (`PAGE_STEP = 50`).
  - Sanitize CSV exports in `escapeCsvCell` by prefixing spreadsheet formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`) with `'`.

---

## 3. Known Limitations & Future Extensions

- **No live MCA verification:** Legal name, active/struck-off status, exact incorporation date, address, and exact ROC office (in multi-ROC states) require external MCA/registry integration.
- **Bundled NIC subset:** `src/data/nicCodes.ts` covers a curated subset of `NIC-2008`, `NIC-2004`, and `NIC-1998`; full MoSPI tables should be bundled or served via API in a production release.
- **Unverified secondary codes:** `data.gov.in` RoC-wise master CSV scans are needed to empirically verify `DC`/`UW`/`MR`/`ME`/`WR`, `LA`/`LH`, `SK` active ROC, rare class expansions (`FLC`, `GAP`, `GAT`, `ULL`, `ULT`), and whether `000000`/`0000` occur in real records.

---

## 4. Reference Documents

- [domain_research.md](./domain_research.md) — Verified domain rules, sources, and uncertainty matrix.
- [roc-code_mapping.md](./roc-code_mapping.md) — Candidate CIN jurisdiction codes & ROC separation rationale.
- [validation_rules.md](./validation_rules.md) — Validation specification and status/error taxonomy.
- [system_architecture.md](./system_architecture.md) — Initial modular-monolith architecture blueprint (retained for future backend extension reference).
