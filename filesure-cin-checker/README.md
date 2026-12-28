# FileSure CIN & LLPIN Checker

A deterministic, offline bulk validator and decoder for Indian **Corporate Identification Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)**, built for Chartered Accountants, corporate lawyers, and business owners.

## What It Does

- **Bulk validation:** Paste up to `500` CINs and LLPINs (one per line). Empty lines are skipped, duplicates are flagged across normalized forms, and one invalid line never blocks the rest of the batch.
- **Granular diagnostics:** Pinpoints segment-level CIN/LLPIN errors, catches Excel leading-zero truncation (20-char CINs), internal spaces, multi-identifier lines, invisible characters, and mistakenly pasted **FCRNs** (`F01234`) or **DIN/DPINs** (`12345678`).
- **Transparent decoding:**
  - **CIN (21 chars):** Listing status (`L`/`U`), 5-digit NIC code (with revision ambiguity notes), State/UT code (with `verified` vs `empirical_unverified` confidence tiers and multi-ROC warnings), incorporation year, company classification, and 6-digit ROC serial.
  - **LLPIN (`AAA-1234`):** Validates canonical and unhyphenated formats and explicitly marks State, ROC, Year, and Industry as *not encoded in LLPIN*.
- **Clean UX & safe exports:** Card and compact table views (auto-switches above 25 results), search/status filtering, pagination, per-row copy, and formula-injection-safe CSV export.

## Important Limitations

- **Structural validation ≠ MCA verification:** Neither CIN nor LLPIN contains a check digit. This tool checks format rules and local reference tables only; `registryStatus` is always `UNVERIFIED`.
- **No live MCA API:** Legal name, active/struck-off status, exact incorporation date, address, and exact ROC office (for multi-ROC states `DL`, `MH`, `UP`, `WB`, `TN`) require MCA master-data lookup.
- **NIC subset:** `src/data/nicCodes.ts` bundles a curated subset of `NIC-2008`, `NIC-2004`, and `NIC-1998`. Unknown NIC, state, or class codes emit warnings rather than hard errors.
- **Post-Feb 2026 ROC codes:** `S.O. 4850(E)` / `S.O. 6112(E)` restructured ROC jurisdictions effective **16 Feb 2026**. Reported new 2-letter codes (`DC`, `UW`, `MR`, `ME`, `WR`) and disputed aliases (`CT`, `PN`, `TZ`, `UK`, `LA`, `LH`) are flagged as `empirical_unverified` warnings pending full `data.gov.in` verification.

## Quickstart

```bash
npm install
npm run dev       # Start local Vite dev server
npm test          # Run Vitest unit test suite
npm run build     # Type-check (tsc) and build production bundle
npm run preview   # Preview production build
```

## Architecture

All validation and decoding logic lives in pure, React-free TypeScript under `src/engine/` so it can be unit-tested independently or moved into a backend API later:

| Path | Responsibility |
| :--- | :--- |
| `src/engine/normalizer.ts` | Strips invisible chars, trims, uppercases, normalizes unhyphenated LLPINs |
| `src/engine/classifier.ts` | Distinguishes CIN, LLPIN, FCRN, DIN, multi-ID lines, and malformed inputs |
| `src/engine/validator.ts` | Segment-level structural errors + semantic/cross-field warnings |
| `src/engine/decoder.ts` | Decodes encoded fields and lists non-encoded fields explicitly |
| `src/engine/batchProcessor.ts` | Batch loop, duplicate tracking, `MAX_BATCH_LINES` cap, summary counts |
| `src/data/` | Versioned `stateCodes.ts`, `companyClasses.ts`, `nicCodes.ts` |
| `src/components/` | UI workbench, summary bar, cards, table, header/footer |
| `src/engine/__tests__/engine.test.ts` | Unit tests for normalization, validation, decoding, batching, CSV escaping |

## Engineering Docs & AI Workflow

Supporting research and decisions live alongside the app:

- **Domain & architecture docs:** `../engineering_decisions/`
  - `domain_research.md` — Verified rules, sources (`S.O. 4850(E)`, `S.O. 6112(E)`, `LLP Rules 2009 Rule 14(2)`, `Rule 2A`), and open empirical gaps
  - `engineering-decisions.md` — Architecture decision log (including the frontend-only pivot, 3-tier status model, and warning policies)
  - `roc-code_mapping.md` — Candidate jurisdiction codes and multi-ROC separation
  - `validation_rules.md` — Validation taxonomy and error/warning specification
  - `system_architecture.md` — Initial modular-monolith architecture blueprint
- **Original exported AI session logs:** `ai_chats/` (stored verbatim in chronological order, `01`–`04`)
  - `01-domain-research-and-audit.md` — Initial domain breakdown and independent regulatory claim audit
  - `02-technical-reference-and-gap-verification.md` — Technical reference, claim verification matrix, and primary-source gap review
  - `03-execution-plan-and-repo-direction.md` — Contradiction catch between PDFs and 3-day execution plan
  - `04-architecture-implementation-and-qa.md` — System architecture, pivot to frontend-only React/TS, implementation, and QA edge-case pass
