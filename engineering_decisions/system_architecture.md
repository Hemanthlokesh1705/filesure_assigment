# System Architecture: CIN & LLPIN Validation and Decoding Application

**Target Product:** `filesure.in`  
**Target Users:** Chartered Accountants (CAs), Corporate Lawyers, Company Secretaries, and Business Owners  
**Document Scope:** High-level and internal system architecture, data management, deployment strategy, architectural decisions, quality attributes, and system diagrams. *(Implementation details, code, API contracts, and UI designs are intentionally excluded at this stage.)*

---

## 0. Domain Research Audit: Verified Facts, Conflicts & Unresolved Questions

Before making architectural decisions, a review of the two attached research documents (*CIN and LLPIN Reference* and *CIN and LLPIN Research Report*) revealed several verified domain truths, direct conflicts between the documents, and unresolved questions. The architecture is explicitly designed to handle these realities without making unsafe assumptions.

### A. Verified Facts (Architectural Invariants)
* **No Checksum Exists:** Neither CIN nor LLPIN contains a mathematical check digit. Structural validity **never** proves legal existence or active operational status.
* **Mutually Exclusive Formats:** CIN is a 21-character alphanumeric string (`L`/`U` prefix, no hyphen). LLPIN is a 7-character alphanumeric string (8 characters with the standard MCA hyphen, e.g., `AAA-1234`). There is zero structural overlap between them.
* **LLPIN Is an Opaque Sequential Key:** Under Rule 14(2) of the LLP Rules, 2009, LLPIN is assigned in one consecutive series. It encodes **no** state, ROC, incorporation year, or industry.
* **CIN Is Mutable:** A CIN can change upon listing/delisting (position 1, via manual CRF), object-clause industrial activity change (positions 2–6, via MGT-14), inter-state registered office shift (positions 7–8, via Rule 30 / INC-28), or company class conversion (positions 13–15, via Sec. 18 / INC-27). It does not change on a company name change.
* **No Public Live MCA API:** MCA does not provide an open, unauthenticated real-time lookup API (the portal is CAPTCHA-protected). Bulk snapshots exist periodically on `data.gov.in`, not as live operational verification.
* **NIC-2025 Is Not Used in CINs:** As of late 2026, MCA V3 forms still use 5-digit NIC-2008 codes. Six-digit NIC-2025 codes cannot fit into the 21-character CIN format without a statutory format change.
* **Incorporation Year Does Not Reliably Select NIC Revision:** Pre-2006 companies received CINs retroactively, and MGT-14 filings can overwrite positions 2–6 with NIC-2008 codes while keeping the original incorporation year.

### B. Conflicts Identified Across the Research Documents
The two research documents contradict each other on three important points. The architecture must isolate these in configurable reference data rather than hardcoding either side:

1. **Positions 7–8 (State Code vs. ROC Code & Post-Feb 2026 Codes):**
   * *CIN and LLPIN Reference (Audit)* concludes that positions 7–8 represent a **2-letter State/UT code**, that multi-ROC states share a single state code, and that codes like `PN`, `TZ`, `MR`, `ME`, `CT`, `UK`, and `LA` are officially unverified.
   * *CIN and LLPIN Research Report (Audit)* claims positions 7–8 represent an **ROC Jurisdiction Code** (e.g., `PN` = Pune, `TZ` = Coimbatore), asserts that 5 new codes (`DC`, `UW`, `MR`, `ME`, `WR`) were introduced on 16 February 2026, and lists Ladakh as `LH` instead of `LA`.
   * **Architectural Resolution:** The system will map positions 7–8 to **State/UT** as the primary decoded field and will **never** claim a deterministic single ROC office for multi-ROC states (`DL`, `MH`, `UP`, `WB`, `TN`). Disputed or newly claimed codes (`DC`, `UW`, `MR`, `ME`, `WR`, `PN`, `TZ`, `LA`, `LH`, `CT`, `UK`) will be stored in a separate, explicitly tagged reference tier (`unverified_or_empirical`) that emits a warning rather than a hard failure until verified against official `data.gov.in` master data.
2. **Zero Serial Numbers (`000000` in CIN / `0000` in LLPIN):**
   * Initially classified as a Hard Error, then downgraded in the audit to a **High-Severity Warning** because no official MCA specification formally bans them and legacy migration anomalies may exist.
   * **Architectural Resolution:** Treat `000000` and `0000` as configurable high-severity warnings by default, upgradable to hard errors only after empirical verification against full MCA master data.
3. **Expansions of Rare Company Classification Codes (`FLC`, `GAP`, `GAT`, `ULL`, `ULT`):**
   * Secondary sources conflict on whether `FLC` means *Financial Lease Company (Public)* or *Public Subsidiary of a Foreign Company*, and whether `GAP`/`GAT` stand for *General Association* or *Guarantee and Association*.
   * **Architectural Resolution:** Reference entries will carry a confidence/source tag (`official` vs. `secondary_unverified`), allowing the UI to display transparent descriptions without presenting disputed expansions as statutory fact.

### C. Assumptions & Unresolved Questions
* **Assumption:** The initial production release on `filesure.in` operates **100% offline** (deterministic structural validation and reference-table decoding) with no live MCA registry integration.
* **Assumption:** Typical user batches range from 1 to a few hundred identifiers pasted into a text area, though the system must enforce a safe upper bound per request to protect availability.
* **Unresolved Questions (Require Pre-Launch Data Verification):**
  1. Exhaustive empirical list of 2-letter jurisdiction codes and 3-letter class codes present in live `data.gov.in` RoC-wise master CSVs.
  2. Confirmation of whether `000000` (CIN) or `0000` (LLPIN) appear in any live MCA records.
  3. Exact active Registrar label for Sikkim (`SK`) in MCA V3 master data post-February 2026.

---

## 1. Overall Architecture

### Recommended Architecture Style: Modular Monolith with a Thin Web Client

The recommended architecture is a **Stateless Modular Monolith Backend** paired with a **Thin Single-Page Web Frontend**.

```mermaid
flowchart LR
    User["User\n(CA / Lawyer / Business Owner)"]
    CDN["Static Edge / CDN\n(filesure.in Frontend)"]
    WebApp["Thin Web Client\n(Batch Input, Results Table,\nExport & Filtering)"]
    Backend["Stateless Backend Service\n(Modular Monolith:\nValidation & Decoding Engine)"]
    RefData["Versioned Static\nReference Datasets\n(NIC, States, Classes, Rules)"]
    FutureMCA["Future Extension Seam:\nExternal MCA / Registry Adapter\n(Not active in v1)"]

    User -->|HTTPS| CDN
    CDN -->|Serves Web App| WebApp
    WebApp -->|Batch Validation Request| Backend
    Backend -->|In-Memory Read| RefData
    Backend -.->|Optional Future Lookup| FutureMCA
    Backend -->|Structured Batch Results| WebApp
```

### Why This Architecture Fits
* **Right-Sized Complexity:** The core workload is CPU-bound, deterministic string parsing and in-memory dictionary lookup. Microservices, message queues, or distributed caches would add operational overhead, network latency, and deployment cost without solving any real bottleneck.
* **Authoritative Single Source of Truth:** Running validation and decoding on the backend ensures that `filesure.in` controls the exact version of NIC tables, state mappings, and regulatory rules—preventing stale client-side caches and enabling future reuse (e.g., if `filesure.in` later exposes a B2B API or integrates MCA master-data lookups).
* **Stateless & Horizontally Scalable:** Because the backend holds no user session state and performs no database writes during validation, any instance can handle any batch request independently.
* **Clean Modularity:** Separating internal concerns (normalization, classification, CIN validation, LLPIN validation, decoding, reference data) into distinct modules keeps the codebase easy to test, audit, and evolve when MCA updates regulations (such as a future NIC-2025 transition).

---

## 2. Component Design

The system is divided into a **Frontend Presentation Layer** and a **Backend Processing Core** composed of six cohesive internal modules, plus one reserved extension seam.

```mermaid
flowchart TB
    subgraph Frontend ["Frontend Layer (Thin Web Client)"]
        UI_Input["Batch Input & Pre-Check UI"]
        UI_Results["Results Table, Diagnostics & Disclaimer UI"]
        UI_Export["Client-Side Export / Filter Module"]
    end

    subgraph Backend ["Backend Service (Modular Monolith)"]
        Gateway["Request Controller & Guardrails\n(Rate Limit, Size Cap, Payload Check)"]
        Normalizer["Input Normalizer & Batch Splitter\n(Trim, Uppercase, Line Tracking, Deduplication)"]
        Classifier["Identifier Classifier\n(CIN vs LLPIN vs Mistaken MCA IDs)"]

        subgraph Engines ["Validation & Decoding Core"]
            CIN_Val["CIN Structural Validator\n(Length, Regex, Year & Cross-Field Rules)"]
            LLPIN_Val["LLPIN Structural Validator\n(Length, Hyphen Normalization, Regex)"]
            Decoder["Domain Decoder\n(NIC Lookup, State/UT, Class, Metadata)"]
        end

        RefMgr["Reference-Data Manager\n(Versioned In-Memory Store:\nNIC-2008/2004/1998, States, Classes)"]
        Aggregator["Result Aggregator & Formatter\n(Batch Summary, Status Classification,\nRegistry Disclaimer Injection)"]
        MCASeam["[Reserved Seam] Registry Lookup Adapter\n(Returns UNVERIFIED in v1)"]
    end

    UI_Input --> Gateway
    Gateway --> Normalizer
    Normalizer --> Classifier
    Classifier --> CIN_Val
    Classifier --> LLPIN_Val
    CIN_Val --> Decoder
    LLPIN_Val --> Decoder
    Decoder --> RefMgr
    CIN_Val --> Aggregator
    LLPIN_Val --> Aggregator
    Decoder --> Aggregator
    Aggregator -.-> MCASeam
    Aggregator --> UI_Results
    UI_Results --> UI_Export
```

### Component Responsibilities & Communication

| Component | Responsibility | Communication |
| :--- | :--- | :--- |
| **Frontend Layer** | Accepts multi-line user input, displays per-line validation results, highlights hard errors vs. warnings, clearly separates *Structural Validity* from *MCA Verification*, and provides client-side filtering/export (e.g., CSV/Excel). | Sends a single batch request to the Backend Request Controller and renders the returned structured response. |
| **Request Controller & Guardrails** | Enforces payload size limits (e.g., max lines per batch), request timeouts, and rate limiting. Rejects malformed transport payloads before processing begins. | Invokes the Input Normalizer synchronously and returns the final payload from the Result Aggregator. |
| **Input Normalizer & Batch Splitter** | Splits multi-line input into individual line items, preserves original line numbers and raw input, skips empty/whitespace-only lines in batch mode, trims whitespace, uppercases characters, and tracks duplicate identifiers across the batch. | Passes a normalized list of line items (with normalization notes) to the Identifier Classifier. |
| **Identifier Classifier** | Inspects each normalized string to route it cleanly: 21-char candidate $\rightarrow$ CIN; 7/8-char candidate $\rightarrow$ LLPIN; known mistaken MCA IDs (e.g., 8-digit DIN, `F`-prefixed FCRN, 20-char CIN likely missing a leading zero from Excel) $\rightarrow$ targeted diagnostic error. | Routes each item independently to the CIN Validator, LLPIN Validator, or directly to the Result Aggregator with a classification error. |
| **CIN Structural Validator** | Executes deterministic syntax and domain-rule checks: exact 21-char length, segment character sets, listing status (`L`/`U`), future incorporation year (hard error), pre-1850 year (warning), `000000` serial (high-severity warning), and cross-field anomalies (e.g., `L` + `PTC`/`OPC` flagged as warning). | Sends syntax-valid CINs to the Domain Decoder; sends hard-invalid CINs (with exact segment-level error explanations) to the Result Aggregator. |
| **LLPIN Structural Validator** | Executes deterministic LLPIN checks: 7 or 8 char length, `^[A-Z]{3}-?\d{4}$` pattern, normalizes unhyphenated `AAA1234` to `AAA-1234` with a formatting warning, and flags `0000` serial as a high-severity warning. | Sends syntax-valid LLPINs to the Domain Decoder; sends hard-invalid LLPINs to the Result Aggregator. |
| **Domain Decoder** | Extracts and enriches only what is reliably encoded. For **CIN**: decodes listing status (with staleness caveat), 5-digit NIC code (NIC-2008 primary, fallback to NIC-2004/1998, surfacing ambiguity), State/UT (flagging multi-ROC states without guessing an exact ROC), incorporation year, company class (with confidence metadata), and 6-digit registration serial. For **LLPIN**: sets entity type to LLP, listing status to implicitly unlisted, and explicitly marks State, ROC, Incorporation Year, and Industry as *Not encoded in LLPIN*. | Queries the Reference-Data Manager in memory and passes decoded fields + semantic warnings to the Result Aggregator. |
| **Reference-Data Manager** | Loads versioned static datasets at application startup into read-only in-memory hash maps. Tracks dataset versions, effective dates (e.g., post-16 Feb 2026 ROC restructuring), and confidence tiers (`official`, `secondary_unverified`, `unverified_or_empirical`). | Exposes fast $O(1)$ read-only lookup methods to the Domain Decoder and Validators. |
| **Result Aggregator & Formatter** | Assembles per-line outcomes, attaches batch-level duplicate warnings, computes summary counts (total, valid, valid with warnings, invalid, companies, LLPs), and explicitly attaches `registry_status: UNVERIFIED` to every item. | Returns the complete structured batch result to the Request Controller. |
| **Registry Lookup Adapter (Reserved Seam)** | Architectural boundary for future MCA / `data.gov.in` integration. In v1, it acts as a no-op stub returning `UNVERIFIED`, ensuring the core validation engine never depends on external network availability. | Optional post-aggregation enrichment hook. |

---

## 3. Request Processing & Batch Execution Model

### Request Sequence (User Input to Results)

```mermaid
sequenceDiagram
    actor User as User (CA / Lawyer)
    participant FE as Web Frontend
    participant Ctrl as Request Controller
    participant Norm as Input Normalizer
    participant Core as Classifier, Validators & Decoder
    participant Ref as Reference-Data Manager
    participant Agg as Result Aggregator

    User->>FE: Pastes multi-line CINs & LLPINs and submits
    FE->>Ctrl: Sends batch input payload
    Ctrl->>Ctrl: Validate payload size & rate limit
    Ctrl->>Norm: Pass raw batch text
    Norm->>Norm: Split lines, skip blanks, trim, uppercase, detect duplicates
    loop For each non-empty line (Independent Processing)
        Norm->>Core: Pass normalized item + line number
        Core->>Core: Classify (CIN / LLPIN / Mistaken ID / Unknown)
        alt Structurally Valid Candidate
            Core->>Ref: Lookup NIC, State/UT, and Company Class
            Ref-->>Core: Return decoded metadata + confidence/warnings
            Core-->>Agg: Item Result (VALID or VALID_WITH_WARNINGS + decoded data)
        else Structurally Invalid
            Core-->>Agg: Item Result (INVALID + exact segment-level errors)
        end
    end
    Agg->>Agg: Compute batch summary & attach UNVERIFIED registry status
    Agg-->>Ctrl: Structured Batch Response
    Ctrl-->>FE: Return Batch Response
    FE-->>User: Render results table, errors, warnings & MCA disclaimer
```

### Independent Per-Identifier Batch Processing Workflow

A core requirement is **fault isolation per line**: a malformed string, unexpected Unicode character, or unknown legacy code on line 4 must never abort or corrupt the processing of lines 1–3 or 5–100.

```mermaid
flowchart TD
    Start(["Raw Line Item\n(from Batch Input)"]) --> EmptyCheck{"Empty or\nWhitespace-Only?"}
    EmptyCheck -->|Yes| Skip["Skip Line\n(Record as Ignored in Batch Summary)"]
    EmptyCheck -->|No| Normalize["Normalize: Trim & Uppercase\n(Record Normalization Note if Changed)"]

    Normalize --> DupCheck["Check Batch Duplicate Tracker\n(Attach DUPLICATE Warning if Seen Before)"]
    DupCheck --> Classify{"Classify Pattern"}

    Classify -->|21-char CIN Candidate| CIN_Syntax{"CIN Syntax &\nHard Rules Pass?\n(Regex, L/U, Year <= Current)"}
    Classify -->|7 or 8-char LLPIN Candidate| LLPIN_Syntax{"LLPIN Syntax Pass?\n(3 Letters + Optional Hyphen + 4 Digits)"}
    Classify -->|Known Other MCA ID\ne.g. DIN, FCRN, 20-char CIN| HintError["Hard Error: INVALID\n(Explain Mistaken ID Type /\nPossible Dropped Leading Zero)"]
    Classify -->|Unrecognized Format| GenericError["Hard Error: INVALID\n(Explain Length / Character Mismatch)"]

    CIN_Syntax -->|No| CIN_Err["Hard Error: INVALID\n(Report Exact Failing Segment:\nPos 1, 2-6, 7-8, 9-12, 13-15, or 16-21)"]
    CIN_Syntax -->|Yes| CIN_Decode["Decode Segments via Reference Data\n(NIC-2008 -> 2004/1998 Fallback,\nState/UT, Class, Year, Serial)"]

    LLPIN_Syntax -->|No| LLPIN_Err["Hard Error: INVALID\n(Report Exact Format / Character Issue)"]
    LLPIN_Syntax -->|Yes| LLPIN_Decode["Decode LLPIN\n(Entity=LLP, Listing=Unlisted,\nNormalize Hyphen if Missing,\nMark State/Year/NIC as Not Encoded)"]

    CIN_Decode --> WarnCheck{"Any Warnings?\n(Unknown Code, Legacy Alias,\n000000 Serial, L+PTC,\nPre-1850 Year, Duplicate)"}
    LLPIN_Decode --> WarnCheck

    WarnCheck -->|Yes| OutWarn(["Outcome: VALID_WITH_WARNINGS\n+ Decoded Data + Warnings\n+ registry_status: UNVERIFIED"])
    WarnCheck -->|No| OutValid(["Outcome: VALID\n+ Decoded Data\n+ registry_status: UNVERIFIED"])

    HintError --> OutInv(["Outcome: INVALID\n+ Actionable Error Details"])
    GenericError --> OutInv
    CIN_Err --> OutInv
    LLPIN_Err --> OutInv
```

### Outcome Taxonomy
Every processed line produces two strictly separated status dimensions:
1. **`structural_status` (Deterministic, Offline):**
   * `VALID`: Passes all syntax, domain, and reference-table checks with no anomalies.
   * `VALID_WITH_WARNINGS`: Passes syntax checks, but triggered one or more non-fatal warnings (e.g., missing LLPIN hyphen normalized, duplicate in batch, unknown/legacy NIC or state code, `L` + `PTC` anomaly, `000000`/`0000` serial, or disputed code expansion).
   * `INVALID`: Fails hard structural rules (wrong length, illegal characters, future incorporation year, invalid listing prefix, or mistaken identifier like DIN/FCRN).
2. **`registry_status` (External Verification State):**
   * Always `UNVERIFIED` in v1, ensuring users never mistake a format check for MCA registration or active legal status.

---

## 4. Data Management

### Organizing Reference Data & Validation Rules
All domain knowledge should be separated from application logic and stored as **version-controlled, structured static files (e.g., JSON)** bundled with the backend service and loaded into memory at startup:

1. **NIC Industry Datasets (`nic_2008`, `nic_2004`, `nic_1998`):**
   * Sourced directly from official MoSPI publications.
   * Indexed by 5-digit sub-class code, storing division, group, class, sub-class description, and revision tag.
   * Lookup order: Check `nic_2008` first; if absent, fall back to `nic_2004` and `nic_1998`. If a code exists in multiple revisions with materially different meanings, return the primary match with an ambiguity note.
2. **State / UT Jurisdiction Mappings (`cin_state_codes`):**
   * Maps 2-letter codes to canonical State/UT names, `is_multi_roc` boolean flag, `status` (`active`, `historical_alias`, `unverified_or_empirical`), and `effective_from` metadata.
   * Explicitly separates verified codes from disputed/empirical codes (`DC`, `UW`, `MR`, `ME`, `WR`, `PN`, `TZ`, `LA`, `LH`, `CT`, `UK`).
3. **Company Classification Codes (`cin_company_classes`):**
   * Maps 3-letter codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`) to descriptions, `status` (`current`, `historical_rare`), and `documentation_status` (`official`, `secondary_unverified`).
4. **Validation Rule Configuration (`validation_rules`):**
   * Externalizes tunable thresholds and severities (e.g., pre-1850 year warning threshold, `000000`/`0000` serial severity, max batch size) so regulatory updates require a configuration change rather than a code rewrite.

### Is a Database Necessary?
**No—a database is not necessary for v1 and would be overengineering.**

* **Data Volume Is Tiny:** The combined NIC-2008/2004/1998 tables (~2,500–3,000 entries), ~45 state/alias codes, and ~12 company class codes total **under 1 MB** of structured JSON. Loading this into in-memory hash maps at startup provides sub-millisecond $O(1)$ lookups with zero I/O latency.
* **Read-Only, Low-Churn Data:** MCA and MoSPI update these codebooks rarely (once every few years). Managing them in Git provides full audit history, pull-request review, automated validation tests, and instant rollback—features that are harder to replicate in a live database.
* **No User State Required:** The application does not require user accounts, saved history, or persistent storage in v1.

**When a Database *Would* Be Warranted (Future Evolution):**
* If `filesure.in` later ingests periodic `data.gov.in` MCA Company/LLP Master Data dumps (millions of records) to offer offline existence/name lookups, a dedicated read-optimized database (e.g., PostgreSQL or SQLite/DuckDB) will be introduced behind the **Registry Lookup Adapter** seam.

---

## 5. Deployment Architecture

The system can be deployed for `filesure.in` using **free or low-cost managed cloud tiers** with zero server administration.

```mermaid
flowchart LR
    DNS["DNS & TLS\n(filesure.in / checker.filesure.in)"]
    FE_Host["Static Frontend Hosting\n(Cloudflare Pages / Vercel / Netlify)\nFree Tier"]
    BE_Host["Stateless Backend Hosting\n(Render / Railway / Fly.io / Cloudflare Workers)\nFree or Low-Cost Tier"]
    Git["Git Repository\n(Code + Versioned Reference Datasets)\nCI/CD Auto-Deploy"]

    Git -->|Automated Build & Test| FE_Host
    Git -->|Automated Build & Test| BE_Host
    DNS -->|Static UI Requests| FE_Host
    DNS -->|Validation Requests| BE_Host
```

### Hosting Strategy
* **Frontend:** Deployed on a global static edge platform (such as **Cloudflare Pages** or **Vercel**). These offer generous free tiers, automatic HTTPS, instant CDN caching, and seamless custom subdomain routing (e.g., `cin.filesure.in` or `filesure.in/cin-checker`).
* **Backend:** Deployed on a low-cost serverless or container platform (such as **Cloudflare Workers**, **Render**, **Railway**, or **Fly.io**).
  * *Cold-Start Consideration:* Free-tier container hosts (like Render's free tier) spin down after inactivity, causing a 15–30 second cold start. For a professional product on `filesure.in`, either a **serverless edge runtime** (near-zero cold start, free tier) or a **low-cost always-on micro-instance** (~$5–$7/month) is recommended.
* **CI/CD & Reference Data Updates:** Both frontend and backend deploy automatically from the Git repository after automated unit and regression tests pass. Updating a NIC code or state alias is as simple as committing a dataset update.

---

## 6. Architectural Decisions

| Decision | Choice Made | Alternatives Considered | Rationale |
| :--- | :--- | :--- | :--- |
| **1. System Style** | Stateless Modular Monolith + Thin Web Client | Microservices; Pure Client-Side (Browser-only) | Microservices add unnecessary operational complexity for a deterministic CPU-bound workload. Pure client-side was rejected as the sole engine because shipping multi-revision NIC datasets to browsers increases bundle size, risks stale caches, and prevents `filesure.in` from reusing the engine as an API or adding MCA lookups later. |
| **2. Data Storage** | Version-controlled static JSON datasets loaded into memory | PostgreSQL / MongoDB | Reference data is <1 MB, read-only, and changes rarely. In-memory hash maps eliminate database hosting costs, connection management, and network latency while giving Git-backed auditability. |
| **3. Reference Lookup Failures** | Soft Warnings (`VALID_WITH_WARNINGS`) | Hard Errors (`INVALID`) | MCA21 contains decades of legacy anomalies (retired NIC codes like Infosys's `85110`, pre-bifurcation state codes, rare class codes). Hard-rejecting reference misses would falsely invalidate real Indian companies and destroy trust with CAs and lawyers. |
| **4. Structural vs. Registry Validity** | Two separate status fields (`structural_status` + `registry_status`) | Single `is_valid` boolean | Neither CIN nor LLPIN has a checksum. A single "Valid" badge misleads legal/financial professionals into assuming a fabricated or struck-off company is active. |
| **5. Multi-ROC State Handling** | Decode to State/UT + `is_multi_roc` flag; never guess a single ROC | Map each state code to a single default ROC | Post-16 February 2026 (S.O. 4850(E)), states like MH, DL, UP, WB, and TN are split by district across multiple ROCs. A CIN contains no district data, so guessing a single ROC would be factually wrong. |
| **6. Future MCA Integration** | Reserved Registry Lookup Adapter seam (stubbed as `UNVERIFIED` in v1) | Tightly coupling live MCA scraping or omitting any boundary | Live MCA scraping violates portal controls (CAPTCHA) and is brittle. A clean adapter seam lets `filesure.in` plug in `data.gov.in` snapshots or an authorized API later without refactoring the core engine. |

---

## 7. Quality Considerations

* **Maintainability:** Strict separation between validation logic, decoding logic, and static reference datasets means regulatory changes (e.g., new state aliases, verified `data.gov.in` codes, or future NIC-2025 adoption) can be applied by updating versioned data files without touching core control flow.
* **Reliability:** Per-line fault isolation guarantees that malformed input on one line never crashes the batch. Because the backend has no external database or third-party API dependencies in v1, availability is bound only by the hosting platform itself.
* **Performance:** All lookups execute in memory in $O(1)$ time. A batch of 500–1,000 identifiers can be normalized, validated, and decoded in a few milliseconds, well within interactive web response budgets.
* **Security:**
  * Enforce strict input size limits (e.g., maximum character count and maximum lines per batch) to prevent memory exhaustion or Denial-of-Service (DoS).
  * Use linear-time, non-backtracking regular expressions to prevent Regular Expression Denial of Service (ReDoS).
  * Apply rate limiting at the edge/controller layer and sanitize all echoed raw input in the frontend to prevent Cross-Site Scripting (XSS).
  * Avoid logging raw user-submitted batches in production logs to protect client confidentiality for CAs and lawyers conducting due diligence.
* **Scalability:** The stateless backend scales horizontally with zero coordination. Static frontend assets are served from a global CDN, absorbing traffic spikes effortlessly.
* **Testability:** Because every validation and decoding module is a pure, deterministic function over in-memory reference data, the system supports exhaustive automated unit testing—including golden test suites for real-world edge cases (e.g., Infosys legacy NIC `85110`, unhyphenated LLPINs, `L` + `PTC` debt-listed anomalies, 20-char Excel-truncated CINs, mistaken DIN/FCRN inputs, and multi-ROC states).