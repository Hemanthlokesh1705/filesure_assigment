# Domain Research & Verification

**Status:** Consolidated post-research and post-audit reference (aligned with `filesure-cin-checker` implementation)  
**Scope:** Structural rules, decoding boundaries, official sources, and unresolved empirical gaps for Indian CINs and LLPINs.

---

## 1. CIN Structure (21 Characters)

A Corporate Identification Number (CIN) is a 21-character alphanumeric identifier with six fixed-position segments and no check digit:

`^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`

| Segment | Positions | Length | Allowed | Meaning |
| :--- | :--- | :---: | :--- | :--- |
| Listing status | 1 | 1 | `L` / `U` | Listed or Unlisted per MCA master record |
| NIC code | 2–6 | 5 | Digits | National Industrial Classification activity code |
| State / jurisdiction code | 7–8 | 2 | Letters | State / UT (or reported post-Feb 2026 RoC code; see §3) |
| Incorporation year | 9–12 | 4 | Digits | Calendar year of incorporation |
| Company classification | 13–15 | 3 | Letters | Legal class / category code |
| Registration number | 16–21 | 6 | Digits | Sequential ROC serial number |

**Key fact:** A CIN has **no checksum**. Format validity never confirms legal existence or active operational status.

---

## 2. LLPIN Structure (7 Alphanumeric / 8 with Hyphen)

An LLPIN is assigned under **Rule 14(2) of the LLP Rules, 2009**, which states:

> *"Every LLP so registered shall be assigned a LLP identification number (LLPIN) in one consecutive series."*

- **Display format:** 3 uppercase letters + hyphen + 4 digits (e.g., `AAA-1234`); unhyphenated `AAA1234` is normalized to `AAA-1234` with a warning.
- **What it encodes:** Nothing beyond sequential LLP identity. It does **not** encode state, ROC office, incorporation year, industry, or listing status.
- **Listing:** LLPs cannot list equity securities on recognised stock exchanges.

---

## 3. State / Jurisdiction Codes & February 2026 ROC Restructuring

- **MCA Notification `S.O. 4850(E)` (23 October 2025)** under Section 396 of the Companies Act, 2013 restructured high-volume ROC jurisdictions (splitting Delhi, Uttar Pradesh, Maharashtra, and West Bengal, and separating Haryana).
- **Amending Notification `S.O. 6112(E)` (30 December 2025)** deferred the effective date from 1 January 2026 to **16 February 2026**.
- **Multi-ROC states (`DL`, `MH`, `UP`, `WB`, `TN`):** Standard state-level CIN codes do **not** identify district or exact ROC office, so the application lists possible ROCs rather than guessing one.
- **Reported post-Feb 2026 codes (`DC`, `UW`, `MR`, `ME`, `WR`) and legacy/disputed aliases (`CT`, `PN`, `TZ`, `UK`, `LA`, `LH`):**
  - Indian corporate practice portals and company-data trackers report `DC` (RoC Delhi-II), `UW` (RoC UP-II / Noida), `MR` (RoC Mumbai-II / Navi Mumbai), `ME` (RoC Nagpur), and `WR` (RoC Kolkata-II).
  - Because these 2-letter code assignments were not verified directly from an official Gazette schedule or full `data.gov.in` master dump, the application stores them in a `confidence: "empirical_unverified"` tier that **decodes with a warning** instead of hard-failing or claiming statutory certainty.

See [roc-code_mapping.md](./roc-code_mapping.md) for the full candidate code table.

---

## 4. Industry (NIC) Codes

- **Bundled subset:** `src/data/nicCodes.ts` holds a curated subset covering `NIC-2008`, `NIC-2004`, and legacy `NIC-1998` entries.
- **Revision ambiguity:** Pre-2006 companies received CINs retroactively, and MGT-14 activity updates can change positions 2–6 without changing the incorporation year. The app therefore warns rather than rejecting unknown NIC codes and surfaces revision ambiguity when a code maps to multiple revisions.
- **NIC-2025:** Not adopted in the 21-character CIN format (which allocates exactly 5 digits for NIC).

---

## 5. Company Classification Codes

Standard 3-letter codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`) are marked `officiallyDocumented: true` in `src/data/companyClasses.ts`. Rarer or historically inconsistent codes (`FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`) are marked `officiallyDocumented: false` with notes explaining conflicting secondary expansions (e.g., `FLC`, `GAP`, `GAT`). Unknown 3-letter codes emit warnings rather than hard errors.

---

## 6. Listing Status & Rule 2A Exception

Under **Rule 2A of the Companies (Specification of Definitions Details) Rules, 2014** (Second Amendment Rules, 2021, effective **1 April 2021**), private companies listing only non-convertible debt securities on a private placement basis (and certain public companies listing only debt/preference securities privately, or equity in permitted foreign jurisdictions) are excluded from the definition of "listed company" under Section 2(52) of the Companies Act, 2013.

Because older records or delayed MCA Change Request Form (CRF) updates can leave `L` paired with `PTC`/`OPC`, the validator flags `L` + `PTC`/`OPC` as an **anomalous warning**, not a hard syntax error.

---

## 7. Decoding vs. MCA Master-Data Lookup

| Field | CIN | LLPIN |
| :--- | :--- | :--- |
| Entity type (Company vs LLP) | Encoded (format) | Encoded (format) |
| Listing status | Encoded (`L`/`U`; may lag) | N/A (cannot list equity) |
| Industry / NIC code | Encoded (5-digit; historical) | Not encoded — MCA lookup |
| State / UT | Encoded (positions 7–8) | Not encoded — MCA lookup |
| Exact ROC office | Only for single-ROC states | Not encoded — MCA lookup |
| Incorporation year | Encoded (positions 9–12) | Not encoded — MCA lookup |
| Company class | Encoded (positions 13–15) | N/A |
| Legal name & active status | Not encoded — MCA lookup | Not encoded — MCA lookup |
| Exact incorporation date & address | Not encoded — MCA lookup | Not encoded — MCA lookup |

---

## 8. Research Verification Matrix

| Claim | Source | Status |
| :--- | :--- | :--- |
| CIN is 21 characters (`^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$`) | MCA format specification / standard practice | Verified |
| Neither CIN nor LLPIN includes a check digit | MCA format structure (no statutory checksum rule) | Verified (no checksum exists) |
| LLPIN assigned in one consecutive series | LLP Rules, 2009, Rule 14(2) | Verified |
| `S.O. 4850(E)` (23 Oct 2025) restructured ROCs; `S.O. 6112(E)` (30 Dec 2025) deferred effective date to 16 Feb 2026 | MCA notifications / Gazette of India (`egazette.gov.in`) | Verified |
| Rule 2A (eff. 1 Apr 2021) excludes private debt-only listed companies from "listed company" | Companies (Specification of Definitions Details) Rules, 2014 | Verified |
| Post-Feb 2026 codes (`DC`, `UW`, `MR`, `ME`, `WR`) map to the newly split ROCs | Secondary compliance/data trackers (`sbrcllp.com`, `falconebiz.com`, etc.) | Empirical / Secondary (flagged with warning) |
| Exhaustive live `data.gov.in` scan of all state/class codes and `000000`/`0000` serials | Full RoC-wise CSV dumps not scanned locally | Pending / Out of scope for offline v1 |
| Exact expansions of `FLC`, `GAP`, `GAT`, `ULL`, `ULT` | Conflicting secondary practice guides | Unverified (flagged transparently) |
| Sikkim (`SK`) exact active ROC post-Feb 2026 | Excluded from `S.O. 4850(E)` schedule | Pending MCA master-data confirmation |
| Ladakh code (`LA` vs `LH` vs `JK`) | Conflicting secondary sources | Unverified (flagged with warning) |
