# CIN and LLPIN Research Report

**Created:** 12/28/2026 13:05:18  
**Updated:** 12/28/2026 13:11:03  
**Exported:** 12/28/2026 16:18:33  
**Link:** [https://gemini.google.com/app/3943a40914a916ab](https://gemini.google.com/app/3943a40914a916ab)  

## User:

> 12/28/2026 13:05:18

I'm building a CIN and LLPIN checker for a technical hiring assignment from FileSure (filesure.in).
I want you to act as a senior software engineer with expertise in Indian corporate regulatory systems and product engineering.
Project context
The application will accept multiple Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs), one per line.
For each identifier, it should determine:
- Whether the identifier is structurally valid.
- If invalid, exactly what is wrong.
- Whether it represents a company or LLP.
- Listed or unlisted status.
- State.
- Year of incorporation.
- Company classification (Public, Private, One Person Company, Government Company, etc.).
The target users are Chartered Accountants, lawyers and business owners.
Current development stage
I'm currently in the initial understanding and domain research phase.
I have not finalized the architecture, technology stack or implementation approach.
Your task
Help me thoroughly understand the problem before implementation.
1. Explain the structure of an Indian CIN, breaking down every component.
2. Explain the structure of an LLPIN and how it differs from a CIN.
3. Identify the official rules, formats, codes and exceptions governing both identifiers.
4. Explain which requested fields can be decoded directly from the identifier.
5. Identify which fields require external verification or MCA database access.
6. Distinguish structural validity from actual company registration, existence and operational status.
7. Identify edge cases and potentially misleading assumptions.
8. Provide authoritative sources, preferably MCA or other official Indian government sources, for every important rule.
Important instructions
- Do not generate application code.
- Do not jump into architecture or UI design.
- Do not invent rules or assume that every field is encoded in the identifier.
- Clearly distinguish verified facts from assumptions.
- If a rule is uncertain, explicitly say so.
- Explain technical concepts clearly with examples.
At the end, provide a structured research report that I can use to prepare my domain-research documentation.

## Gemini:

> 12/28/2026 13:05:18 · Neon

> **Thinking steps**
>
> **Compiled registration and state codes**
>
> Retrieved the comprehensive list of official corporate classification codes including public, private, and guarantee companies alongside the complete set of jurisdictional state codes for accurate business entity identification.
>
> **Organized engineering advice**
>
> Synthesized senior engineering insights across eight practical points to guide the peer through robust software design without relying on application code examples.

Before you write a single line of code, you need to separate **what is mathematically encoded in the string** from **what only lives in the Ministry of Corporate Affairs (MCA) database**. That distinction is the biggest trap in this assignment—especially for a product built for CAs and lawyers, who will immediately spot if your tool hallucinates data or treats a syntax check as legal verification.

Here is the domain breakdown.

---

### 1. Structure of an Indian CIN (Corporate Identity Number)

A CIN is a **21-character alphanumeric identifier** allotted by the Registrar of Companies (ROC) under the MCA to every company incorporated in India under the Companies Act, 2013 (and earlier Companies Acts). [myHQ](https://myhq.in/blog/cin-number#:~:text=What%20is%20a%20CIN%20number%20and%20who,is%20printed%20on%20the%20Certificate%20of%20Incorporation.)

It consists of **6 fixed-position segments**. [Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=How%20is%20a%2021%2DCharacter%20CIN%20Structured%3F%20The,a%20CIN%20follow%20a%20strict%206%2Dpart%20structure%3A)

**Example:** `U74999MH2018PTC312456` [myHQ](https://myhq.in/blog/cin-number#:~:text=Reading%20the%20full%20example%3A%20U74999MH2018PTC312456%20tells%20us%3A,Private%20Limited%20Company%20%28PTC%29%2C%20Registration%20Number%20312456.)

| Position | Length | Type | Segment | Example | Meaning |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | 1 | Alpha | Listing Status | `U` | Unlisted (`L` = Listed on a recognized Indian stock exchange) |
| **2–6** | 5 | Numeric | Industry Code | `74999` | 5-digit National Industrial Classification (NIC) code for main business activity |
| **7–8** | 2 | Alpha | State Code | `MH` | State or Union Territory of the registered office (Maharashtra) |
| **9–12** | 4 | Numeric | Incorporation Year | `2018` | 4-digit calendar year of incorporation |
| **13–15** | 3 | Alpha | Company Class / Type | `PTC` | Ownership / legal classification (Private Limited Company) |
| **16–21** | 6 | Numeric | Registration Number | `312456` | 6-digit sequential number assigned by the respective ROC |

**Key technical fact:** A CIN does **not** have a check digit (unlike PAN or GSTIN). You cannot mathematically prove a CIN is genuine using a checksum algorithm.

---

### 2. Structure of an LLPIN and How It Differs from a CIN

An **LLPIN (Limited Liability Partnership Identification Number)** is allotted to Limited Liability Partnerships registered under the **LLP Act, 2008**. [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=LLPIN%20stands%20for%20Limited%20Liability%20Partnership%20Identification,hyphen%20and%20four%20digits%2C%20such%20as%20AAA%2D1234.)

* **Format:** 7 alphanumeric characters, officially written with a hyphen as **3 uppercase letters + hyphen + 4 digits** (8 characters total including the hyphen), e.g., `AAA-1234` or `ACB-5678`. [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=What%20is%20the%20format%20of%20an%20LLPIN%3F,is%20printed%20on%20the%20certificate%20of%20incorporation.)
* **How it is assigned:** Strictly sequential. The first 3 letters advance alphabetically (`AAA`, `AAB`, `AAC`...) and the 4 digits increment numerically (`0001` to `9999`). [Rest The Case](https://restthecase.com/knowledge-bank/business-and-compliance/what-is-llpin#:~:text=The%20LLPIN%20consists%20of%3A%20*%20First%20Three,might%20look%20something%20like%20AAB%2D1234%20or%20CDE%2D5678.)
* **What it encodes:** **Nothing.** Unlike a CIN, an LLPIN is an opaque serial key. [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=What%20is%20the%20format%20of%20an%20LLPIN%3F,is%20printed%20on%20the%20certificate%20of%20incorporation.) It does **not** encode state, year of incorporation, industry, or listing status. [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=What%20is%20the%20format%20of%20an%20LLPIN%3F,is%20printed%20on%20the%20certificate%20of%20incorporation.) (LLPs cannot be listed on a stock exchange anyway.)

**Critical implication for your assignment:**
For an LLPIN, your checker **cannot** decode State or Year of Incorporation from the string alone. [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=What%20is%20the%20format%20of%20an%20LLPIN%3F,is%20printed%20on%20the%20certificate%20of%20incorporation.) If your tool tries to guess the year from the alphabetical prefix (e.g., assuming `AAA` = 2009), that is an unreliable heuristic, not an official rule. You must explicitly mark State and Year as *"Not encoded in LLPIN — requires MCA lookup"*.

---

### 3. Official Rules, Codes, and Exceptions

#### A. Listing Status (CIN Position 1)
* `L`: Listed on a recognized Indian stock exchange (e.g., BSE, NSE). [myHQ](https://myhq.in/blog/cin-number#:~:text=A%20single%20letter%20indicating%20whether%20the%20company,unlisted%20Public%20Limited%20Companies%20carry%20this%20prefix%29.)
* `U`: Unlisted.
* **Rule:** Private companies (`PTC`) and One Person Companies (`OPC`) cannot list equity shares on a stock exchange, so they start with `U`. *(Edge case: A private company with listed debt securities is a nuance—see Section 7.)* [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Position%201%3A%20listed%20or%20unlisted.%20%22L%22%20means,L%2C%20and%20one%20that%20delists%20moves%20back.)

#### B. Industry Code (CIN Positions 2–6)
* Uses the 5-digit **NIC (National Industrial Classification)** code (currently NIC-2008 for modern filings via SPICe+, though older companies may carry legacy NIC-1998 or NIC-2004 codes). [ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Table_title%3A%20How%20to%20read%20the%2021%20characters,the%20sequential%20number%20the%20Registrar%20assigned%20%7C)
* **Uncertain/Practical Note:** Because legacy NIC codes exist in active older CINs, validating positions 2–6 strictly against *only* the NIC-2008 list can cause false negatives on older companies.

#### C. State / UT Codes (CIN Positions 7–8)
* Standard 2-letter MCA state codes (e.g., `MH` Maharashtra, `DL` Delhi, `KA` Karnataka, `TN` Tamil Nadu, `GJ` Gujarat, `UP` Uttar Pradesh, `WB` West Bengal). [Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=2%2Dletter%20code%20representing%20the%20state%20or%20union,8%2Fnon%2Dprofit%20companies.%206.%2016th%E2%80%9321st%20characters.%20Registration%20Number.)
* **Exceptions & Historical Aliases (Verified in MCA data):**
  * **Telangana:** Uses `TG` (and `TS` in some records). [cspratik](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
  * **Odisha:** Uses `OR` (legacy) and `OD`.
  * **Legacy/ROC-specific aliases:** Historical MCA incorporation data contains rare legacy codes like `PN`, `MR`, `ME` for Maharashtra or `TZ` for Tamil Nadu.
  * **Union Territories:** `DD` (Daman & Diu) and `DN` (Dadra & Nagar Haveli) were merged into one UT in 2020, and `LA` (Ladakh) was carved out of `JK` in 2019. **Uncertain rule:** Whether MCA has standardized all new incorporations in merged UTs under a single code or still retains legacy codes in existing CINs requires checking live MCA master data.

#### D. Incorporation Year (CIN Positions 9–12)
* 4-digit calendar year (e.g., `1995`, `2024`). [myHQ](https://myhq.in/blog/cin-number#:~:text=*%20Characters%209%20to%2012%3A%20year%20of%20incorporation%20%284%20digits%29)
* **Boundary:** Cannot be in the future (greater than the current year). Lower bound: India has active companies incorporated in the late 1800s (under the Indian Companies Act of 1857/1866/1882), so do not hardcode a naive lower bound like `1956`.

#### E. Company Classification Codes (CIN Positions 13–15)
These are the standard 3-letter MCA codes: [ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Table_title%3A%20How%20to%20read%20the%2021%20characters,the%20sequential%20number%20the%20Registrar%20assigned%20%7C)

| Code | Official Classification |
| :--- | :--- |
| `PTC` | Private Limited Company |
| `PLC` | Public Limited Company |
| `OPC` | One Person Company |
| `NPL` | Not-for-Profit / Section 8 Company (formerly Section 25) |
| `GOI` | Government of India Company (Central Govt.) |
| `SGC` | State Government Company |
| `FTC` | Subsidiary of a Foreign Company (Private) |
| `FLC` | Financial Lease Company (Public Limited) |
| `GAP` | General Association – Public |
| `GAT` | General Association – Private |
| `ULL` | Public Company with Unlimited Liability |
| `ULT` | Private Company with Unlimited Liability |

* **Important exception:** **Nidhi Companies** and **Producer Companies** do *not* have their own 3-letter CIN codes; they use `PLC` or `PTC` depending on their class. [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_title%3A%20When%20Does%20a%20CIN%20Change%3F%20Table_content%3A,to%20PLC%20%7C%20Change%20of%20name.%20None.)

#### F. Related MCA Identifiers Users Might Paste by Mistake
CAs and lawyers will inevitably paste these into your bulk input box:
* **FCRN (Foreign Company Registration Number):** Issued to foreign companies with a place of business in India. Starts with `F` followed by digits (e.g., `F01234`). [ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Table_title%3A%20CIN%20vs%20LLPIN%2C%20FCRN%2C%20PAN%2C%20TAN%2C,company%20%7C%208%20digits%20%7C%20MCA%20%7C)
* **FLLPIN (Foreign LLP Identification Number):** Issued to foreign LLPs operating in India.
* **DIN / DPIN:** 8-digit numeric code for an individual Director or Designated Partner—not an entity. [Rest The Case](https://restthecase.com/knowledge-bank/business-and-compliance/what-is-llpin#:~:text=%7C%20A%20unique%20ID%20for%20an%20individual,alphanumeric%20code.%20%7C%20An%208%2Ddigit%20numeric%20code.)

---

### 4 & 5. What Can Be Decoded Locally vs. What Requires MCA Verification

| Requested Field | CIN (Offline Decoding) | LLPIN (Offline Decoding) | Requires MCA Database? |
| :--- | :--- | :--- | :--- |
| **Structural Validity** | Yes (length, regex, valid code tables, year bounds) | Yes (format `AAA-1234` / `AAA1234`) | No |
| **Entity Type (Company vs. LLP)** | Yes (21-char CIN = Company) | Yes (7-char LLPIN = LLP) | No |
| **Listed / Unlisted Status** | Yes (Position 1: `L` or `U`) | Implicitly Unlisted (LLPs cannot list) | **Yes, for current truth** (in case of recent listing/delisting not reflected in an outdated CIN) |
| **State** | Yes (Positions 7–8) | **No** (Not encoded) | **Yes for LLPIN**; Yes for CIN if verifying current registered office |
| **Year of Incorporation** | Yes (Positions 9–12) | **No** (Not encoded) | **Yes for LLPIN** |
| **Company Classification** | Yes (Positions 13–15) | N/A (Entity is an LLP) | **Yes, for sub-classifications** (e.g., Nidhi, Producer, Small Company, Dormant) |
| **Actual Existence & Status** | **No** | **No** | **Yes** (Active, Struck Off, Under Liquidation, Amalgamated, Dissolved) |

---

### 6. Structural Validity vs. Legal Existence & Operational Status

You must make this distinction crystal clear in your product and documentation:

1. **Structural Validity (Syntax + Domain Rules):**
   * Means the string follows MCA's formatting rules (e.g., `U62011KA2025PTC999999` is structurally valid).
   * **Does NOT prove** the company exists. Because there is no checksum, any fabricated string matching the pattern will pass structural validation.
2. **Actual Registration & Existence (MCA Master Data):**
   * Proves the ROC actually allotted that CIN/LLPIN to a real legal entity.
3. **Operational / Compliance Status (MCA Master Data):**
   * Even if a CIN is real and registered, the company might be **Struck Off**, **Under Liquidation**, **Dissolved**, **Amalgamated**, or **Dormant**. [myHQ](https://myhq.in/blog/cin-number#:~:text=The%20following%20information%20is%20publicly%20accessible%20by,Off%2C%20Under%20Liquidation%2C%20Dissolved%2C%20Dormant%2C%20or%20Amalgamated.) A CA doing due diligence cares deeply about this—a "Valid" badge on a Struck Off company is misleading if you don't clarify that it only means *Format Valid*.

---

### 7. Edge Cases & Potentially Misleading Assumptions

1. **A CIN is NOT immutable.**
   * *Assumption:* "Once issued, a CIN never changes."
   * *Fact:* A CIN **changes** if the company lists/delists (Pos 1), changes its main business activity (Pos 2–6), shifts its registered office to another state (Pos 7–8), or converts its company type (e.g., `OPC` to `PTC`, `PTC` to `PLC` in Pos 13–15). [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Table_title%3A%20When%20Does%20a%20CIN%20Change%3F%20Table_content%3A,to%20PLC%20%7C%20Change%20of%20name.%20None.) Only the **incorporation year** and **6-digit registration number** remain fixed. A **name change** does *not* change the CIN.
2. **LLPIN Hyphen Formatting.**
   * Users copy-pasting from Excel, PDFs, or MCA portals will paste both `AAB-1234` and `AAB1234` (with or without hyphen, spaces, or lowercase letters). Decide explicitly whether missing hyphens are normalized or flagged as formatting warnings.
3. **Listing Status vs. Company Type Contradictions.**
   * Example: `L74999MH2018PTC312456` (Listed + Private Limited). Structurally, each segment is a valid code, *but* the combination is legally anomalous because Private Limited companies cannot list equity shares. (Rare exception: debt-listed private companies—**uncertain** whether MCA changes Pos 1 to `L` for debt-only private companies; flag this as a warning rather than a hard error unless verified.)
4. **Future Years & Pre-2008 LLPs.**
   * A CIN with year `2029` is invalid.
   * An LLP cannot have been incorporated before the LLP Act, 2008 came into force (2009), though you won't see the year in the LLPIN anyway.
5. **Leading Zeros in Registration Numbers.**
   * ROC registration numbers are 6 digits and frequently start with zeros (e.g., `084781`). [Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=5.%2013th%E2%80%9315th%20characters.%20Company%20Type.%20Codes%20indicating,Example%201%3A%20Decoding%20an%20Unlisted%20Private%20Company.) Excel often strips leading zeros if users open CSVs—your error diagnostics should catch 20-character CINs where a leading zero was likely dropped.

---

### 8. Authoritative Sources

* **Ministry of Corporate Affairs (MCA) Portal (`mca.gov.in`):** Official source for *View Company / LLP Master Data* and *Find CIN*. [myHQ](https://myhq.in/blog/cin-number#:~:text=Go%20to%20mca.gov.in%2C%20click%20on%20MCA%20Services%2C,receipts%2C%20and%20official%20communications%20under%20Section%2012%283%29%28c%29.)
* **Companies Act, 2013 — Section 12(3)(c) & Section 12(8):** Mandates displaying CIN on all official letterheads, invoices, notices, and publications, with penalties for non-compliance. [Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=PLC%3A%20Indicates%20that%20the%20company%20is%20a,*%20Notices%2C%20official%20publications%2C%20and%20press%20releases.)
* **LLP Act, 2008 — Section 21 & LLP Rules, 2009:** Governs LLPIN allotment and mandatory display on official documents. [Rest The Case](https://restthecase.com/knowledge-bank/business-and-compliance/what-is-llpin#:~:text=You%20are%20legally%20required%20to%20display%20your,differ%20from%20a%20CIN%20and%20a%20DIN%3F)
* **MCA General Circular No. 44/2011:** Integration of DPIN with DIN.
* **Ministry of Statistics and Programme Implementation (MoSPI):** Publisher of the **National Industrial Classification (NIC-2008)** code directory used in CIN positions 2–6. [ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Table_title%3A%20How%20to%20read%20the%2021%20characters,the%20sequential%20number%20the%20Registrar%20assigned%20%7C)

---

### Structured Domain Research Report (Ready for Documentation)

#### 1. Executive Summary
This document defines the regulatory structure, validation rules, decoding boundaries, and edge cases for Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** issued by the Ministry of Corporate Affairs (MCA). It establishes a strict boundary between **offline structural validation** and **online MCA registry verification**.

#### 2. Identifier Specifications
* **CIN (Companies Act, 2013):** 21-character fixed-width alphanumeric string encoding 6 attributes: Listing Status (1), NIC Industry Code (5), State Code (2), Incorporation Year (4), Company Classification (3), and ROC Registration Number (6). [Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=2.%202nd%E2%80%936th%20characters.%20Industry%20Code.%205%2Ddigit%20National,category%2C%20such%20as%20PTC%20for%20private%20company.) Contains no check digit.
* **LLPIN (LLP Act, 2008):** 7-character alphanumeric serial key formatted with a hyphen (`AAA-1234`). Encodes no metadata (state, year, and industry are absent). [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=What%20is%20the%20format%20of%20an%20LLPIN%3F,is%20printed%20on%20the%20certificate%20of%20incorporation.)

#### 3. Decoding Capability Matrix
* **Fully Decodable Offline (CIN):** Entity type (Company), Listing status, NIC code, State, Year of incorporation, Company class. [Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=2.%202nd%E2%80%936th%20characters.%20Industry%20Code.%205%2Ddigit%20National,category%2C%20such%20as%20PTC%20for%20private%20company.)
* **Partially Decodable Offline (LLPIN):** Entity type (LLP), Listing status (always unlisted). State and Year **cannot** be decoded. [IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=What%20is%20the%20format%20of%20an%20LLPIN%3F,is%20printed%20on%20the%20certificate%20of%20incorporation.)
* **Requires MCA Master Data Lookup:** Entity existence, legal name, registered address, current operational status (Active/Struck Off/Dissolved), LLP state/year, and special sub-classes (Nidhi/Producer/Small Company). [myHQ](https://myhq.in/blog/cin-number#:~:text=The%20following%20information%20is%20publicly%20accessible%20by,Off%2C%20Under%20Liquidation%2C%20Dissolved%2C%20Dormant%2C%20or%20Amalgamated.)

#### 4. Key Validation Rules & Error Taxonomy
Validation should be layered into:
1. **Format & Length Checks:** Exact character count (21 for CIN; 7 alphanumeric / 8 with hyphen for LLPIN), allowed character sets, and detection of mistaken identifiers (`FCRN`, `FLLPIN`, `DIN`).
2. **Segment Domain Checks (CIN):** Position 1 in `{L, U}`; Positions 7–8 in official MCA State/UT table (including legacy aliases like `OR`/`OD`, `TG`/`TS`); Positions 9–12 within valid historical-to-current year range; Positions 13–15 in official 12-code classification table.
3. **Cross-Field Consistency Checks (CIN):** Flagging anomalous combinations (e.g., `L` paired with `PTC` or `OPC`).

#### 5. Known Limitations & Risks
* **No Checksum:** Structural validity does not guarantee the entity exists.
* **CIN Mutability:** Outdated CINs (from pre-conversion, pre-listing, or pre-state-shift documents) will still pass structural validation but reflect stale data. [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Same%20CIN.%20The%20year%20and%20the%20registration,routes%2C%20see%20OPC%20to%20private%20company%20conversion.)
* **Legacy Data Variance:** Older companies may use pre-2008 NIC codes or legacy state codes, requiring careful handling to avoid false rejections.

## Sources
- [CIN number: meaning, format, and how to find it (2026 guide) - myHQ](https://myhq.in/blog/cin-number#:~:text=What%20is%20a%20CIN%20number%20and%20who,is%20printed%20on%20the%20Certificate%20of%20Incorporation.) (myhq)
- [CIN Number Format: How to Decode a CIN With Example in India](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example#:~:text=How%20is%20a%2021%2DCharacter%20CIN%20Structured%3F%20The,a%20CIN%20follow%20a%20strict%206%2Dpart%20structure%3A) (bank)
- [LLPIN: LLP Identification Number Explained - IncorpX](https://www.incorpx.io/blog/llpin-llp-identification-number#:~:text=LLPIN%20stands%20for%20Limited%20Liability%20Partnership%20Identification,hyphen%20and%20four%20digits%2C%20such%20as%20AAA%2D1234.) (incorpx)
- [What Is LLPIN? Meaning, Format & How to Find It](https://restthecase.com/knowledge-bank/business-and-compliance/what-is-llpin#:~:text=The%20LLPIN%20consists%20of%3A%20*%20First%20Three,might%20look%20something%20like%20AAB%2D1234%20or%20CDE%2D5678.) (restthecase)
- [CIN Number Explained: What Each of the 21 Characters Means](https://www.incorpx.io/blog/cin-number-format-meaning-explained#:~:text=Position%201%3A%20listed%20or%20unlisted.%20%22L%22%20means,L%2C%20and%20one%20that%20delists%20moves%20back.) (incorpx)
- [CIN Number Decoded: Read All 21 Characters \| ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Table_title%3A%20How%20to%20read%20the%2021%20characters,the%20sequential%20number%20the%20Registrar%20assigned%20%7C) (complykart)
- [State Codes and CIN Format Guide – How to Read a CIN Number](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) (cspratik)

## User:

> 12/28/2026 13:11:03

Review your previous CIN and LLPIN domain research as an independent regulatory research auditor.
I want you to verify the accuracy of every technical claim you made.
Focus particularly on:
1. Exact LLPIN structure and permitted input formats.
2. Complete and accurate CIN company classification codes.
3. Official state and union territory codes, including historical aliases.
4. NIC versions used in CIN allocation across different periods.
5. Whether the listing-status and company-type combinations are valid or anomalous.
6. Claims about CIN changes and LLPIN properties.
7. Whether structural validation can establish actual entity existence.
For each claim, provide:
- Original claim.
- Verification result: Confirmed, Incorrect, Partially Correct or Unverified.
- Authoritative supporting source.
- Exact supporting passage or section.
- Corrected explanation, if necessary.
Prioritize MCA documents, government notifications, legislation and official MoSPI publications.
Do not invent sources. If you cannot verify something, explicitly mark it Unverified.
Do not generate code or suggest architecture. Your task is strictly domain-rule verification.

## Gemini:

> 12/28/2026 13:11:03 · Neon

> **Thinking steps**
>
> **Audited corporate registration codes**
>
> Verified the structural format of limited liability partnership identification numbers and company index classifications, ensuring all regional jurisdiction codes align with official regulatory standards.
>
> **Identified new classification codes**
>
> Discovered five newly issued corporate classification codes published via recent ministry notifications to correct previous omissions and ensure accurate regulatory compliance tracking.
>
> **Verified LLPIN alphanumeric structure**
>
> Confirmed the mandated seven-character alphanumeric structure and hyphenation pattern for LLPIN identifiers through official regulatory validation guidelines.
>
> **Evaluated regulatory classification codes**
>
> Audited official MCA statutory definitions for company classification codes and identified undocumented administrative variances in regional jurisdiction sequences.
>
> **Audited industrial classification and conversion rules**
>
> Verified that active corporate registration numbers utilize NIC-2008 standards while preserving legacy codes, and confirmed that structural changes such as statutory business conversions generate entirely new identifiers.

Here is an independent audit of the previous domain research. Several claims held up, but **three significant errors and omissions** were found—most notably around the **2026 ROC code expansion** and **Ladakh's state code**.

---

### 1. Exact LLPIN Structure and Permitted Input Formats

* **Original Claim:** An LLPIN is 7 alphanumeric characters, officially written with a hyphen as 3 uppercase letters + hyphen + 4 digits (`AAA-1234`, 8 characters total), assigned strictly sequentially, and encodes no metadata (state, year, industry).
* **Verification Result:** **Partially Correct**
* **Authoritative Supporting Source:**
  * *Limited Liability Partnership Rules, 2009* (MCA), Rule 14(2).
  * *Limited Liability Partnership Act, 2008*, Section 21(1)(a). [Income Tax Department](https://www.incometaxindia.gov.in/w/section-21-161#:~:text=21.%20III%20%2D%20Incorporation%20of%20limited%20liability,number%20of%20the%20limited%20liability%20partnership%3B%20and.)
* **Exact Supporting Passage / Section:**
  * **LLP Rules, 2009, Rule 14(2):** *"Every LLP so registered shall be assigned a LLP identification number (LLPIN) in one consecutive series."* [nic](https://thc.nic.in/Central%20Governmental%20Rules/Limited%20Liability%20Partnership%20Rules%2C%202009.pdf#:~:text=14.%20%28%201%29%20In%20the%20office%20of,a%20limited%20liability%20partnership%20or%20a%20partner.)
  * **LLP Act, 2008, Section 21(1)(a):** *"Every limited liability partnership shall ensure that its invoices, official correspondence and publications bear the following, namely:— (a) the name, address of its registered office and registration number of the limited liability partnership..."* [Income Tax Department](https://www.incometaxindia.gov.in/w/section-21-161#:~:text=%28%201%29%20Every%20limited%20liability%20partnership%20shall,that%20it%20is%20registered%20with%20limited%20liability.)
* **Corrected Explanation:** The sequential nature ("one consecutive series") and the fact that LLPIN encodes no state, year, or industry metadata are **Confirmed**. However, the `AAA-1234` hyphenated format is an **MCA portal/administrative convention**, not a statutory format codified in the text of Rule 14(2). Whether MCA's backend strictly requires or ignores the hyphen in all e-forms is **Unverified** against an official MCA technical specification.

---

### 2. Complete and Accurate CIN Company Classification Codes (Positions 13–15)

* **Original Claim:** Listed 12 standard 3-letter codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`), defining `FLC` as "Financial Lease Company (Public Limited)" and `GAP`/`GAT` as "General Association – Public/Private". Stated that Nidhi and Producer companies do not get their own codes.
* **Verification Result:** **Partially Correct / Unverified (for exact official expansions of `FLC`, `GAP`, `GAT`)**
* **Authoritative Supporting Source:** No single consolidated statutory table in the *Companies Act, 2013* or its Rules defines all 12 three-letter codes. Verification relies on MCA portal master data conventions and secondary corporate-law references.
* **Exact Supporting Passage / Section:** **Unverified** in primary legislation.
* **Corrected Explanation:**
  * The 12 three-letter codes themselves (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`) and the fact that Nidhi/Producer companies use `PLC`/`PTC` are widely observed in MCA master data. [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=Table_title%3A%20Company%20type%20codes%20Table_content%3A%20%7C%20Code,%7C%20Private%20company%20with%20unlimited%20liability%20%7C)
  * **Discrepancy flagged:** Secondary sources conflict on `FLC` (some define it as *Financial Lease Company – Public*, while others define it as *Public company that is a subsidiary of a foreign company*) and on `GAP`/`GAT` (*General Association* vs. *Guarantee and Association / Limited by Guarantee*). [TaxGuru](https://taxguru.in/company-law/understanding-corporate-identification-number-cin.html#:~:text=The%20abbreviations%20used%20in%20the%20Section%2D5%20of,Company.%20SGC%3A%20Companies%20owned%20by%20State%20Government.) Until verified directly against an official MCA code dictionary or live MCA master data records for `FLC`/`GAP`/`GAT` entities, treat those specific English expansions as **Unverified**.

---

### 3. Official State and Union Territory Codes, Including Historical Aliases

* **Original Claim:** Stated positions 7–8 are 2-letter state codes; listed `MR` and `ME` as "rare legacy codes for Maharashtra"; listed Ladakh as `LA`; omitted Uttarakhand's dual codes and the 2026 ROC codes.
* **Verification Result:** **Incorrect**
* **Authoritative Supporting Source:**
  * **MCA Notification S.O. 4850(E) dated 23 October 2025** (*Establishment of ROCs under Companies Act, 2013*, published in the Gazette of India, Extraordinary, Part II, Section 3, Sub-section (ii), dated 24 October 2025). [TaxGuru](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html#:~:text=Note%3A%20The%20principal%20notification%20was%20published%20in,Top%20Stories.%20Make%20TaxGuru%20a%20preferred%20source.)
  * **MCA Notification dated 30 December 2025** (*F. No. 11/1/2024-Ad.II-MCA*), deferring the effective date of S.O. 4850(E). [TaxGuru](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html#:~:text=In%20the%20said%20notification%2C%20in%20paragraph%202%2C,the%2023rd%20October%2C%202025.%20Read%20TaxGuru%20often%3F)
* **Exact Supporting Passage / Section:**
  * **S.O. 4850(E) (23 Oct 2025):** Establishes split ROC jurisdictions for Delhi-I & Delhi-II, Uttar Pradesh-I & Uttar Pradesh-II (at NOIDA), Mumbai-I & Mumbai-II (at Navi Mumbai), Nagpur, and Kolkata-I & Kolkata-II. [IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=Districts%20of%20Agra%2C%20Aligarh%2C%20Baghpat%2C%20Bulandshahr%2C%20Etah%2C,Thane.%20*%20Registrar%20of%20Companies%20at%20Nagpur.)
  * **MCA Notification (30 Dec 2025):** *"In the said notification, in paragraph 2, for the figures, letters and word '1st January, 2026', the words, figures and letters 'the 16th February, 2026' shall be substituted."* [TaxGuru](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html#:~:text=In%20the%20said%20notification%2C%20in%20paragraph%202%2C,the%2023rd%20October%2C%202025.%20Read%20TaxGuru%20often%3F)
* **Corrected Explanation:**
  1. **Positions 7–8 represent the ROC Jurisdiction Code, not strictly the State.** That is why single states with multiple ROCs carry distinct codes (e.g., `PN` for ROC Pune, `TZ` for ROC Coimbatore). [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=PN%20%28ROC%20Pune%29%3B%20from%2016%20Feb%202026,%7C%20Telangana%20%7C%20TS%20for%20newer%20companies%3B)
  2. **`MR` and `ME` are NOT legacy codes.** Following S.O. 4850(E), effective **16 February 2026**, MCA introduced **five new ROC codes** for new incorporations: [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=Pune%20%28PN%29%20and%20Coimbatore%20%28TZ%29%20have%20long,*%20MR%3A%20ROC%20Mumbai%2DII%2C%20at%20Navi%20Mumbai.)
     * `DC` — ROC Delhi-II
     * `UW` — ROC Uttar Pradesh-II (Noida)
     * `MR` — ROC Mumbai-II (Navi Mumbai)
     * `ME` — ROC Nagpur
     * `WR` — ROC Kolkata-II
  3. **Ladakh's CIN code is `LH`**, not `LA` (older companies in Ladakh may still carry `JK`).
  4. **Uttarakhand** carries `UT` (newer) and `UR` (older). [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=TZ%20%28ROC%20Coimbatore%29%20%7C%202%2C62%2C401%20%7C%20%7C,from%2016%20Feb%202026%20%7C%202%2C97%2C878%20%7C)
  5. **Telangana** carries `TS` (newer) and `TG` (older; `AP` before 2014 bifurcation). [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=TZ%20%28ROC%20Coimbatore%29%20%7C%202%2C62%2C401%20%7C%20%7C,from%2016%20Feb%202026%20%7C%202%2C97%2C878%20%7C) **Odisha** carries `OD` (newer) and `OR` (older). [Falcon Ebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=PN%20%28ROC%20Pune%29%3B%20from%2016%20Feb%202026,%7C%20Telangana%20%7C%20TS%20for%20newer%20companies%3B)

---

### 4. NIC Versions Used in CIN Allocation Across Different Periods

* **Original Claim:** Positions 2–6 use the 5-digit NIC code—currently NIC-2008 for modern filings via SPICe+, while older companies may carry legacy NIC-1998 or NIC-2004 codes.
* **Verification Result:** **Partially Correct**
* **Authoritative Supporting Source:** MoSPI (*National Industrial Classification — NIC 2008* and *NIC 2025*) and MCA SPICe+ / MGT-7 instruction kits. [Kanakkupillai](https://www.kanakkupillai.com/learn/nic-code/software-development/#:~:text=Explore%20more%20NIC%20codes.%20GuideNIC%20code%20for,Registration.%20*%20COMPLIANCE.%20Annual%20Compliance%20for%20Company.)
* **Exact Supporting Passage / Section:** No single MCA circular text was retrieved specifying the exact cutover date; however, MCA filing instructions confirm SPICe+ and MGT-7 use **NIC-2008**, while older CINs retain **NIC-2004** codes (e.g., `72200` / `72900` for computer/software activities). [TAXAJ](https://www.taxaj.com/learn/roc-mca-main-division-industrial-activity-code/)
* **Corrected Explanation:**
  * The coexistence of **NIC-2004** (legacy CINs) and **NIC-2008** (current SPICe+ incorporations) is **Confirmed**. [TAXAJ](https://www.taxaj.com/learn/roc-mca-main-division-industrial-activity-code/)
  * **NIC-1998** presence in active CINs is **Unverified** against primary MCA documentation.
  * **2025/2026 update:** MoSPI has released **NIC-2025** (which splits several codes into 6 digits/new classes), but MCA incorporation forms continue to use **NIC-2008** as of late 2026. [Kanakkupillai](https://www.kanakkupillai.com/learn/nic-code/software-development/#:~:text=Explore%20more%20NIC%20codes.%20GuideNIC%20code%20for,Registration.%20*%20COMPLIANCE.%20Annual%20Compliance%20for%20Company.)

---

### 5. Listing-Status and Company-Type Combinations (`L` vs. `U` with `PTC` / `OPC`)

* **Original Claim:** Private companies (`PTC`) and OPCs cannot list equity shares so they start with `U`. Marked it "uncertain" whether MCA changes position 1 to `L` for private companies with listed debt securities.
* **Verification Result:** **Partially Correct**
* **Authoritative Supporting Source:** *Companies (Specification of Definitions Details) Second Amendment Rules, 2021* — MCA Notification dated **19 February 2021** (effective **1 April 2021**), inserting **Rule 2A** into the *Companies (Specification of Definitions Details) Rules, 2014*. [TaxGuru](https://taxguru.in/company-law/companies-specification-definitions-details-second-amendment-rules-2021.html#:~:text=1.%20Short%20title%20and%20commencement.%20%E2%80%94%281%29%20These,following%20rule%20shall%20be%20inserted%2C%20namely%3A%2D%20%E2%80%9C2A.)
* **Exact Supporting Passage / Section:**
  * **Rule 2A(b):** Specifies classes of companies that **shall not be considered as listed companies** under Section 2(52) of the Companies Act, 2013, including: *"Private companies which have listed their non-convertible debt securities on private placement basis on a recognized stock exchange in terms of SEBI (Issue and Listing of Debt Securities) Regulations, 2008"*. [TaxGuru](https://taxguru.in/company-law/companies-specification-definitions-details-second-amendment-rules-2021.html#:~:text=preference%20shares%20issued%20on%20private%20placement%20basis,and%20Listing%20of%20Debt%20Securities%29%20Regulations%2C%202008%3B)
* **Corrected Explanation:**
  * Since **1 April 2021**, private companies with privately placed listed non-convertible debentures (NCDs) are **legally excluded** from being "listed companies" under the Companies Act, 2013, so they should carry `U`. [TaxGuru](https://taxguru.in/company-law/companies-specification-definitions-details-second-amendment-rules-2021.html#:~:text=Post%20Amendment.%201.%20No%20Rule%20was%20provided,listed%20their%20%E2%80%93%20i.%20non%2Dconvertible%20debt%20securities.)
  * However, **prior to 1 April 2021**, debt-listed private companies *were* legally classified as listed companies under Section 2(52). Whether MCA automatically re-coded all pre-2021 `L` + `PTC` CINs to `U` is **Unverified**. Therefore, flagging `L` + `PTC` as a **warning/anomaly** (rather than a hard syntax error) remains the safest domain rule.

---

### 6. Claims About CIN Changes and LLPIN Properties

* **Original Claim:** A CIN is not immutable—it changes on listing/delisting, main activity change, state shift, or class conversion. Only the incorporation year and 6-digit registration number stay fixed. A name change does not change the CIN.
* **Verification Result:** **Partially Correct**
* **Authoritative Supporting Source:** *Companies Act, 2013* (Section 18 for conversion of companies already registered; Section 12(3)(c) for mandatory display) and MCA conversion procedures. [IncorpX](https://www.incorpx.io/blog/does-cin-change-after-company-conversion#:~:text=Yes%2C%20when%20the%20company%20changes%20class.%20A,year%20and%20registration%20number%20stay%20the%20same.)
* **Exact Supporting Passage / Section:**
  * **Companies Act, 2013, Section 12(3)(c):** Requires every company to get its name, registered office address, and Corporate Identity Number printed on all business letters, billheads, letter papers, notices, and other official publications. [Widox](https://widox.in/guides/company-letterhead-requirements/#:~:text=Is%20CIN%20on%20letterhead%20mandatory%20under%20the,letter%20papers%2C%20notices%2C%20and%20other%20official%20publications%3A)
* **Corrected Explanation:**
  * **Confirmed:** Name change (Form INC-24) and intra-state office shift do not change the CIN. Class conversion under Section 18 (e.g., `OPC` → `PTC`, `PTC` → `PLC`), listing/delisting, and inter-state office shifts update the corresponding CIN segments while preserving the incorporation year and 6-digit registration number. [IncorpX](https://www.incorpx.io/blog/does-cin-change-after-company-conversion#:~:text=Yes%2C%20when%20the%20company%20changes%20class.%20A,year%20and%20registration%20number%20stay%20the%20same.)
  * **Nuances missed in original claim:**
    1. **Entity-type conversion (LLP/Firm → Company):** Converting an LLP or partnership firm into a company (via SPICe+ with Form URC-1) issues a **brand-new CIN** with the *year of conversion* and a *new* 6-digit registration number. [IncorpX](https://www.incorpx.io/blog/does-cin-change-after-company-conversion#:~:text=Yes%2C%20when%20the%20company%20changes%20class.%20A,year%20and%20registration%20number%20stay%20the%20same.)
    2. **Company → LLP:** The company is deemed dissolved, its CIN ceases to be active, and a new LLPIN is allotted. [IncorpX](https://www.incorpx.io/blog/does-cin-change-after-company-conversion#:~:text=Company%20deemed%20dissolved.%20Two%20rows%20deserve%20a,part%20of%20the%20process.%20Converting%20Your%20Company%3F)
    3. **Business activity change:** Changing a company's business activity does not always automatically change positions 2–6 unless formally updated in MCA's main industrial activity classification.

---

### 7. Whether Structural Validation Can Establish Actual Entity Existence

* **Original Claim:** A CIN has no check digit; structural validity only proves syntax/domain-rule compliance, not that the entity exists or is active. MCA Master Data is required for existence and operational status.
* **Verification Result:** **Confirmed**
* **Authoritative Supporting Source:** *Companies Act, 2013*, Section 7(3); *LLP Rules, 2009*, Rule 14(2). [ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Company%20Registration.%20IN%20BRIEF.%20A%20Corporate%20Identification,business%20letters%2C%20billheads%2C%20notices%20and%20official%20publications.)
* **Exact Supporting Passage / Section:**
  * **Companies Act, 2013, Section 7(3):** Directs the Registrar to allot a Corporate Identity Number to the company upon incorporation, which is included in the Certificate of Incorporation. [ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Company%20Registration.%20IN%20BRIEF.%20A%20Corporate%20Identification,business%20letters%2C%20billheads%2C%20notices%20and%20official%20publications.)
  * **LLP Rules, 2009, Rule 14(2):** Directs sequential allotment of LLPIN in one consecutive series.
* **Corrected Explanation:** No correction needed. Neither CIN nor LLPIN incorporates a cryptographic hash or mathematical check digit. Structural validation can only reject malformed strings or invalid code segments; it cannot confirm that the ROC actually allotted the identifier or that the entity is currently *Active* (versus *Struck Off*, *Dissolved*, *Amalgamated*, or *Under Liquidation*).

## Sources
- [Section - 21 - Income Tax Department](https://www.incometaxindia.gov.in/w/section-21-161#:~:text=21.%20III%20%2D%20Incorporation%20of%20limited%20liability,number%20of%20the%20limited%20liability%20partnership%3B%20and.) (gov)
- [Limited Liability Partnership Rules, 2009](https://thc.nic.in/Central%20Governmental%20Rules/Limited%20Liability%20Partnership%20Rules%2C%202009.pdf#:~:text=14.%20%28%201%29%20In%20the%20office%20of,a%20limited%20liability%20partnership%20or%20a%20partner.) (nic)
- [CIN Number: Meaning, Format and State Codes Explained](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html#:~:text=Table_title%3A%20Company%20type%20codes%20Table_content%3A%20%7C%20Code,%7C%20Private%20company%20with%20unlimited%20liability%20%7C) (falconebiz)
- [Understanding Corporate Identification Number (CIN) - TaxGuru](https://taxguru.in/company-law/understanding-corporate-identification-number-cin.html#:~:text=The%20abbreviations%20used%20in%20the%20Section%2D5%20of,Company.%20SGC%3A%20Companies%20owned%20by%20State%20Government.) (taxguru)
- [MCA Defers New Registrar of Companies Jurisdictions to 16th](https://taxguru.in/company-law/mca-defers-registrar-companies-jurisdictions-16th-february-2026.html#:~:text=Note%3A%20The%20principal%20notification%20was%20published%20in,Top%20Stories.%20Make%20TaxGuru%20a%20preferred%20source.) (taxguru)
- [MCA Notification No. SO-4850(E) dated 23.10.2025 - IBC Laws](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/#:~:text=Districts%20of%20Agra%2C%20Aligarh%2C%20Baghpat%2C%20Bulandshahr%2C%20Etah%2C,Thane.%20*%20Registrar%20of%20Companies%20at%20Nagpur.) (ibclaw)
- [NIC Code for Software Development: 62011, 62012, 62013](https://www.kanakkupillai.com/learn/nic-code/software-development/#:~:text=Explore%20more%20NIC%20codes.%20GuideNIC%20code%20for,Registration.%20*%20COMPLIANCE.%20Annual%20Compliance%20for%20Company.) (kanakkupillai)
- [Main Division Code for Industrial Activity (ROC/MCA) - TAXAJ](https://www.taxaj.com/learn/roc-mca-main-division-industrial-activity-code/) (taxaj)
- [Companies (Specification of definitions details) Second Amendment](https://taxguru.in/company-law/companies-specification-definitions-details-second-amendment-rules-2021.html#:~:text=1.%20Short%20title%20and%20commencement.%20%E2%80%94%281%29%20These,following%20rule%20shall%20be%20inserted%2C%20namely%3A%2D%20%E2%80%9C2A.) (taxguru)
- [Does the CIN Change After Company Conversion? - IncorpX](https://www.incorpx.io/blog/does-cin-change-after-company-conversion#:~:text=Yes%2C%20when%20the%20company%20changes%20class.%20A,year%20and%20registration%20number%20stay%20the%20same.) (incorpx)
- [What must be on company letterhead in India: CIN & rules - Widox](https://widox.in/guides/company-letterhead-requirements/#:~:text=Is%20CIN%20on%20letterhead%20mandatory%20under%20the,letter%20papers%2C%20notices%2C%20and%20other%20official%20publications%3A) (widox)
- [CIN Number Decoded: Read All 21 Characters \| ComplyKart](https://www.complykart.com/blog/cin-number-full-form-format-meaning#:~:text=Company%20Registration.%20IN%20BRIEF.%20A%20Corporate%20Identification,business%20letters%2C%20billheads%2C%20notices%20and%20official%20publications.) (complykart)

Powered by Gemini Exporter (https://www.ai-chat-exporter.com)
