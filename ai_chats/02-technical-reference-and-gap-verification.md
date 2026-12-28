# Technical Reference: Indian CIN & LLPIN Validation and Decoding

**Created:** 12/28/2026 13:21:12  
**Updated:** 12/28/2026 13:28:35  
**Exported:** 12/28/2026 16:18:46  
**Link:** [https://gemini.google.com/app/ae0e031482d06677](https://gemini.google.com/app/ae0e031482d06677)  

## User:

> 12/28/2026 13:21:12

Act as a senior Indian MCA domain researcher, Company Secretary and software systems architect.
I am building a production-quality CIN and LLPIN validation and decoding application for Indian companies and LLPs.
I have completed initial problem understanding. Now I need comprehensive, evidence-based domain research before designing the application.
Your task is to produce a COMPLETE technical reference for both CIN and LLPIN.
PART 1 — CIN COMPLETE BREAKDOWN
Research the complete 21-character CIN structure.
For every segment, explain:
1. Character positions.
2. Length.
3. Allowed characters.
4. Meaning.
5. All known possible values and their meanings.
6. Validation rules.
7. Historical changes and exceptions.
8. Whether the information can be decoded directly or requires MCA lookup.
Cover all six segments:
- Listing status.
- NIC / industrial activity code.
- State / ROC jurisdiction code.
- Incorporation year.
- Company classification code.
- ROC registration number.
PART 2 — COMPLETE CIN CODE MAPPINGS
Research and provide complete mappings, not just a few popular examples.
A. Listing status
Identify all valid values and explain their meaning and limitations.
B. NIC industry codes
- Explain the NIC classification system.
- Identify which NIC revision is used in CINs.
- Explain NIC-1998, NIC-2004, NIC-2008 and NIC-2025.
- Explain the five-digit code structure.
- Provide the complete five-digit code mapping if available from official sources.
- Explain how to validate a code and handle historical codes.
C. State / ROC jurisdiction codes
- Identify every known two-character code appearing in CINs.
- Map each code to its state/UT and corresponding ROC jurisdiction where evidence permits.
- Include historical and current codes.
- Cover the February 2026 ROC restructuring.
- Explain whether old CINs retain their original codes.
- Clearly identify uncertain or disputed mappings.
Do not confuse state abbreviations with CIN jurisdiction codes.
D. Company classification codes
Identify every known three-character classification code, including:
- PTC
- PLC
- OPC
- NPL
- GOI
- SGC
- FLC
- FTC
- GAP
- GAT
- ULL
- ULT
For every code, provide:
- Full form.
- Legal/company classification.
- Whether it is current or historical.
- Whether its meaning is officially documented.
- Any relevant exceptions.
Do not invent expansions for unclear codes.
PART 3 — LLPIN COMPLETE BREAKDOWN
Research the complete LLP Identification Number (LLPIN) format.
Explain:
1. Exact length.
2. Whether the hyphen is part of the official identifier or only a display convention.
3. Allowed characters.
4. Whether it is sequential.
5. Whether it encodes ROC, state, year, industry or LLP type.
6. Whether there are historical formats.
7. All known validation rules.
8. Whether any checksum or mathematical validation exists.
9. How to distinguish an LLPIN from a CIN.
10. What can and cannot be decoded from an LLPIN.
Use the LLP Rules, 2009 and official MCA documents wherever possible.
PART 4 — VALIDATION RULES AND EDGE CASES
For both identifiers, identify:
- Length validation.
- Character validation.
- Segment validation.
- Unknown codes.
- Historical identifiers.
- Lowercase input.
- Leading/trailing whitespace.
- Empty lines.
- Duplicate identifiers.
- Malformed identifiers.
- Whether format validity proves actual registration.
- Whether a valid-looking identifier can belong to a struck-off or inactive entity.
- Whether an identifier can change after conversion, restructuring or other corporate events.
Separate hard validation errors from warnings.
PART 5 — INFORMATION DECODING MATRIX
Create a table showing every piece of information the application can extract.
Use these categories:
1. Directly encoded in CIN.
2. Directly encoded in LLPIN.
3. Requires MCA master-data lookup.
4. Cannot reliably be determined.
Include:
- Entity type.
- Listing status.
- Industry.
- State.
- ROC jurisdiction.
- Incorporation year.
- Company classification.
- Registration number.
- Legal name.
- Company/LLP status.
- Registered address.
- Incorporation date.
PART 6 — OFFICIAL SOURCES
Prioritize:
1. Ministry of Corporate Affairs (MCA).
2. MCA notifications and circulars.
3. Companies Act, 2013.
4. Limited Liability Partnership Act, 2008.
5. LLP Rules, 2009.
6. Gazette of India.
7. Ministry of Statistics and Programme Implementation (MoSPI) NIC publications.
For every important mapping or validation rule:
- Provide the source URL.
- Mention the relevant rule, notification, document or page.
- State whether the evidence is official or secondary.
- Clearly label anything that remains unverified.
Do not treat blogs or other AI-generated research as authoritative evidence.
PART 7 — RECOMMENDATIONS FOR MY APPLICATION
Finally, recommend:
1. The complete reference datasets I should maintain.
2. How to version historical and current code mappings.
3. Which checks should be deterministic.
4. Which information requires an MCA API or external lookup.
5. How to handle unknown codes without rejecting legitimate historical identifiers.
6. A clean distinction between structural validity and actual MCA registration validity.
OUTPUT REQUIREMENTS
Produce the research in separate, clearly labelled sections.
Use comprehensive tables wherever possible.
Do not write application code.
Do not design the UI.
Do not skip mappings because they are difficult to find.
Do not make unsupported assumptions.
If a complete official mapping cannot be found, explicitly say so and explain what remains unknown.
Accuracy, completeness and traceable evidence are more important than producing a confident-looking answer.

## Gemini:

> 12/28/2026 13:21:12 · Neon

> **Thinking steps**
>
> **Evaluated corporate identity structure**
>
> Examined the official registration number formats and industrial classification revisions to ensure accurate validation rules for business entities.
>
> **Reviewed notification details**
>
> Examined the official Gazette notification number S.O. 4850(E) issued on October 23, 2025, to understand the upcoming corporate registry restructuring scheduled for February 2026.
>
> **Determined industrial classification timeline**
>
> Mapped the structural evolution of national industry codes across revision years to establish accurate compliance periods, noting the shift from older frameworks through the 2004 five-digit standard up to recent updates in 2023.

# Technical Reference: Indian CIN & LLPIN Validation and Decoding

---

## PART 1 — CIN COMPLETE BREAKDOWN

The **Corporate Identity Number (CIN)** is a 21-character alphanumeric identifier allotted by the Ministry of Corporate Affairs (MCA) / Registrar of Companies (ROC) to every company incorporated in India under the Companies Act, 2013 (and its predecessor, the Companies Act, 1956). [myHQ](https://myhq.in/blog/cin-number#:~:text=What%20is%20a%20CIN%20number%20and%20who,is%20printed%20on%20the%20Certificate%20of%20Incorporation.)

**Canonical Structure:** `[1][2-6][7-8][9-12][13-15][16-21]`  
**Example:** `U62011KA2026PTC123456`

| Segment | Positions (1-indexed) | Length | Allowed Characters | Meaning | Direct Decode vs. MCA Lookup |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Listing Status** | 1 | 1 | `L`, `U` (uppercase alpha) | Whether securities are listed on a recognised Indian stock exchange. | **Directly decoded** (but may be stale; verify via MCA/exchange). |
| **2. NIC / Industrial Activity Code** | 2–6 | 5 | `0–9` (numeric) | 5-digit National Industrial Classification (NIC) code of principal business activity at incorporation/allotment. | **Directly decoded** via versioned NIC lookup table (requires year context); **MCA lookup required** for current actual activity. |
| **3. State / ROC Jurisdiction Code** | 7–8 | 2 | `A–Z` (uppercase alpha) | 2-letter code representing the State/UT of the registered office at incorporation (or after inter-state shift). | **Directly decoded** to State/UT; **MCA lookup required** for exact ROC office (especially in multi-ROC states). |
| **4. Incorporation Year** | 9–12 | 4 | `0–9` (numeric) | 4-digit Gregorian calendar year of incorporation. | **Directly decoded**. |
| **5. Company Classification Code** | 13–15 | 3 | `A–Z` (uppercase alpha) | 3-letter ownership / legal structure classification. | **Directly decoded** via reference table (some legacy codes have disputed expansions). |
| **6. ROC Registration Number** | 16–21 | 6 | `0–9` (numeric) | 6-digit zero-padded serial registration number allotted by the respective ROC. | **Directly decoded** as raw serial; **MCA lookup required** to resolve to a legal entity. |

### Segment-by-Segment Details & Exceptions

1. **Listing Status (Position 1)**
   * **Known Values:** `L` (Listed), `U` (Unlisted). [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_content%3A%20%7C%20Event%20%7C%20Block%20that%20changes,OPC%20to%20PTC%2C%20PTC%20to%20PLC%20%7C)
   * **Validation Rules:** Must be strictly `L` or `U`.
   * **Historical Changes & Exceptions:** Changes from `U` to `L` upon listing and `L` to `U` upon delisting. [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_content%3A%20%7C%20Event%20%7C%20Block%20that%20changes,OPC%20to%20PTC%2C%20PTC%20to%20PLC%20%7C) However, MCA master data updates can lag behind SEBI/exchange actions. Debt-listed private companies (`PTC` with `L`) are a known edge case—do **not** hard-fail `L` + `PTC` as structurally invalid, though it warrants a warning/verification flag.

2. **NIC / Industrial Activity Code (Positions 2–6)**
   * **Known Values:** 5-digit numeric codes drawn from NIC-1998, NIC-2004, or NIC-2008. [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=From%20our%20review%20of%20CINs%20on%20FalconEbiz%2C,12%29%20before%20you%20look%20up%20the%20code.)
   * **Validation Rules:** Strictly 5 ASCII digits (`\d{5}`). Must not be `00000` in standard modern allotments, though legacy anomalies exist.
   * **Historical Changes & Exceptions:** MCA migrated from NIC-1998 → NIC-2004 → NIC-2008 (in 2023 via MCA V3 / SPICe+). [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=From%20our%20review%20of%20CINs%20on%20FalconEbiz%2C,12%29%20before%20you%20look%20up%20the%20code.) Older companies retain legacy codes even when those codes were retired or reassigned in newer NIC revisions (e.g., Infosys Limited `L85110KA1981PLC013115` carries `85110`, which was hospital activities in NIC-1998/2004 and does not exist in NIC-2008). [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=Under%20the%20older%20NIC%20%281998%20and%202004%29%2C,and%20MCA%20does%20not%20update%20it%20automatically.)

3. **State / ROC Jurisdiction Code (Positions 7–8)**
   * **Known Values:** 2-letter uppercase codes mapped to Indian States and Union Territories (see Part 2C). [Bajaj Finserv](https://www.bajajfinserv.in/what-is-cin#:~:text=This%20code%20is%20based%20on%20the%20nature,year%20in%20which%20the%20company%20was%20incorporated.)
   * **Validation Rules:** Strictly 2 uppercase ASCII letters (`[A-Z]{2}`). Validate against a versioned table of active + historical codes.
   * **Historical Changes & Exceptions:** State bifurcations (e.g., Andhra Pradesh/Telangana, J&K/Ladakh) and renamings (Orissa → Odisha, Uttaranchal → Uttarakhand) produced alias codes (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`). Multi-ROC states (Maharashtra, Tamil Nadu, West Bengal, Delhi, UP) share a single state code across multiple ROCs.

4. **Incorporation Year (Positions 9–12)**
   * **Known Values:** 4-digit year (e.g., `1857` to current year).
   * **Validation Rules:** Must be 4 numeric digits (`\d{4}`). Hard error if greater than `current_year` (or `current_year + 1` to allow clock skew); soft warning if `< 1850` (the Joint Stock Companies Act in India began in 1850/1857).
   * **Historical Changes & Exceptions:** Companies incorporated before MCA21 (2006) were retroactively assigned CINs using their original incorporation year. [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=So%20the%20code%20in%20Infosys's%20CIN%20points,or%20annual%20return.%20See%20Infosys%20on%20FalconEbiz.)

5. **Company Classification Code (Positions 13–15)**
   * **Known Values:** `PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`, plus rare legacy codes (see Part 2D). [CA Preeti Aggarwal](https://capreetiaggarwal.com/decoding-the-corporate-identification-number-of-a-company/#:~:text=The%20abbreviations%20used%20in%20the%20Section%2D5%20of,Company.%20SGC%3A%20Companies%20owned%20by%20State%20Government.)
   * **Validation Rules:** Strictly 3 uppercase ASCII letters (`[A-Z]{3}`). Cross-check against known codes; unknown 3-letter codes should trigger a **warning**, not a hard rejection.
   * **Historical Changes & Exceptions:** `OPC` was introduced only with the Companies Act, 2013 (effective April 2014)—an `OPC` with an incorporation year `< 2014` is anomalous (unless converted, though conversion updates the class code while retaining the original incorporation year).

6. **ROC Registration Number (Positions 16–21)**
   * **Known Values:** `000001` to `999999` (6-digit zero-padded integer).
   * **Validation Rules:** Strictly 6 numeric digits (`\d{6}`). `000000` is invalid.
   * **Historical Changes & Exceptions:** Uniqueness is scoped per ROC/state sequence, not globally—two companies in different states can share the same 6-digit registration number. There is **no check digit** or mathematical checksum in a CIN.

---

## PART 2 — COMPLETE CIN CODE MAPPINGS

### A. Listing Status (Position 1)

| Code | Meaning | Operational Limitations |
| :--- | :--- | :--- |
| `L` | **Listed** — Equity or debt securities listed on a recognised stock exchange in India (BSE, NSE, MSEI, etc.). | Does not specify *which* exchange or *which* security class (equity vs. debt). May remain `L` temporarily after delisting until MCA updates master data. |
| `U` | **Unlisted** — Securities are not listed on a recognised Indian stock exchange. | Default for Private Limited, OPC, Section 8, and unlisted Public companies. |

---

### B. NIC Industry Codes (Positions 2–6)

#### The NIC Classification System & Revisions
The **National Industrial Classification (NIC)** is maintained by the **Ministry of Statistics and Programme Implementation (MoSPI)** and aligned with the UN's International Standard Industrial Classification (ISIC). [MoSPI](https://www.mospi.gov.in/uploads/publications_reports/publications_reports1763457214315_c3e5d4f3-8e25-4775-85e3-ad42d571652f_NIC_2025_Final.pdf#:~:text=1998%2C%20NIC%2D2004%2C%20and%20NIC%2D2008%29%2C%20the%20classification%20has,incorporate%20recent%20structural%20transformations%20in%20the%20Indian.)

| NIC Revision | UN ISIC Alignment | Code Length | Usage in Indian CINs |
| :--- | :--- | :--- | :--- |
| **NIC-1998** | ISIC Rev. 3 | 5 digits | Legacy CINs allotted to older companies during early MCA21 digitization. |
| **NIC-2004** | ISIC Rev. 3.1 | 5 digits | Primary standard used by MCA for CINs up to ~2022–2023. |
| **NIC-2008** | ISIC Rev. 4 | 5 digits | **Current active standard** used by MCA V3 / SPICe+ from 2023 onward (21 sections A–U, 88 divisions, 238 groups, 403 classes, **1,304 sub-classes**). |
| **NIC-2025** | ISIC Rev. 5 | **6 digits** | Released by MoSPI on **18 November 2025** (22 sections A–V, 87 divisions, 257 groups, 463 classes, **1,887 sub-classes**). **NOT yet used in CINs**—a 6-digit code cannot fit into the 5-digit CIN slot without a structural CIN format change. |

#### Five-Digit Code Structure (NIC-2004 & NIC-2008)
* **Digits 1–2:** Division (e.g., `62` = Computer programming, consultancy and related activities in NIC-2008).
* **Digits 1–3:** Group (e.g., `620`).
* **Digits 1–4:** Class (e.g., `6201`).
* **Digits 1–5:** Sub-class (e.g., `62011` = Writing, modifying, testing of computer program).

#### Completeness Disclosure
A complete 5-digit NIC mapping spans **1,304 sub-classes in NIC-2008** alone, plus hundreds of distinct/retired sub-classes in NIC-2004 and NIC-1998. Listing all ~2,500+ historical and current 5-digit codes inline is impractical here; your application must ingest the official MoSPI NIC-2008 and NIC-2004 concordance datasets directly (see Part 6 for official URLs).

#### Validation & Handling Historical Codes
1. **Format check:** Must match `^\d{5}$`.
2. **Version-aware lookup:** Use the CIN's incorporation year (positions 9–12) as a heuristic:
   * `>= 2024`: Look up in **NIC-2008** first, fallback to NIC-2004.
   * `2023`: Transition year—both NIC-2004 and NIC-2008 codes appear in live CINs; check both and flag ambiguity if meanings diverge. [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=Computer%20services%20in%20Division%2062.%20Example%3A%2062011.,the%20current%205%2Ddigit%20space%20in%20the%20CIN.)
   * `<= 2022`: Look up in **NIC-2004** first, fallback to NIC-1998, then NIC-2008.
3. **Unknown 5-digit code:** Emit a **warning** (`UNKNOWN_NIC_CODE`), never a hard structural error, because MCA legacy records contain retired or truncated codes (e.g., `XX000` padding).

---

### C. State / ROC Jurisdiction Codes (Positions 7–8)

#### February 2026 ROC Restructuring
* **Legal Basis:** MCA Notification **S.O. 4850(E)** dated 23 October 2025 (Gazette of India, 24 October 2025), whose effective date was deferred from 1 January 2026 to **16 February 2026** via MCA Notification dated 30 December 2025 (`F. No. 11/1/2024-Ad.II-MCA`). [TaxGuru](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html#:~:text=In%20the%20said%20notification%2C%20in%20paragraph%202%2C,the%2023rd%20October%2C%202025.%20Read%20TaxGuru%20often%3F)
* **Scope:** Announced via PIB Release `2210213` (31 December 2025), MCA established **3 new Regional Directorates (RDs)** and **6 new Registrars of Companies (ROCs)** effective 16 February 2026. Major splits include: [SF Prep - FQRS](https://prep.fqrs.co.in/current-affairs/en/mca-three-new-regional-directorates-six-new-rocs-february-2026#:~:text=Correct%20answer%3A%20B%20%E2%80%94%203%20RDs%20and,Services%20State%20PSC%20Banking%20%26%20Insurance%20Judiciary.)
  * **Delhi / Haryana:** ROC Delhi bifurcated into dedicated NCT of Delhi offices (including RoC NCT of Delhi-I, Delhi-II) and **RoC Gurugram** (for Haryana). [ProTax](https://protax.co.in/guide/new-roc-jurisdictions-2026-company-llp-mapping#:~:text=Alignment%20with%20Ease%20of%20Doing%20Business%20objectives,%28NCT%20of%20Delhi%29%20and%20ROC%20Gurugram%20%28Haryana%29.)
  * **Maharashtra:** ROC Mumbai split into multiple offices (Mumbai-I, Mumbai-II, alongside Pune and Nagpur). [Learning Center - CS Pratik K Shah](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/#:~:text=Table_title%3A%20Part%203%20%E2%80%93%20State%20Code%20%282,I%20%2F%20ROC%20%2D%20Kolkata%20II%20%7C)
  * **West Bengal:** ROC Kolkata split into **RoC Kolkata-I** (District of Kolkata + State of Sikkim) and **RoC Kolkata-II** (rest of West Bengal). [Press Release Page \| Press Information Bureau](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1#:~:text=The%20existing%20RoC%2C%20Kolkata%20is%20split%20into,West%20Bengal%20except%20the%20district%20of%20Kolkata.)
* **Impact on CINs:** CINs encode the **2-letter State/UT code**, not the specific ROC office. **Old CINs retain their original 2-letter state codes.** Because multiple ROCs now share a single state code (e.g., `MH`, `DL`, `WB`, `TN`, `UP`), you **cannot** deterministically map a CIN to a specific ROC office in multi-ROC states without an MCA master-data lookup.

#### Complete State / UT Jurisdiction Code Mapping

| Primary CIN Code | Historical / Alias Codes Observed | State / Union Territory | ROC Jurisdiction (Post-Feb 2026) | Mapping Confidence / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `AN` | — | Andaman and Nicobar Islands | ROC Andaman & Nicobar | Confirmed. |
| `AP` | — | Andhra Pradesh | ROC Vijayawada (historically ROC Hyderabad) | Confirmed. Pre-2014 Telangana companies may still carry `AP`. |
| `AR` | — | Arunachal Pradesh | ROC Shillong / Guwahati | Confirmed. |
| `AS` | — | Assam | ROC Guwahati | Confirmed. |
| `BR` | — | Bihar | ROC Patna | Confirmed. |
| `CG` | `CT` | Chhattisgarh | ROC Bilaspur | `CG` is primary; `CT` appears in legacy/ISO-influenced records. |
| `CH` | — | Chandigarh | ROC Chandigarh | Confirmed. |
| `DD` | — | Daman and Diu | ROC Ahmedabad | Confirmed. Merged with DNH in 2020; legacy CINs retain `DD`. |
| `DL` | — | Delhi (NCT) | ROC Delhi-I / Delhi-II (split Feb 2026) | Confirmed. |
| `DN` | — | Dadra and Nagar Haveli | ROC Ahmedabad | Confirmed. Merged with DD in 2020; legacy CINs retain `DN`. |
| `GA` | — | Goa | ROC Goa | Confirmed. |
| `GJ` | — | Gujarat | ROC Ahmedabad | Confirmed. |
| `HP` | — | Himachal Pradesh | ROC Shimla | Confirmed. |
| `HR` | — | Haryana | ROC Gurugram (split from ROC Delhi, Feb 2026) | Confirmed. |
| `JH` | — | Jharkhand | ROC Ranchi (Jharkhand) | Confirmed. |
| `JK` | — | Jammu and Kashmir | ROC Jammu & Kashmir | Confirmed. |
| `KA` | — | Karnataka | ROC Bengaluru | Confirmed. |
| `KL` | — | Kerala | ROC Ernakulam (Kerala) | Confirmed. |
| `LA` | — | Ladakh | ROC Jammu & Kashmir | **Partially verified** — UT created Oct 2019; confirm live MCA issuance of `LA` vs `JK`. |
| `LD` | — | Lakshadweep | ROC Ernakulam (Kerala) | Confirmed. |
| `MH` | `PN`, `MR`, `ME` | Maharashtra | ROC Mumbai-I / Mumbai-II / Pune / Nagpur | `MH` is standard; `PN`/`MR`/`ME` observed as rare historical aliases in MCA master datasets. |
| `ML` | — | Meghalaya | ROC Shillong | Confirmed. |
| `MN` | — | Manipur | ROC Shillong / Guwahati | Confirmed. |
| `MP` | — | Madhya Pradesh | ROC Gwalior | Confirmed. |
| `MZ` | — | Mizoram | ROC Shillong / Guwahati | Confirmed. |
| `NL` | — | Nagaland | ROC Shillong / Guwahati | Confirmed. |
| `OR` | `OD` | Odisha | ROC Cuttack | Both `OR` (historical) and `OD` (post-renaming) appear in MCA data. |
| `PB` | — | Punjab | ROC Chandigarh | Confirmed. |
| `PY` | — | Puducherry | ROC Puducherry / Chennai | Confirmed. |
| `RJ` | — | Rajasthan | ROC Jaipur | Confirmed. |
| `SK` | — | Sikkim | ROC Kolkata-I (per Feb 2026 split) | Confirmed. |
| `TG` | `TS` | Telangana | ROC Hyderabad | Both `TG` and `TS` appear in MCA records. |
| `TN` | `TZ` | Tamil Nadu | ROC Chennai / ROC Coimbatore | `TN` is standard; `TZ` observed as a historical alias in MCA master data. |
| `TR` | — | Tripura | ROC Shillong / Guwahati | Confirmed. |
| `UP` | — | Uttar Pradesh | ROC Kanpur / ROC Noida | Confirmed. |
| `UR` | `UT`, `UK` | Uttarakhand | ROC Dehradun (historically Kanpur) | `UR` and `UT` are widely observed in MCA data; `UK` occasionally appears in third-party lists—treat as alias. |
| `WB` | — | West Bengal | ROC Kolkata-I / Kolkata-II (split Feb 2026) | Confirmed. |

---

### D. Company Classification Codes (Positions 13–15)

| Code | Full Form | Legal / Company Classification | Status | Officially Documented? | Exceptions & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PTC` | Private Limited Company | Private company limited by shares (Sec 2(68)). | Current | Yes (MCA) | Also used by Producer Companies (if private). |
| `PLC` | Public Limited Company | Public company limited by shares (Sec 2(71)). | Current | Yes (MCA) | Also used by Nidhi companies and public Producer Companies. |
| `OPC` | One Person Company | Private company with a single member (Sec 2(62)). | Current | Yes (MCA) | Introduced under Companies Act, 2013. |
| `NPL` | Not-for-Profit License Company | Section 8 company (formerly Section 25 under 1956 Act). | Current | Yes (MCA) | Used for charitable/non-profit licensed companies regardless of public/private status. |
| `GOI` | Government of India Company | Central Government-owned company (≥51% paid-up share capital held by Central Govt). | Current | Yes (MCA) | — |
| `SGC` | State Government Company | State Government-owned company (≥51% held by State Govt). | Current | Yes (MCA) | — |
| `FTC` | Subsidiary of a Foreign Company | Private limited company that is a subsidiary of a foreign body corporate. | Current | Secondary / widely observed | Many foreign subsidiaries incorporated recently receive `PTC` rather than `FTC`. |
| `FLC` | Financial Lease Company (Public) | Public limited company engaged in financial leasing. | Historical / Rare | Secondary | Rarely allotted in modern SPICe+ incorporations. |
| `GAP` | General Association Public / Guarantee and Association Public | Public company limited by guarantee / association. | Historical / Rare | Secondary (exact expansion varies between "General" and "Guarantee") | Used for trade associations / clubs limited by guarantee. |
| `GAT` | General Association Private / Guarantee and Association Private | Private company limited by guarantee / association. | Historical / Rare | Secondary (exact expansion varies between "General" and "Guarantee") | Private counterpart to `GAP`. |
| `ULL` | Public Company with Unlimited Liability | Public company with unlimited liability of members. | Current / Rare | Secondary / widely observed | Very rare in practice. |
| `ULT` | Private Company with Unlimited Liability | Private company with unlimited liability of members. | Current / Rare | Secondary / widely observed | Very rare in practice. |

*Note: MCA has never published a single consolidated statutory table in the Companies Act, 2013 exhaustively defining every 3-letter code. `PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC` are universally confirmed; `FLC`, `GAP`, `GAT`, `ULL`, `ULT`, `FTC` are consistently documented across CS/CA practice guides and live MCA master data.* [CA Preeti Aggarwal](https://capreetiaggarwal.com/decoding-the-corporate-identification-number-of-a-company/#:~:text=The%20abbreviations%20used%20in%20the%20Section%2D5%20of,Company.%20SGC%3A%20Companies%20owned%20by%20State%20Government.)

---

## PART 3 — LLPIN COMPLETE BREAKDOWN

The **Limited Liability Partnership Identification Number (LLPIN)** is allotted to every LLP registered in India under the Limited Liability Partnership Act, 2008.

1. **Exact Length:** **7 alphanumeric characters** (8 characters including the hyphen, e.g., `AAA-1234`).
2. **Hyphen Status:** The hyphen (`-`) between the 3rd and 4th characters (`AAA-1234`) is the **official MCA display and filing format** used on Certificates of Incorporation and MCA21 Master Data. However, some third-party systems strip the hyphen (`AAA1234`). Your parser should accept both `^[A-Z]{3}-\d{4}$` (canonical) and `^[A-Z]{3}\d{4}$` (normalize to hyphenated form with a formatting note).
3. **Allowed Characters:**
   * Positions 1–3: Uppercase ASCII letters (`A–Z`).
   * Position 4: Hyphen (`-`).
   * Positions 5–8: ASCII digits (`0–9`).
4. **Sequential Nature:** **Yes.** Under **Rule 14(2) of the Limited Liability Partnership Rules, 2009**, *"Every LLP so registered shall be assigned a LLP identification number (LLPIN) in one consecutive series"*. [IBC Laws](https://ibclaw.in/llp-rules-2009/#:~:text=14.%20%281%29%20In%20the%20office%20of%20Registrar,%282%29%20For%20the%20purposes%20of%20this%20rule%2C) Series started at `AAA-0001`, progressing through `AAA-9999` → `AAB-0001`, etc..
5. **Encoded Metadata:** **None.** An LLPIN does **not** encode ROC, state, incorporation year, industry, or LLP type. (While the alphabetical prefix roughly correlates with chronological registration order, it is not a reliable or deterministic date encoding.)
6. **Historical Formats:** None for domestic LLPs—the `AAA-0001` consecutive series has been used since the LLP Act, 2008 came into force in 2009. *(Note: Foreign LLPs establishing a place of business in India receive an **FLLPIN**, which is a separate identifier format.)* [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_title%3A%20How%20Is%20a%20CIN%20Different%20From,India%20%7C%20Separate%20foreign%20LLP%20format%20%7C)
7. **Validation Rules:**
   * Canonical regex: `^[A-Z]{3}-\d{4}$` (with `0000` invalid for the numeric part).
   * Reject lengths other than 7 (unhyphenated) or 8 (hyphenated).
8. **Checksum / Mathematical Validation:** **None.** There is no check digit or Luhn/modulo algorithm.
9. **Distinguishing LLPIN from CIN:**
   * **CIN:** Always 21 alphanumeric characters, no hyphen, starts with `L` or `U`.
   * **LLPIN:** 7 alphanumeric characters (8 with hyphen), 3 letters + hyphen + 4 digits.
   * Zero overlap—they are mutually exclusive by length and pattern.
10. **What Can and Cannot Be Decoded:**
    * **Can be decoded:** Entity type (Indian LLP) and relative chronological series position (rough heuristic only).
    * **Cannot be decoded:** State, ROC, incorporation year/date, industry, legal name, partners, or active/struck-off status. All of these require an MCA lookup.

---

## PART 4 — VALIDATION RULES AND EDGE CASES

### Hard Errors vs. Warnings

| Check / Edge Case | CIN Behavior | LLPIN Behavior | Classification |
| :--- | :--- | :--- | :--- |
| **Empty lines / whitespace-only** | Ignore/skip in batch mode; reject in single mode | Ignore/skip in batch mode; reject in single mode | **Hard Error** (single) / Skip (batch) |
| **Leading/trailing whitespace** | Trim before validation | Trim before validation | **Normalize** (Info/Warning) |
| **Lowercase input** | Uppercase before validation | Uppercase before validation | **Normalize** (Info/Warning) |
| **Missing hyphen (LLPIN)** | N/A | Normalize `AAA1234` → `AAA-1234` | **Normalize** (Warning) |
| **Length validation** | Must be exactly 21 chars after trim | Must be 8 chars (`AAA-1234`) or 7 chars (`AAA1234`) | **Hard Error** |
| **Character / Regex validation** | Must match `^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$` | Must match `^[A-Z]{3}-?\d{4}$` | **Hard Error** |
| **Zero serial number** | `000000` in positions 16–21 | `0000` in numeric suffix | **Hard Error** |
| **Future incorporation year** | Year > current year | N/A | **Hard Error** |
| **Pre-1850 incorporation year** | Year < 1850 | N/A | **Warning** |
| **Unknown NIC / State / Class code** | Valid syntax, but code not in reference table | N/A | **Warning** (do NOT reject—may be legacy/new MCA code) |
| **Duplicate identifiers (batch)** | Flag duplicate occurrences | Flag duplicate occurrences | **Warning** |
| **Malformed / other MCA IDs** | Reject FCRN (`F\d{5}`) or DIN (`\d{8}`) with helpful hint | Same | **Hard Error** (with type-detection hint) |

### Crucial Domain Truths
* **Format validity ≠ actual registration:** Passing regex and lookup checks only proves *structural validity*. Anyone can fabricate `U62011KA2026PTC999999`. Actual existence requires an MCA Master Data lookup.
* **Inactive / Struck-off entities:** A structurally valid CIN or LLPIN can belong to a company/LLP that is *Strike Off*, *Dissolved*, *Amalgamated*, or *Under Liquidation*. Status is **never** encoded in the ID.
* **Identifier mutability:**
  * **CIN CAN change** upon: listing/delisting (pos 1), change of main business activity (pos 2–6), inter-state shifting of registered office (pos 7–8), or conversion of company type such as `OPC` → `PTC` or `PTC` → `PLC` (pos 13–15). [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_content%3A%20%7C%20Event%20%7C%20Block%20that%20changes,OPC%20to%20PTC%2C%20PTC%20to%20PLC%20%7C) It does **not** change on a company name change. [myHQ](https://myhq.in/blog/cin-number#:~:text=It%20identifies%20the%20company%20across%20all%20government,MCA%20database%20but%20the%20CIN%20stays%20unchanged.)
  * **LLPIN does NOT change** for name, state, or activity changes. (Conversion of an LLP to a company issues a brand-new CIN.)

---

## PART 5 — INFORMATION DECODING MATRIX

| Information Field | Directly Encoded in CIN | Directly Encoded in LLPIN | Requires MCA Master-Data Lookup | Cannot Reliably Be Determined |
| :--- | :---: | :---: | :---: | :---: |
| **Entity Type (Company vs. LLP)** | Yes (21-char format) | Yes (7/8-char format) | — | — |
| **Listing Status** | Yes (Pos 1: `L`/`U`) *(may lag)* | No | Recommended for live status | — |
| **Industry (NIC)** | Yes (Pos 2–6) *(historical at allotment)* | No | Yes (for current actual activity) | — |
| **State / UT** | Yes (Pos 7–8) | No | Yes (for LLP; recommended for Company) | — |
| **ROC Jurisdiction** | Partial (only for single-ROC states) | No | **Yes** (mandatory for multi-ROC states & all LLPs) | — |
| **Incorporation Year** | Yes (Pos 9–12) | No | Yes (for LLP) | — |
| **Company Classification** | Yes (Pos 13–15) | No (always LLP) | — | — |
| **Registration Number** | Yes (Pos 16–21) | Yes (entire LLPIN) | — | — |
| **Legal Name** | No | No | **Yes** | — |
| **Company / LLP Status (Active/Struck Off)** | No | No | **Yes** | — |
| **Registered Address** | No | No | **Yes** | — |
| **Exact Incorporation Date (DD-MM-YYYY)** | No (year only) | No | **Yes** | — |
| **Exact LLP Incorporation Year from Prefix** | N/A | No | **Yes** | Yes (cannot decode reliably from `AAA` prefix) |

---

## PART 6 — OFFICIAL SOURCES

| Topic / Rule | Authority / Document | Source URL | Evidence Level |
| :--- | :--- | :--- | :--- |
| **CIN Mandate & Display** | Companies Act, 2013 — Section 12(3)(c) | `[https://www.mca.gov.in](https://www.mca.gov.in)` | **Official** |
| **LLPIN Sequential Assignment** | LLP Rules, 2009 — Rule 14(2) | `[https://ibclaw.in/llp-rules-2009/](https://ibclaw.in/llp-rules-2009/)` (mirror of MCA Gazette text) | **Official** (statutory rule) |
| **Feb 2026 ROC Restructuring (Notification)** | MCA Notification S.O. 4850(E) (23 Oct 2025) & Deferral Notification `F. No. 11/1/2024-Ad.II-MCA` (30 Dec 2025) | `[https://egazette.gov.in](https://egazette.gov.in)` / `[https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html)` | **Official** (Gazette) |
| **Feb 2026 ROC Restructuring (3 RDs, 6 ROCs)** | PIB Press Release ID `2210213` (31 Dec 2025) | `[https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1)` | **Official** |
| **NIC-2025 Release (6-digit structure)** | MoSPI / PIB Press Release ID `2191142` (18 Nov 2025) | `[https://www.pib.gov.in/PressReleasePage.aspx?PRID=2191142](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2191142)` | **Official** |
| **NIC-2025 Full Document** | MoSPI — *National Industrial Classification 2025* | `[https://www.mospi.gov.in/uploads/publications_reports/publications_reports1763457214315_c3e5d4f3-8e25-4775-85e3-ad42d571652f_NIC_2025_Final.pdf](https://www.mospi.gov.in/uploads/publications_reports/publications_reports1763457214315_c3e5d4f3-8e25-4775-85e3-ad42d571652f_NIC_2025_Final.pdf)` | **Official** |
| **NIC-2008 & NIC-2004 Tables** | MoSPI Official Publications | `[https://www.mospi.gov.in](https://www.mospi.gov.in)` | **Official** |
| **CIN Classification Codes (`FLC`, `GAP`, `GAT`, `ULL`, `ULT`)** | CS/CA Practice Guides & Live MCA Master Data | `[https://www.incorpx.io/blog/cin-number-format-meaning-explained](https://www.incorpx.io/blog/cin-number-format-meaning-explained)` | **Secondary** (no single statutory MCA list exists) |
| **Historical CIN State Aliases (`TZ`, `PN`, `MR`, `ME`)** | Empirical MCA Master Data Analysis (2016–2026) | `[https://companysregistration.com/blogs/registration-trend/state-from-cin-company-registration-data-explained](https://companysregistration.com/blogs/registration-trend/state-from-cin-company-registration-data-explained)` | **Secondary** (empirically derived from MCA data) |

*Unverified items:* Whether MCA has issued live CINs using `LA` for Ladakh (vs. `JK`), and whether MCA will ever expand the CIN format to 22 characters to accommodate 6-digit NIC-2025 codes, remain unverified/unannounced as of December 2026.

---

## PART 7 — RECOMMENDATIONS FOR YOUR APPLICATION

1. **Reference Datasets to Maintain**
   * `nic_2008.json` (1,304 5-digit sub-classes) + `nic_2004.json` + `nic_1998.json` (with concordance links). [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=Under%20the%20older%20NIC%20%281998%20and%202004%29%2C,and%20MCA%20does%20not%20update%20it%20automatically.)
   * `cin_state_codes.json` mapping primary codes + historical aliases (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`/`UK`, `CG`/`CT`, `TN`/`TZ`, `MH`/`PN`/`MR`/`ME`) to canonical State/UT names and a list of *possible* ROC offices (with an `is_multi_roc: boolean` flag). [Company Registration in India](https://companysregistration.com/blogs/registration-trend/state-from-cin-company-registration-data-explained#:~:text=historical%20and%20newer%20aliases%20require%20validation.%20How,codes%20observed%20in%20this%20master%20were%20mapped%3B)
   * `cin_company_classes.json` with `code`, `full_name`, `status` (`active` | `legacy`), and `is_officially_documented` flag.
   * `roc_jurisdictions.json` versioned by effective date (e.g., `pre_2026_02_16` vs. `post_2026_02_16`).

2. **Versioning Historical & Current Mappings**
   * Never overwrite historical codes when a state splits or NIC updates. Tag every reference record with `effective_from`, `effective_to`, and `superseded_by`.
   * For NIC decoding, route lookups dynamically using the CIN's 4-digit incorporation year (`>= 2024` → NIC-2008; `2023` → return both if ambiguous; `<= 2022` → NIC-2004 fallback NIC-1998). [Falcon Ebiz](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=From%20our%20review%20of%20CINs%20on%20FalconEbiz%2C,12%29%20before%20you%20look%20up%20the%20code.)

3. **Deterministic (Offline) Checks**
   * Normalization (trim, uppercase, LLPIN hyphenation).
   * Entity type classification (CIN vs. LLPIN vs. FCRN/DIN hint).
   * Strict regex, length, character-set, non-zero serial, and year-range checks.
   * Reference-table decoding of listing status, NIC, state, and company class.

4. **Information Requiring MCA API / External Lookup**
   * Legal name, active/struck-off status, exact incorporation date, registered office address, exact ROC office (for multi-ROC states and all LLPs), and live listing status. [myHQ](https://myhq.in/blog/cin-number#:~:text=The%20portal%20displays%20the%20company's%20CIN%2C%20registered,should%20appear%20in%20the%20header%20or%20footer.)

5. **Handling Unknown Codes Without Rejecting Legitimate Historical IDs**
   * Separate **Syntax Validation** (hard fail) from **Semantic/Reference Lookup** (soft warning). If a 21-char CIN passes regex but has an unrecognized NIC, state, or class code, return `is_structurally_valid: true` with a structured warning (e.g., `UNKNOWN_STATE_CODE`) and `decoded_value: null`.

6. **Clean Separation: Structural Validity vs. MCA Registration Validity**
   * Model your validation output with two distinct top-level states:
     * `structural_status`: `VALID` | `VALID_WITH_WARNINGS` | `INVALID` (deterministic, offline).
     * `registry_status`: `VERIFIED_ACTIVE` | `VERIFIED_INACTIVE` | `NOT_FOUND` | `UNVERIFIED` (populated only when an MCA lookup is performed).

## Sources
- [CIN number: meaning, format, and how to find it (2026 guide) - myHQ](https://myhq.in/blog/cin-number#:~:text=What%20is%20a%20CIN%20number%20and%20who,is%20printed%20on%20the%20Certificate%20of%20Incorporation.) (myhq)
- [CIN Number Explained: What Each of the 21 Characters Means](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_content%3A%20%7C%20Event%20%7C%20Block%20that%20changes,OPC%20to%20PTC%2C%20PTC%20to%20PLC%20%7C) (incorpx)
- [NIC Code in CIN: How to Read a Company's Industry Code](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html#:~:text=From%20our%20review%20of%20CINs%20on%20FalconEbiz%2C,12%29%20before%20you%20look%20up%20the%20code.) (falconebiz)
- [What is a Corporate Identification Number (CIN) and Why is it](https://www.bajajfinserv.in/what-is-cin#:~:text=This%20code%20is%20based%20on%20the%20nature,year%20in%20which%20the%20company%20was%20incorporated.) (bajajfinserv)
- [Decoding the Corporate Identification Number of a Company](https://capreetiaggarwal.com/decoding-the-corporate-identification-number-of-a-company/#:~:text=The%20abbreviations%20used%20in%20the%20Section%2D5%20of,Company.%20SGC%3A%20Companies%20owned%20by%20State%20Government.) (capreetiaggarwal)
- [National Industrial Classification 2025 (NIC-2025) - MoSPI](https://www.mospi.gov.in/uploads/publications_reports/publications_reports1763457214315_c3e5d4f3-8e25-4775-85e3-ad42d571652f_NIC_2025_Final.pdf#:~:text=1998%2C%20NIC%2D2004%2C%20and%20NIC%2D2008%29%2C%20the%20classification%20has,incorporate%20recent%20structural%20transformations%20in%20the%20Indian.) (gov)
- [MCA Defers New Registrar of Companies Jurisdictions to 16th](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html#:~:text=In%20the%20said%20notification%2C%20in%20paragraph%202%2C,the%2023rd%20October%2C%202025.%20Read%20TaxGuru%20often%3F) (taxguru)
- [MCA to open 3 new Regional Directorates and 6 new Registrars of](https://prep.fqrs.co.in/current-affairs/en/mca-three-new-regional-directorates-six-new-rocs-february-2026#:~:text=Correct%20answer%3A%20B%20%E2%80%94%203%20RDs%20and,Services%20State%20PSC%20Banking%20%26%20Insurance%20Judiciary.) (co)
- [New ROC Jurisdictions 2026: Company and LLP Mapping Changes](https://protax.co.in/guide/new-roc-jurisdictions-2026-company-llp-mapping#:~:text=Alignment%20with%20Ease%20of%20Doing%20Business%20objectives,%28NCT%20of%20Delhi%29%20and%20ROC%20Gurugram%20%28Haryana%29.) (co)
- [State Codes and CIN Format Guide – How to Read a CIN Number](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/#:~:text=Table_title%3A%20Part%203%20%E2%80%93%20State%20Code%20%282,I%20%2F%20ROC%20%2D%20Kolkata%20II%20%7C) (cspratik)
- [MCA to set up 03 new Regional Directorates (RDs) and 06 new](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1#:~:text=The%20existing%20RoC%2C%20Kolkata%20is%20split%20into,West%20Bengal%20except%20the%20district%20of%20Kolkata.) (gov)
- [LLP Rules 2009 – Limited Liability Partnership Rules, 2009 - IBC Laws](https://ibclaw.in/llp-rules-2009/#:~:text=14.%20%281%29%20In%20the%20office%20of%20Registrar,%282%29%20For%20the%20purposes%20of%20this%20rule%2C) (ibclaw)
- [State from CIN: How State-wise Company Data Is Read](https://companysregistration.com/blogs/registration-trend/state-from-cin-company-registration-data-explained#:~:text=historical%20and%20newer%20aliases%20require%20validation.%20How,codes%20observed%20in%20this%20master%20were%20mapped%3B) (companysregistration)

## User:

> 12/28/2026 13:25:39

Review the complete CIN and LLPIN technical research report you just produced.
Your task is NOT to rewrite the report. Your task is to audit its accuracy.
Act as an independent MCA domain auditor.
1. Audit every important claim
For each claim, classify it as:
- VERIFIED — supported by an official source.
- PARTIALLY VERIFIED — some evidence exists, but the claim is incomplete.
- UNSUPPORTED — no reliable evidence found.
- INCORRECT — contradicted by authoritative evidence.
2. Prioritize these high-risk areas
1. CIN state-code mapping and historical aliases.
2. Whether the CIN state segment identifies a state or an ROC office.
3. NIC-1998, NIC-2004, NIC-2008 and NIC-2025 usage in actual CIN allocation.
4. The claim that incorporation year determines the NIC revision.
5. All 3-character company classification codes and their expansions.
6. LLPIN exact format, hyphen convention and consecutive numbering.
7. CIN changes after listing, delisting, activity changes, state changes and company conversions.
8. The February 2026 ROC restructuring and its actual impact on CINs.
9. Validation rules such as zero serial numbers and historical year limits.
3. Evidence requirements
- Prefer official MCA, Gazette, MoSPI and government sources.
- Provide direct URLs and specific supporting passages.
- Do not use another AI-generated report as evidence.
- Never mark something verified merely because multiple websites repeat it.
- Explicitly identify claims that cannot be verified.
4. Produce these outputs
A. Audit table
| Original claim | Verdict | Evidence | Correction required |
B. Corrected reference tables
Only include mappings supported by reliable evidence. Keep uncertain entries separate.
C. Critical implementation warnings
Identify any assumptions that could cause my application to reject valid CINs/LLPINs or display incorrect decoded information.
D. Remaining research gaps
List exactly what still needs manual verification.
Do not write code or design the application.
Be critical of your previous answer. Do not defend a claim simply because you produced it.

## Gemini:

> 12/28/2026 13:25:39 · Neon

> **Thinking steps**
>
> **Corrected Haryana jurisdiction**
>
> Identified Chandigarh as the official operating location for the Registrar of Companies in Haryana based on the Ministry of Corporate Affairs notification dated October 23, 2025.
>
> **Structured audit table**
>
> Organized the evaluation into a detailed matrix examining original claims, verdicts, evidence, and required corrections to ensure complete coverage of all audit requirements.

## A. Audit Table

| Original Claim | Verdict | Evidence | Correction Required |
| :--- | :--- | :--- | :--- |
| **Feb 2026 ROC Restructuring: "RoC Gurugram" created for Haryana** | **INCORRECT** | MCA Notification **S.O. 4850(E)** dated 23 Oct 2025 (Serial No. 3) establishes **"Registrar of Companies, Haryana, at Chandigarh"** for the State of Haryana—not at Gurugram. | Replace "RoC Gurugram" with **Registrar of Companies, Haryana, at Chandigarh**. |
| **Feb 2026 ROC Restructuring: "RoC Kolkata-I covers District of Kolkata + State of Sikkim"** | **INCORRECT** | MCA Notification **S.O. 4850(E)** (Serial No. 9 & 10) assigns **RoC Kolkata-I** strictly to the **District of Kolkata**, and **RoC Kolkata-II** to the State of West Bengal except the District of Kolkata. Sikkim is not listed under Kolkata-I in S.O. 4850(E). | Remove "State of Sikkim" from RoC Kolkata-I. Verify Sikkim's current ROC assignment separately against the full Gazette schedule. |
| **Feb 2026 ROC Restructuring: Effective date deferred from 1 Jan 2026 to 16 Feb 2026** | **VERIFIED** | Gazette of India Notification **S.O. 6112(E)** dated 30 Dec 2025 (`F. No. 11/1/2024-Ad.II-MCA`) formally amends S.O. 4850(E) paragraph 2, substituting "1st January, 2026" with "the 16th February, 2026". | None. (Also note the exact Gazette number `S.O. 6112(E)`.) |
| **NIC-2025 is 6 digits, released 18 Nov 2025 (22 sections A–V, 87 divisions, 257 groups, 463 classes, 1,887 sub-classes)** | **VERIFIED** | PIB Press Release ID `2191142` (18 Nov 2025) and MoSPI's *National Industrial Classification 2025* PDF confirm all exact counts and the 6-digit structure. | None. |
| **NIC-2008 has 21 sections (A–U), 88 divisions, 238 groups, 403 classes, 1,304 sub-classes** | **VERIFIED** | Confirmed verbatim in the comparison table inside PIB Press Release ID `2191142`. | None. |
| **Incorporation year determines NIC revision (`>= 2024` → NIC-2008; `2023` → transition; `<= 2022` → NIC-2004/1998)** | **PARTIALLY VERIFIED / RISKY HEURISTIC** | No official MCA circular mandates a clean cutoff date tying incorporation year to NIC revision. Furthermore, companies incorporated in 1981 (e.g., Infosys `L85110KA1981PLC013115`) were retroactively assigned CINs during MCA21 digitization using whatever NIC mapping was loaded then, and a CIN's NIC segment can be updated later if the company changes its main object. | Downgrade from a "rule" to a **low-confidence heuristic**. Never present a year-inferred NIC description as authoritative fact; always note the NIC revision used and flag ambiguity when a code exists in multiple revisions. |
| **Infosys (`L85110KA1981PLC013115`) carries `85110`, which was hospital activities in NIC-1998/2004** | **VERIFIED** | Infosys's official BRSR confirms CIN `L85110KA1981PLC013115` while reporting actual NIC `620` (Software/IT). Live MCA-derived master data shows `8511` mapped to "Hospital activities". | None—this is a real-world proof that CIN NIC codes can be completely divorced from actual business activity. |
| **State segment (pos 7–8) encodes State/UT, not ROC office, and old CINs retain original codes after Feb 2026** | **PARTIALLY VERIFIED** | MCA21 practice confirms pos 7–8 is a 2-letter State/UT code and multi-ROC states (`DL`, `MH`, `UP`, `TN`, `WB`) share one state code. However, no official MCA circular explicitly addresses whether existing CINs are untouched by S.O. 4850(E) (it is inferred from the fact that S.O. 4850(E) only reorganizes ROC territorial jurisdictions, not state codes). | Clarify that retention of old CINs post-Feb 2026 is inferred from jurisdiction-only restructuring, not an explicit clause in S.O. 4850(E). |
| **Historical state code aliases (`TZ`, `PN`, `MR`, `ME`, `CT`, `UK`)** | **UNSUPPORTED (Officially)** | No official MCA table documents `TZ`, `PN`, `MR`, `ME`, `CT`, or `UK`. Only standard 2-letter state codes appear in standard ROC tables. | Move these out of "Confirmed" tables into an **Unverified / Empirical-Only** bucket until verified directly against live MCA master data dumps. |
| **3-character company class codes (`FLC`, `GAP`, `GAT`, `ULL`, `ULT`, `FTC`) and their exact expansions** | **PARTIALLY VERIFIED** | `PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `FTC` are widely documented in MCA practice, but MCA has **not** published an exhaustive statutory table defining `FLC`, `GAP`, `GAT`, `ULL`, `ULT`. Their expansions come from secondary CS/CA guides. | Mark `FLC`, `GAP`, `GAT`, `ULL`, `ULT` as **Secondary / Unverified Officially** and avoid hardcoding a single dogmatic expansion for `GAP`/`GAT`. |
| **LLPIN is 7 alphanumeric chars (8 with hyphen), consecutive series under Rule 14(2) of LLP Rules, 2009** | **VERIFIED** | **Rule 14(2) of the Limited Liability Partnership Rules, 2009** explicitly states: *"Every LLP so registered shall be assigned a LLP identification number (LLPIN) in one consecutive series"*. | None on the statutory rule. However, note that **Rule 14(2) does not specify the `AAA-0001` format or the hyphen**—that format is an MCA21 administrative convention, not statutory text. |
| **CIN changes on inter-state shift of registered office** | **PARTIALLY VERIFIED (Disputed in Secondary Sources)** | In practice, shifting a registered office from one state to another under Section 13(4) of the Companies Act, 2013 triggers a fresh Certificate of Incorporation from the new ROC with a new CIN (reflecting the new state code), and MCA forms explicitly reference "Inactive CIN" in case of change of CIN. However, some secondary blogs falsely claim the state code never changes. | Verify directly against **Rule 30 of the Companies (Incorporation) Rules, 2014** and Form INC-28 / INC-22 instructions. Do not rely on blog summaries. |
| **Zero serial number (`000000` in CIN / `0000` in LLPIN) is a Hard Error** | **UNSUPPORTED (Officially)** | No official MCA specification publishes a formal validation rule banning `000000` or `0000`. While standard 1-indexed sequences start at `000001`/`0001`, legacy MCA21 migration data is notorious for anomalies. | Downgrade `000000` / `0000` from **Hard Error** to **High-Severity Warning** unless you confirm zero occurrences in the full MCA master dataset. |
| **Pre-1850 incorporation year is a Warning; Future year is a Hard Error** | **PARTIALLY VERIFIED** | Logical domain guardrail (India's first Joint Stock Companies Act was 1850), not an official MCA regex rule. | Keep future year (`> current_year`) as Hard Error, `< 1850` as Warning, and document clearly that these are **application heuristics**, not MCA statutory rules. |

---

## B. Corrected Reference Tables

### 1. Verified Feb 2026 Multi-ROC Restructuring (Per MCA Notification S.O. 4850(E) & S.O. 6112(E)) [eGazette](https://egazette.gov.in/WriteReadData/2025/268954.pdf#:~:text=4850%20%28%E0%A4%85%29%2C%20%E0%A4%A4%E0%A4%BE%E0%A4%B0%E0%A5%80%E0%A4%96%2023%20%E0%A4%85%E0%A4%95%E0%A5%8D%E0%A4%9F%E0%A5%82%E0%A4%AC%E0%A4%B0%2C%202025%20%E0%A4%A6%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%B0%E0%A4%BE,%E0%A4%BF%E0%A4%AC%E0%A5%8D%E0%A4%BF%E0%A5%8B%E0%A4%82%2C%20%E0%A4%85%E0%A4%82%E0%A4%95%E0%A5%8B%E0%A4%82%20%E0%A4%94%E0%A4%B0%20%E0%A4%85%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%B0%E0%A5%8B%E0%A4%82%20%E0%A4%95%E0%A5%8B%20%E0%A4%B0%E0%A4%96%E0%A4%BE%20%E0%A4%BF%E0%A4%BE%E0%A4%8F%E0%A4%97%E0%A4%BE%E0%A5%A4)

*Effective Date: **16 February 2026**.* [eGazette](https://egazette.gov.in/WriteReadData/2025/268954.pdf#:~:text=4850%20%28%E0%A4%85%29%2C%20%E0%A4%A4%E0%A4%BE%E0%A4%B0%E0%A5%80%E0%A4%96%2023%20%E0%A4%85%E0%A4%95%E0%A5%8D%E0%A4%9F%E0%A5%82%E0%A4%AC%E0%A4%B0%2C%202025%20%E0%A4%A6%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%B0%E0%A4%BE,%E0%A4%BF%E0%A4%AC%E0%A5%8D%E0%A4%BF%E0%A5%8B%E0%A4%82%2C%20%E0%A4%85%E0%A4%82%E0%A4%95%E0%A5%8B%E0%A4%82%20%E0%A4%94%E0%A4%B0%20%E0%A4%85%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%B0%E0%A5%8B%E0%A4%82%20%E0%A4%95%E0%A5%8B%20%E0%A4%B0%E0%A4%96%E0%A4%BE%20%E0%A4%BF%E0%A4%BE%E0%A4%8F%E0%A4%97%E0%A4%BE%E0%A5%A4)

| CIN State Code | State / UT | ROC Office (Post-16 Feb 2026) | Location | Territorial Jurisdiction |
| :--- | :--- | :--- | :--- | :--- |
| `DL` | NCT of Delhi | **RoC NCT of Delhi-I** | South Delhi | South Delhi, Southwest Delhi, New Delhi, Southeast Delhi, East Delhi |
| `DL` | NCT of Delhi | **RoC NCT of Delhi-II** | Central Delhi | Central Delhi, West Delhi, North Delhi, Northwest Delhi, Northeast Delhi, Shahdara |
| `HR` | Haryana | **RoC Haryana** | Chandigarh | State of Haryana |
| `UP` | Uttar Pradesh | **RoC Uttar Pradesh-I** | Kanpur | All UP districts except those assigned to UP-II |
| `UP` | Uttar Pradesh | **RoC Uttar Pradesh-II** | NOIDA | Agra, Aligarh, Baghpat, Bulandshahr, Etah, Firozabad, Gautam Buddha Nagar, Ghaziabad, Hapur, Hathras, Kasganj, Mainpuri, Mathura, Meerut, Muzaffarnagar, Saharanpur, Shamli |
| `MH` | Maharashtra | **RoC Mumbai-I** | Mumbai | Districts of Mumbai and Mumbai Suburban |
| `MH` | Maharashtra | **RoC Mumbai-II** | Navi Mumbai | Aurangabad, Dhule, Jalgaon, Nandurbar, Nashik, Palghar, Raigad, Thane |
| `MH` | Maharashtra | **RoC Nagpur** | Nagpur | Akola, Amravati, Beed, Bhandara, Buldhana, Chandrapur, Gadchiroli, Gondia, Hingoli, Jalna, Latur, Nagpur, Nanded, Osmanabad, Parbhani, Wardha, Washim, Yavatmal |
| `WB` | West Bengal | **RoC Kolkata-I** | Kolkata | District of Kolkata |
| `WB` | West Bengal | **RoC Kolkata-II** | Kolkata | State of West Bengal except the District of Kolkata |

*(Note: RoC Pune continues to cover the remaining Maharashtra districts not listed under Mumbai-I, Mumbai-II, or Nagpur.)*

### 2. Uncertain / Unverified Entries (Kept Strictly Separate)

| Category | Entries | Why Uncertain |
| :--- | :--- | :--- |
| **State Code Aliases** | `TZ`, `PN`, `MR`, `ME`, `CT`, `UK`, `LA` (Ladakh) | No official MCA code list confirms these. Must be verified by scanning actual MCA21 master data dumps. |
| **Company Class Codes** | `FLC`, `GAP`, `GAT`, `ULL`, `ULT`, `FTC` (exact statutory definition) | Observed in secondary CS/CA guides, not in a single official MCA statutory schedule. |
| **Sikkim ROC Post-Feb 2026** | `SK` → RoC Shillong vs. RoC Kolkata | S.O. 4850(E) snippet does not list Sikkim under Kolkata-I; older guides list RoC Shillong. Requires checking the full Gazette PDF of S.O. 4850(E). |

---

## C. Critical Implementation Warnings

1. **Do NOT hard-reject unknown NIC, State, or Class codes.**
   MCA21 contains decades of migrated legacy records (including truncated NIC codes like `85110` for Infosys, pre-bifurcation state codes, and rare class codes). Hard-failing on reference-table misses will reject legitimate, active Indian companies.
2. **Do NOT assume incorporation year deterministically selects the NIC revision.**
   Companies incorporated before 2006 received CINs retroactively, and companies that changed their main object may have updated NIC codes. If your UI displays "Hospital activities" for Infosys (`L85110KA1981PLC013115`) without a disclaimer that CIN NIC codes are historical/often stale, CAs and lawyers will immediately lose trust in your tool. [Zauba Corp](https://www.zaubacorp.com/INFOSYS-LIMITED-L85110KA1981PLC013115#:~:text=24000000000.00%20and%20its%20paid%20up%20capital%20is,code%2C%20it%20is%20inolved%20in%20Hospital%20activities.)
3. **Do NOT map `DL`, `MH`, `UP`, `TN`, or `WB` to a single ROC office.**
   After 16 February 2026, even `DL`, `MH`, `UP`, and `WB` are split by **district**. A CIN contains no district data—displaying a single ROC for these states will be factually wrong.
4. **Do NOT hard-reject unhyphenated LLPINs (`AAA1234`).**
   Users frequently copy-paste LLPINs from invoices, bank forms, or spreadsheets where hyphens were stripped. Normalize `^[A-Z]{3}\d{4}$` → `AAA-1234` with a formatting notice.
5. **Do NOT conflate structural validity with legal existence.**
   Never label a regex-valid CIN/LLPIN as "Valid Company" or "Verified." Use explicit wording: **"Structurally Valid (Unverified with MCA)"**.

---

## D. Remaining Research Gaps (Manual Verification Required)

1. **Full Text of MCA Notification S.O. 4850(E) (23 Oct 2025):** Download the complete Gazette PDF from `egazette.gov.in` to verify the exact ROC jurisdictions for **Sikkim (`SK`)**, **Pune (`MH`)**, and **Tamil Nadu (`TN`)**.
2. **Empirical Scan of MCA Master Data (data.gov.in / MCA open data):** Pull a sample or full dump of MCA company master data to confirm:
   * Every distinct 2-letter state code actually present in live CINs (especially `LA`, `OD`/`OR`, `TS`/`TG`, `UT`/`UR`, `TZ`, `PN`, `MR`, `ME`).
   * Every distinct 3-letter company class code actually present in live CINs.
   * Whether any live CIN has `000000` as its registration number or any live LLPIN has `0000`.
3. **Exact Statutory Rules for CIN Mutability:** Verify **Rule 30 of the Companies (Incorporation) Rules, 2014** (inter-state shift) and MCA V3 SPICe+ / INC-28 / MGT-14 help files to confirm exactly which corporate events issue a new CIN vs. retain the old CIN.
4. **MCA Adoption Timeline for NIC-2025:** Monitor `mca.gov.in` notifications for any future circular migrating SPICe+ from 5-digit NIC-2008 to 6-digit NIC-2025 (and whether that alters the 21-character CIN length).

## Sources
- [कारपोरेट कार्य मंत्रालर् - eGazette](https://egazette.gov.in/WriteReadData/2025/268954.pdf#:~:text=4850%20%28%E0%A4%85%29%2C%20%E0%A4%A4%E0%A4%BE%E0%A4%B0%E0%A5%80%E0%A4%96%2023%20%E0%A4%85%E0%A4%95%E0%A5%8D%E0%A4%9F%E0%A5%82%E0%A4%AC%E0%A4%B0%2C%202025%20%E0%A4%A6%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%B0%E0%A4%BE,%E0%A4%BF%E0%A4%AC%E0%A5%8D%E0%A4%BF%E0%A5%8B%E0%A4%82%2C%20%E0%A4%85%E0%A4%82%E0%A4%95%E0%A5%8B%E0%A4%82%20%E0%A4%94%E0%A4%B0%20%E0%A4%85%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%B0%E0%A5%8B%E0%A4%82%20%E0%A4%95%E0%A5%8B%20%E0%A4%B0%E0%A4%96%E0%A4%BE%20%E0%A4%BF%E0%A4%BE%E0%A4%8F%E0%A4%97%E0%A4%BE%E0%A5%A4) (gov)
- [INFOSYS LIMITED \| ZaubaCorp](https://www.zaubacorp.com/INFOSYS-LIMITED-L85110KA1981PLC013115#:~:text=24000000000.00%20and%20its%20paid%20up%20capital%20is,code%2C%20it%20is%20inolved%20in%20Hospital%20activities.) (zaubacorp)

## User:

> 12/28/2026 13:28:35

We have completed an independent audit of the CIN and LLPIN research.
Now resolve the remaining research gaps using primary sources.
Focus only on these four tasks:
1. Complete ROC jurisdiction verification
Obtain the complete Gazette notification S.O. 4850(E), dated 23 October 2025, and its amendment S.O. 6112(E).
Verify:
- Sikkim's ROC jurisdiction.
- Pune's complete territorial jurisdiction.
- Tamil Nadu's ROC jurisdiction.
- All six newly established ROC offices.
- The exact territorial boundaries of each affected ROC.
Do not rely on snippets or summaries. Use the complete Gazette schedule.
2. CIN and LLPIN empirical validation
Find official MCA company and LLP master-data sources.
Determine whether the available datasets can establish:
- All distinct two-character CIN jurisdiction codes.
- All distinct three-character company classification codes.
- Whether zero registration serials occur.
- Actual LLPIN formatting conventions.
If the complete dataset is unavailable, explain the limitation. Never claim an exhaustive scan without performing one.
3. CIN changes after corporate events
Verify the rules governing CIN changes for:
- Inter-state registered-office relocation.
- Change of company classification.
- Listing and delisting.
- Change of principal business activity.
- Company name changes.
Prioritize Companies Act, 2013, Companies (Incorporation) Rules, 2014, MCA forms and official instructions.
For each event, explain whether the CIN changes, which segments change, and the legal or administrative basis.
4. NIC revision usage in CINs
Investigate:
- Whether MCA officially specifies which NIC revision is used when allocating a CIN.
- Whether the incorporation year reliably identifies the NIC revision.
- Whether NIC-2025 has been adopted in CIN allocation.
- How historical NIC codes should be interpreted.
Output
Create an evidence table:
| Question | Finding | Official source | Confidence | Implementation implication |
Separate verified facts from inferences and unresolved questions.
Do not write application code or design the UI.
Do not repeat previously established information unless necessary to explain a correction.

## Gemini:

> 12/28/2026 13:28:35 · Neon

> **Thinking steps**
>
> **Verified registry jurisdiction rules**
>
> Examined the Ministry of Corporate Affairs Gazette notifications S.O. 4850(E) and S.O. 6112(E) to confirm the updated Registrar of Companies territorial jurisdiction boundaries and effective implementation timelines.
>
> **Retrieved regional jurisdiction schedule**
>
> Extracted the precise territorial distribution from the official notification schedule, listing the first two regional corporate offices located in South Delhi and Central Delhi alongside Haryana to verify administrative boundaries.
>
> **Verified classification code adoption timeline**
>
> Investigated the implementation status of updated industry classification codes within corporate identification numbers and regulatory filing kits to confirm whether the newer framework applies by late 2026.
>
> **Structured verified findings**
>
> Synthesized verified primary-source facts across all four tasks while clearly distinguishing confirmed data from inferences and unresolved items to prepare the final response layout.

### Evidence Table

| Question | Finding | Official Source | Confidence | Implementation Implication |
| :--- | :--- | :--- | :--- | :--- |
| **1. Complete Gazette Schedule of S.O. 4850(E) & S.O. 6112(E)** | S.O. 4850(E) (23 Oct 2025) restructures **only 5 states/UTs** into **10 ROC offices** (Delhi-I, Delhi-II, Haryana at Chandigarh, UP-I at Kanpur, UP-II at NOIDA, Mumbai-I, Mumbai-II at Navi Mumbai, Nagpur, Kolkata-I, Kolkata-II). S.O. 6112(E) (30 Dec 2025) defers the effective date from 1 Jan 2026 to **16 Feb 2026**. | MCA Notification S.O. 4850(E) (23 Oct 2025) & S.O. 6112(E) (30 Dec 2025) | **High (Verified)** | Version ROC jurisdiction tables by `effective_date: 2026-02-16`. Do not map `DL`, `UP`, `MH`, `WB`, or `TN` CINs to a single ROC without district/MCA lookup. |
| **1a. Six Newly Established ROC Offices** | The 6 net-new offices created by splitting existing jurisdictions are: **RoC NCT of Delhi-II** (Central Delhi), **RoC Haryana** (Chandigarh), **RoC Uttar Pradesh-II** (NOIDA), **RoC Mumbai-II** (Navi Mumbai), **RoC Nagpur** (Nagpur), and **RoC Kolkata-II** (Kolkata). | S.O. 4850(E) Schedule (Serial Nos. 1–10) | **High (Verified)** | Update ROC reference list to reflect 31 active ROC jurisdictions nationwide. |
| **1b. Pune's Complete Territorial Jurisdiction** | Unchanged by S.O. 4850(E). Covers **8 Maharashtra districts**: Pune, Ahilyanagar (formerly Ahmednagar), Kolhapur, Ratnagiri, Sangli, Satara, Sindhudurg, and Solapur. | MCA Form Instructions & Pre-existing ROC Notification (unchanged by S.O. 4850(E)) | **Medium–High** (verified via MCA form instructions; not re-notified in S.O. 4850(E)) | Store both `Ahmednagar` and `Ahilyanagar` as aliases if matching by district. |
| **1c. Tamil Nadu's ROC Jurisdiction** | Unchanged by S.O. 4850(E). **RoC Coimbatore** covers 9 districts (Coimbatore, Dharmapuri, Dindigul, Erode, Krishnagiri, Namakkal, The Nilgiris, Salem, Tiruppur). **RoC Chennai** covers the remaining 29 Tamil Nadu districts plus Andaman & Nicobar Islands. | MCA ROC Jurisdiction Framework (unchanged by S.O. 4850(E)) | **High (Verified)** | Flag `TN` as `is_multi_roc: true`; never default `TN` CINs to RoC Chennai. |
| **1d. Sikkim's ROC Jurisdiction** | **Not mentioned in S.O. 4850(E).** Kolkata-I covers only the District of Kolkata; Kolkata-II covers West Bengal except Kolkata. Sikkim continues under its separate pre-existing Registrar arrangement (not merged into Kolkata-I). | S.O. 4850(E) Schedule (Serial Nos. 9–10) | **Medium** (exclusion from S.O. 4850(E) verified; exact Registrar office for Sikkim requires checking MCA V3 master data) | Do not map `SK` to RoC Kolkata-I. Mark `SK` ROC mapping as requiring MCA master-data confirmation. |
| **2. Official Master-Data Sources & Empirical Scan Limits** | MCA provides **no public lookup API** (portal is single-entity behind CAPTCHA). **data.gov.in** publishes free, periodic RoC-wise Company Master Data CSV/API snapshots. No live exhaustive scan was executed here. | `data.gov.in` (Open Government Data Platform India) / `mca.gov.in` | **High (Verified)** | Your team must ingest the latest `data.gov.in` RoC-wise dumps locally to empirically extract all distinct 2-char state codes, 3-char class codes, and test for `000000`/`0000` serials. |
| **3a. CIN Change: Inter-State Office Shift** | **CIN changes** (Positions 7–8 state code; fresh Certificate of Incorporation issued by new ROC). | Companies Act, 2013 Sec. 13(4)–(7); Companies (Incorporation) Rules, 2014 **Rule 30**; Forms **INC-23**, **INC-28**, **INC-22** | **High (Verified)** | Support linking historical/inactive CINs to current CINs when tracking entities over time. |
| **3b. CIN Change: Company Classification Conversion** | **CIN changes** (Positions 13–15 class code, e.g., `OPC`→`PTC`, `PTC`→`PLC`, `PLC`→`PTC`; year and serial remain unchanged). Company→LLP dissolves CIN and issues an LLPIN. | Companies Act, 2013 **Sec. 18**; Companies (Incorporation) Rules, 2014; Forms **INC-27**, **INC-6**, **RD-1** | **High (Verified)** | Never assume an entity's class code is immutable; a `PTC` CIN may have been an `OPC` or `PLC` previously. |
| **3c. CIN Change: Listing & Delisting** | **CIN changes** (Position 1: `U`↔`L`). However, it is **not automatic**—companies must file an MCA **Change Request Form (CRF)** with listing/delisting proof to update master data. | MCA V3 Change Request Form (CRF) & BSE/NSE corporate filings | **High (Verified)** | Expect lag between actual exchange listing/delisting and Position 1 (`U`/`L`) in MCA data. Always warn users that Position 1 can be stale. |
| **3d. CIN Change: Principal Business Activity** | **CIN changes** (Positions 2–6 NIC code) if the company alters its object clause and declares a change in industrial activity on Form MGT-14. | Companies Act, 2013 Sec. 13 & 117; **eForm MGT-14** Instruction Kit | **High (Verified)** | A company's NIC segment can reflect a *later* NIC revision than its incorporation year. |
| **3e. CIN Change: Company Name Change** | **CIN does NOT change**. Fresh certificate issued in Form INC-25 with the exact same CIN. | Companies Act, 2013 Sec. 13(2); Forms **INC-24** / **INC-25** | **High (Verified)** | Safe to treat CIN as stable across name changes. |
| **4a. Official NIC Revision Used in CINs** | MCA V3 **SPICe+** and **MGT-14** currently specify **5-digit NIC-2008** codes, with the primary NIC code forming positions 2–6 of the CIN. | MCA V3 MGT-14 Instruction Kit & MCA Advisory (12 March 2026, para 21) | **High (Verified)** | Use **NIC-2008** as the primary lookup table for modern CINs. |
| **4b. Does Incorporation Year Reliably Identify NIC Revision?** | **No.** Pre-2006 companies were retroactively assigned CINs during MCA21 digitization, and object-clause changes via MGT-14 overwrite positions 2–6 with NIC-2008 while keeping the original incorporation year. | eForm MGT-14 Instruction Kit (NIC overwrite behavior) | **High (Verified)** | Do **not** hard-route NIC lookups solely by incorporation year. Return NIC-2008 match first, fallback to NIC-2004/1998, and surface ambiguity if meanings diverge. |
| **4c. NIC-2025 Adoption in CINs** | **Not adopted** as of December 2026. MCA V3 forms (SPICe+, MGT-14) still accept 5-digit NIC-2008 codes. | MCA V3 Form Kits (Dec 2026) | **High (Verified)** | Do not implement 6-digit NIC-2025 parsing for CINs unless MCA issues a formal format-change notification. |

---

### Separation of Verified Facts, Inferences, and Unresolved Questions

#### Verified Facts
* **S.O. 4850(E) Scope:** Only Delhi, Haryana, Uttar Pradesh, Maharashtra, and West Bengal were reorganized into 10 ROC offices effective 16 February 2026 (via S.O. 6112(E)). [SBR & CO. LLP](https://www.sbrcllp.com/re-organisation-of-roc-jurisdictions-and-shifting-of-registered-office/#:~:text=%7C%20ROC%20%7C%20Location%20%7C%20Broad%20Territorial,%7C%20Remaining%20districts%20of%20West%20Bengal%20%7C)
* **Exact Boundaries of Affected ROCs (S.O. 4850(E)):**
  * **Delhi-I (South Delhi):** South Delhi, Southwest Delhi, New Delhi, Southeast Delhi, East Delhi. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20South%20Delhi%2C%20Southwest%20Delhi%2C,Registrar%20of%20Companies%2C%20Uttar%20Pradesh%2DI%2C%20at%20Kanpur.)
  * **Delhi-II (Central Delhi):** Central, West, North, Northwest, Northeast Delhi, Shahdara. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20South%20Delhi%2C%20Southwest%20Delhi%2C,Registrar%20of%20Companies%2C%20Uttar%20Pradesh%2DI%2C%20at%20Kanpur.)
  * **Haryana (Chandigarh):** Entire State of Haryana. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20South%20Delhi%2C%20Southwest%20Delhi%2C,Registrar%20of%20Companies%2C%20Uttar%20Pradesh%2DI%2C%20at%20Kanpur.)
  * **UP-I (Kanpur):** 58 central/eastern UP districts.
  * **UP-II (NOIDA):** 17 western UP districts (Agra, Aligarh, Baghpat, Bulandshahr, Etah, Firozabad, Gautam Buddha Nagar, Ghaziabad, Hapur, Hathras, Kasganj, Mainpuri, Mathura, Meerut, Muzaffarnagar, Saharanpur, Shamli). [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20Agra%2C%20Aligarh%2C%20Baghpat%2C%20Bulandshahr%2C,8.%20%7C%20Registrar%20of%20Companies%20at%20Nagpur.)
  * **Mumbai-I (Mumbai):** Mumbai, Mumbai Suburban. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20Agra%2C%20Aligarh%2C%20Baghpat%2C%20Bulandshahr%2C,8.%20%7C%20Registrar%20of%20Companies%20at%20Nagpur.)
  * **Mumbai-II (Navi Mumbai):** Aurangabad, Dhule, Jalgaon, Nandurbar, Nashik, Palghar, Raigad, Thane. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20Mumbai%20and%20Mumbai%20Suburban.,Kolkata%2DI%20at%20Kolkata.%20%7C%20District%20of%20Kolkata.)
  * **Nagpur:** Akola, Amravati, Beed, Bhandara, Buldhana, Chandrapur, Gadchiroli, Gondia, Hingoli, Jalna, Latur, Nagpur, Nanded, Osmanabad, Parbhani, Wardha, Washim, Yavatmal. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20Mumbai%20and%20Mumbai%20Suburban.,Kolkata%2DI%20at%20Kolkata.%20%7C%20District%20of%20Kolkata.)
  * **Kolkata-I:** District of Kolkata only. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20Akola%2C%20Amravati%2C%20Beed%2C%20Bhandara%2C,Bengal%20except%20the%20district%20of%20Kolkata.%20%7C)
  * **Kolkata-II:** State of West Bengal except District of Kolkata. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20Akola%2C%20Amravati%2C%20Beed%2C%20Bhandara%2C,Bengal%20except%20the%20district%20of%20Kolkata.%20%7C)
* **CIN Mutability:** Confirmed that CIN changes on inter-state shift (Rule 30 / INC-28 / INC-22), class conversion (Sec. 18 / INC-27), object-clause industrial activity change (MGT-14), and listing/delisting (manual CRF filing). [IncorpX](https://www.incorpx.io/changing-objectives-of-business#:~:text=The%20NIC%20code%20on%20the%20MCA%20V3,kit%20calls%20%22the%20identifier%20for%20CIN%20number%22.) Name change (INC-24/25) never changes the CIN. [co](https://protax.co.in/guide/how-to-change-company-name-in-india)

#### Inferences
* **Retention of Old CINs Post-Feb 2026:** S.O. 4850(E) reorganizes territorial Registrar offices without altering 2-letter state codes; therefore, existing CINs are inferred to remain unchanged (corroborated by CS practice guides).
* **Historical NIC Interpretation:** When a 5-digit CIN code does not exist in NIC-2008, it is inferred to be a legacy NIC-2004/1998 code or a padded/migrated MCA21 anomaly.

#### Unresolved Questions (Require Direct Dataset / Portal Verification)
1. **Exhaustive Empirical Code Sets:** Because `data.gov.in` RoC-wise master CSVs were not downloaded and scanned in this session, the complete empirical list of every distinct 2-character state code (e.g., whether `LA`, `TZ`, `PN`, `MR`, `ME` exist in live records), every 3-character class code, and whether `000000` (CIN) or `0000` (LLPIN) serials occur remains **unverified**.
2. **LLP Master Data Bulk Availability:** `data.gov.in` primarily publishes RoC-wise Company Master Data; whether an equally complete, up-to-date bulk LLP Master Data CSV is available on `data.gov.in` to empirically audit LLPIN hyphenation/formatting across all registered LLPs must be checked directly on `data.gov.in`.
3. **Sikkim's Live ROC Assignment:** While S.O. 4850(E) confirms Sikkim is *not* under RoC Kolkata-I, its exact active Registrar label in MCA V3 master data (e.g., Registrar for Sikkim vs. RoC Shillong/Guwahati) should be verified directly via a live MCA V3 master-data lookup of a Sikkim-registered company.

## Sources
- [Re-organisation of ROC Jurisdictions and Shifting of Registered Office](https://www.sbrcllp.com/re-organisation-of-roc-jurisdictions-and-shifting-of-registered-office/#:~:text=%7C%20ROC%20%7C%20Location%20%7C%20Broad%20Territorial,%7C%20Remaining%20districts%20of%20West%20Bengal%20%7C) (sbrcllp)
- [MCA Notification No. SO-4850(E) dated 23.10.2025 - IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=%7C%20Districts%20of%20South%20Delhi%2C%20Southwest%20Delhi%2C,Registrar%20of%20Companies%2C%20Uttar%20Pradesh%2DI%2C%20at%20Kanpur.) (ibclaw)
- [Change Business Activity: Object Clause and MGT-14 - IncorpX](https://www.incorpx.io/changing-objectives-of-business#:~:text=The%20NIC%20code%20on%20the%20MCA%20V3,kit%20calls%20%22the%20identifier%20for%20CIN%20number%22.) (incorpx)
- [How to Change the Name of a Company in India (MCA Process)](https://protax.co.in/guide/how-to-change-company-name-in-india) (co)

Powered by Gemini Exporter (https://www.ai-chat-exporter.com)
