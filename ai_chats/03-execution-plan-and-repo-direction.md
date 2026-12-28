# CIN LLPIN Checker

**Created:** 12/28/2026 13:53:21  
**Updated:** 12/28/2026 13:53:21  
**Exported:** 12/28/2026 16:18:58  
**Link:** [https://gemini.google.com/app/7785013a40ed77b6](https://gemini.google.com/app/7785013a40ed77b6)  

## User:

> 12/28/2026 13:53:21

- CIN and LLPIN Research Report.pdf (application/pdf)

- CIN and LLPIN Reference.pdf (application/pdf)

i have made this research i need complete end to end direction also the prompts ,what files to maintain along with video script

## Gemini:

> 12/28/2026 13:53:21 · Neon

> **Thinking steps**
>
> **Mapped technical hiring deliverables**
>
> Established the submission framework for the filesure.in hiring assignment by structuring end-to-end technical direction, required file maintenance protocols, and video script parameters for the corporate identification number validation web page due Thursday, December 31, 2026.
>
> **Evaluated regulatory compliance contradictions**
>
> Analyzed the conflicting registrar jurisdiction codes and state code definitions between the research report and reference manual to establish a robust verification strategy for ambiguous two-letter inputs.
>
> **Resolved regulatory source discrepancies**
>
> Established a three-tier validation status architecture of valid, valid with warnings, and invalid to reconcile conflicting jurisdiction code definitions between regulatory research references.

### First: One Contradiction in Your Research You Need to Fix Before Coding

Your domain research is strong—separating structural validity from MCA existence, catching that LLPINs encode zero metadata, and flagging CIN mutability will already put you ahead of most submissions\[CIN and LLPIN Research Report.pdf\] \[CIN and LLPIN Research Report.pdf\] \[CIN and LLPIN Research Report.pdf\].

However, **your two PDFs contradict each other on a critical rule**:
* **Report 1** claims MCA Notification `S.O. 4850(E)` introduced five new 2-letter CIN codes (`DC`, `UW`, `MR`, `ME`, `WR`) effective February 16, 2026, and that Ladakh's code is `LH`\[CIN and LLPIN Research Report.pdf\].
* **Report 2** states `S.O. 4850(E)` only split ROC territorial jurisdictions without changing 2-letter state codes, and puts `MR`, `ME`, `PN`, `TZ`, and `LA` in an unverified/empirical bucket\[CIN and LLPIN Reference.pdf\] \[CIN and LLPIN Reference.pdf\] \[CIN and LLPIN Reference.pdf\].

**How to handle this like a senior engineer:**
Stop researching—you are ~3.5 days from the Thursday, Dec 31 (11:59 PM IST) deadline, and spending another day chasing Gazette PDFs won't ship a deployed app. Instead, solve this in architecture:
1. **Separate syntax errors from lookup warnings.** If a 21-character string matches `^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$`, never hard-reject it just because a state, NIC, or class code is missing from your JSON table\[CIN and LLPIN Reference.pdf\] \[CIN and LLPIN Reference.pdf\]. Mark it `VALID_WITH_WARNINGS` and explain why\[CIN and LLPIN Reference.pdf\].
2. **Never map multi-ROC states (`DL`, `MH`, `UP`, `WB`, `TN`) to a single ROC office** from the CIN alone, because CINs don't contain district info\[CIN and LLPIN Reference.pdf\].
3. **Document the exact ambiguity** in your `ENGINEERING_DECISIONS.md`. Showing that you caught a real regulatory edge case and designed around it safely is a huge signal to a hiring team.

---

### End-to-End Architecture & 3-Day Execution Plan

**Recommended Stack:** **Vite + React + TypeScript + Tailwind CSS + Vitest**, deployed on **Vercel**.
* **Why client-side TypeScript (no backend)?** Every deterministic check (CIN/LLPIN parsing, normalization, lookup tables, cross-field warnings) runs in milliseconds in the browser—even for 5,000 bulk rows—with zero cold-start latency or server failures during evaluation.
* **Clean boundary:** Keep all validation logic in pure TypeScript under `src/engine/` with zero React imports. That way it can be unit-tested directly and dropped into a Node/FastAPI backend later without rewriting a line.

| Day | Focus | Concrete Deliverable |
| :--- | :--- | :--- |
| **Mon (Today)** | Data tables + Core Engine + Tests | `src/data/*.json`, `src/engine/*`, and 30+ passing Vitest unit tests covering all valid, invalid, and warning edge cases. |
| **Tue** | UI + Bulk UX + Exports | Full FileSure-inspired UI: multiline input, summary KPI cards, filterable results table, row detail drawer (21-char visual breakdown), sample presets, CSV/JSON export. |
| **Wed** | Polish + Docs + Deployment | Deploy live on Vercel, test mobile/desktop + weird paste inputs (Excel stripped zeros, lowercase, blank lines, FCRN/DIN), write `README.md` and `ENGINEERING_DECISIONS.md`. |
| **Thu (Morning)** | Video + Final QA | Record 2.5–3 min demo video, verify live URL in incognito, submit well before 11:59 PM IST. |

---

### Files & Folder Structure to Maintain

Keep the repo clean and obvious so a reviewer scanning GitHub for 60 seconds immediately sees engineering discipline:

```text
cin-llpin-checker/
├── docs/
│   ├── DOMAIN_RESEARCH.md          # Distilled, conflict-free summary of your 2 PDFs (with official sources)
│   └── ENGINEERING_DECISIONS.md    # Trade-offs: 3-tier status, NIC heuristic, multi-ROC handling, why no checksum
├── src/
│   ├── data/
│   │   ├── stateCodes.json         # Primary codes + aliases (OR/OD, TG/TS, UR/UT) + isMultiRoc flag
│   │   ├── companyClasses.json     # 12 codes with confidence tier (confirmed vs. secondary/legacy)
│   │   └── nicDivisions.json       # 2-digit NIC-2008 divisions + top 5-digit codes (or full NIC-2008 JSON)
│   ├── engine/
│   │   ├── types.ts                # Strict TypeScript interfaces (ValidationResult, WarningCode, ErrorCode)
│   │   ├── normalize.ts            # Trim, uppercase, invisible chars, LLPIN hyphen normalization, duplicate tracking
│   │   ├── cinValidator.ts         # 21-char parser, segment error pinpointing, cross-field warnings (L+PTC, OPC<2014)
│   │   ├── llpinValidator.ts       # 7/8-char parser, AAA-1234 normalization, explicit "Not encoded" fields
│   │   ├── mistakeDetector.ts      # Detects FCRN (F\d{5}), DIN (\d{8}), and 20-char CIN (dropped leading zero)
│   │   └── index.ts                # Single entry point: validateBatch(rawInput: string)
│   ├── components/
│   │   ├── BulkInputPanel.tsx      # Textarea + "Load Sample Data" + Clear + line counter
│   │   ├── SummaryBar.tsx          # Total / Valid / Warnings / Invalid / Companies / LLPs + filter pills
│   │   ├── ResultsTable.tsx        # Clean scannable table with status badges & decoded fields
│   │   ├── IdentifierDrawer.tsx    # Click any row -> visual 6-segment CIN breakdown + warnings + MCA disclaimer
│   │   └── ExportMenu.tsx          # Download CSV / JSON + Copy Clean Valid List
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   ├── cinValidator.test.ts        # Real CINs (e.g., Infosys), malformed positions, L+PTC, future year, 000000
│   ├── llpinValidator.test.ts      # AAA-1234, AAA1234, 0000, lowercase, invalid lengths
│   └── batch.test.ts               # Empty lines, duplicates, mixed CIN/LLPIN/FCRN/DIN, whitespace
├── README.md                       # Live link, problem framing, quickstart, architecture diagram, test command
└── package.json
```

**Why these specific files matter:**
* `mistakeDetector.ts` catches real CA/lawyer paste mistakes—like 8-digit DINs, `F01234` FCRNs, or 20-character CINs where Excel stripped a leading zero from the 6-digit serial\[CIN and LLPIN Research Report.pdf\] \[CIN and LLPIN Research Report.pdf\].
* `ENGINEERING_DECISIONS.md` proves you didn't just prompt an LLM blindly—you thought through false negatives, legacy NIC codes (like Infosys `L85110KA1981PLC013115`), and legal vs. structural validity\[CIN and LLPIN Reference.pdf\] \[CIN and LLPIN Reference.pdf\].

---

### Step-by-Step Prompts for Building the App

Run these **one at a time** in order. Don't dump everything into one mega-prompt—you'll get tangled code and hallucinated domain rules.

#### Prompt 1: Core Engine & Reference Data
```text
Act as a senior TypeScript engineer. Build the pure, framework-agnostic validation and decoding engine for an Indian CIN and LLPIN bulk checker under `src/data/` and `src/engine/`. Do NOT build any UI components yet.

Domain rules you MUST follow strictly:
1. Two separate concepts in the output model:
   - `structuralStatus`: "VALID" | "VALID_WITH_WARNINGS" | "INVALID"
   - `registryStatus`: always "UNVERIFIED_OFFLINE" (with a clear note that neither CIN nor LLPIN has a check digit and structural validity does NOT prove MCA existence or Active status).
2. Input normalization (`normalize.ts`):
   - Split bulk text by newline, preserve original 1-based line number, skip blank lines (track count), trim whitespace, strip hidden zero-width characters, uppercase input.
   - Track duplicates across the batch and attach a `DUPLICATE_IN_BATCH` warning to repeat occurrences.
3. CIN (21 chars: `[L|U][5-digit NIC][2-letter State][4-digit Year][3-letter Class][6-digit Serial]`):
   - Hard errors: wrong length, invalid Pos 1 (not L/U), non-numeric Pos 2-6 / 9-12 / 16-21, non-alpha Pos 7-8 / 13-15, year > current year. Report EVERY specific failing segment with exact character positions and human-readable fix instructions.
   - Warnings (keep status as `VALID_WITH_WARNINGS`, NEVER hard-reject):
     - Unknown 2-letter state code, unknown 3-letter class code, or unknown 5-digit NIC code (legacy MCA data exists).
     - `L` paired with `PTC` or `OPC` (legally anomalous post-Rule 2A 2021, though legacy debt-listed exceptions existed).
     - `OPC` with incorporation year < 2014 (OPC introduced under Companies Act 2013).
     - Year < 1850.
     - Serial `000000` (high-severity warning, not hard error).
   - State/ROC mapping: include primary codes + aliases (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`, `CG`/`CT`, `DD`/`DN`, `LA`/`LH`). Flag `DL`, `MH`, `UP`, `WB`, `TN` with `isMultiRoc: true` and do NOT guess a single ROC office.
   - NIC decoding: decode 2-digit NIC-2008 division (and 5-digit code if present), always adding a note that CIN NIC codes can be historical/stale (e.g., pre-2023 NIC-2004/1998 codes).
4. LLPIN (7 alphanumeric chars, canonical `AAA-1234`, also accept `AAA1234`):
   - Normalize `AAA1234` -> `AAA-1234` with a `NORMALIZED_HYPHEN` info/warning.
   - Entity Type = `LLP`, Listing Status = `Unlisted (LLPs cannot list)`.
   - State, Incorporation Year, Industry, and Company Class MUST explicitly return `null` with reason `"Not encoded in LLPIN — requires MCA Master Data lookup"`.
   - Serial `0000` -> high-severity warning.
5. Helpful mistake detection (`mistakeDetector.ts`):
   - Detect 8-digit numeric strings -> hint: "Looks like a DIN/DPIN (Director ID), not a CIN/LLPIN."
   - Detect `F` + 5 digits -> hint: "Looks like an FCRN (Foreign Company Registration Number)."
   - Detect 20-char string matching CIN prefix + 5-digit serial -> hint: "20 characters: Excel may have stripped a leading zero from the 6-digit registration number."

Create `src/data/stateCodes.json`, `src/data/companyClasses.json`, `src/data/nicDivisions.json`, and all files under `src/engine/` with clean, strongly typed TypeScript.
```

#### Prompt 2: Exhaustive Unit Tests (Vitest)
```text
Write a comprehensive Vitest test suite under `tests/` (`cinValidator.test.ts`, `llpinValidator.test.ts`, `batch.test.ts`) for the engine in `src/engine/`.

Include test cases for:
1. Valid real-world CINs (e.g., Infosys `L85110KA1981PLC013115`, standard unlisted PTC, OPC >= 2014, NPL, GOI, SGC).
2. Every hard-error CIN case: wrong length (19, 22), invalid listing char (`X`), letters in NIC/year/serial, numbers in state/class, future year (`2029`), and multiple simultaneous segment errors on one CIN.
3. Every warning CIN case: `L` + `PTC`, `OPC` + `2010`, year `1840`, `000000` serial, unknown state code (`ZZ`), unknown class code (`XYZ`), legacy alias state codes (`OR`, `TG`, `UR`).
4. LLPIN cases: canonical `AAA-1234`, unhyphenated `aab5678` (normalized + warning), `AAA-0000` (warning), invalid length, digits in prefix, verifying State/Year return null (never guessed).
5. Mistake detector cases: 8-digit DIN, `F01234` FCRN, 20-char CIN missing a leading zero.
6. Batch behavior: blank lines skipped, leading/trailing spaces trimmed, lowercase normalized, duplicate CINs flagged with original line references.

Run `npm test` and fix any engine bugs until 100% of tests pass.
```

#### Prompt 3: FileSure-Style Bulk Checker UI
```text
Build a clean, professional React + Tailwind CSS frontend for this CIN & LLPIN Checker tailored for Chartered Accountants, lawyers, and business owners (inspired by FileSure's clean compliance-report aesthetic: crisp white surfaces, slate typography, subtle borders, high-contrast semantic status badges—no flashy gradients or gimmicks).

Requirements:
1. Top disclaimer banner (subtle, authoritative): Clearly state that this tool performs offline structural validation and segment decoding—it does NOT query live MCA Master Data and cannot confirm active legal existence.
2. Input Panel:
   - Multiline textarea accepting one CIN or LLPIN per line, with live line count.
   - Action buttons: "Validate Identifiers", "Load Sample Batch" (preloads a curated mix of valid CINs, valid LLPINs, unhyphenated LLPIN, Infosys legacy NIC, `L+PTC` warning, 20-char dropped-zero CIN, DIN, FCRN, and broken CIN), and "Clear".
3. Summary & Filter Bar:
   - Clickable KPI filter pills: All, Valid, Valid with Warnings, Invalid, Companies (CIN), LLPs (LLPIN).
   - Search box to filter results by identifier, state, or classification.
   - Export buttons: Download CSV (properly quoting fields so Excel doesn't mangle numbers) and Download JSON.
4. Results Table:
   - Columns: Line #, Identifier (normalized), Status Badge (`Valid` / `Warning` / `Invalid`), Entity Type (`Company` / `LLP`), Listing Status, State / Jurisdiction, Inc. Year, Classification, Key Diagnostics.
   - For LLPIN rows, render State and Year clearly as muted `"Not encoded (MCA req.)"` rather than empty dashes.
   - For Invalid rows, show the exact segment-level reason inline (and mistake hint if DIN/FCRN/dropped zero).
5. Detail Drawer / Modal (on clicking any row):
   - For CIN: interactive 6-segment color-coded visual breakdown (`[U] [62011] [KA] [2024] [PTC] [123456]`) showing position, raw value, decoded meaning, and any segment-specific errors or warnings.
   - Explicit "Offline Structural Check Only" notice + link to MCA Master Data portal (`mca.gov.in`) for live legal status verification.

Wire everything cleanly to `validateBatch` from `src/engine/`. Ensure responsive layout and zero TypeScript errors.
```

#### Prompt 4: Engineering Decisions & README
```text
Write two concise, high-signal markdown files for the repository:
1. `README.md`:
   - Project overview, live demo link placeholder, key capabilities, architecture diagram (ASCII), local setup & test commands, and a clear table of what can vs. cannot be decoded offline for CIN vs. LLPIN.
2. `docs/ENGINEERING_DECISIONS.md`:
   - Explain the key domain and engineering decisions made:
     a) Why Structural Validity is strictly separated from MCA Registry Validity (no checksum in CIN/LLPIN).
     b) Why we use a 3-tier status (`VALID`, `VALID_WITH_WARNINGS`, `INVALID`) instead of binary pass/fail (prevents false negatives on legacy MCA21 records, NIC-1998/2004 codes like Infosys `85110`, and disputed/evolving state or class codes).
     c) Handling LLPINs honestly (no prefix-to-year guessing; hyphen normalization).
     d) Multi-ROC states (`DL`, `MH`, `UP`, `WB`, `TN`) post-Feb 2026 (`S.O. 4850(E)` / `S.O. 6112(E)`)—why we do not deterministically map a CIN to a single ROC office.
     e) Why the validation engine is pure client-side TypeScript decoupled from React (instant bulk processing + easy migration to an API or MCA-enriched backend).

Keep the tone direct, technical, and free of filler or emojis.
```

---

### Demo Video Script (2.5–3 Minutes)

Keep your screen at 1080p, zoom the browser to 110% so text is readable, and talk calmly—no fluff.

* **0:00 – 0:25 | Hook & Core Insight**
  * *Screen:* Live deployed app on Vercel, clean landing state.
  * *Say:* "Hi, I'm Hemanth. I built this bulk CIN and LLPIN checker for FileSure with one core domain principle in mind: **structural validity is not legal verification**. Neither a CIN nor an LLPIN has a check digit, so a syntax check can never prove a company exists or is active on MCA. Everything in this tool—from the status badges to the data model—keeps offline decoding strictly separate from live MCA registry status."

* **0:25 – 1:15 | Live Bulk Demo & Happy Path**
  * *Screen:* Click **"Load Sample Batch"** → click **"Validate Identifiers"**. Show the summary pills populate. Click a valid CIN row to open the 6-segment visual breakdown drawer.
  * *Say:* "A CA or lawyer can paste hundreds of mixed CINs and LLPINs at once. The engine normalizes whitespace, casing, and duplicates, and immediately classifies companies versus LLPs. Clicking any CIN opens a 6-segment breakdown—listing status, 5-digit NIC code, state code, incorporation year, company class, and 6-digit ROC serial. Notice that for multi-ROC states like Maharashtra or Delhi, we intentionally avoid guessing a single ROC office since CINs don't encode district data."

* **1:15 – 1:55 | Edge Cases That Separate Production Tools from Regex Demos**
  * *Screen:* Filter by **"Warnings"** and **"Invalid"**. Point to: (1) an LLPIN row (`AAA1234` normalized to `AAA-1234`), (2) `L + PTC` warning, (3) Infosys (`L85110KA1981PLC013115`), and (4) a 20-char CIN + 8-digit DIN.
  * *Say:* "Here's where real Indian regulatory edge cases matter. First, for LLPINs, we normalize missing hyphens, but we explicitly mark State and Incorporation Year as 'Not encoded' instead of guessing from the alphabetical prefix. Second, we use a three-tier status—Valid, Warning, Invalid—so legacy anomalies like Infosys's old NIC code or a listed private company flag a warning instead of falsely rejecting a real entity. And if someone accidentally pastes an 8-digit DIN, an FCRN, or a 20-character CIN where Excel stripped a leading zero, the checker pinpoints the exact mistake instead of just saying 'Invalid format'."

* **1:55 – 2:30 | Export, Architecture & Tests**
  * *Screen:* Click **Download CSV**, then briefly switch to VS Code showing `src/engine/` folder and running `npm test` (green Vitest output), then flash `docs/ENGINEERING_DECISIONS.md`.
  * *Say:* "Users can filter and export clean CSV or JSON reports. Under the hood, the entire validation engine is pure TypeScript decoupled from React, backed by versioned JSON reference tables and automated Vitest edge-case tests. That means it handles large batches with zero backend latency today, and can plug straight into a live MCA lookup API tomorrow. I've also documented all domain trade-offs and verified regulatory sources in `ENGINEERING_DECISIONS.md`. Thanks for watching!"

---

Start with **Prompt 1** right now and get the engine + tests green tonight—once the core logic is locked and tested, the UI and video will be smooth sailing. Do you want to scaffold this with Vite + React or Next.js?

Powered by Gemini Exporter (https://www.ai-chat-exporter.com)
