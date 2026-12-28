# CIN and LLPIN Validation Rules

**Status:** Initial Technical Specification – Pending Domain Verification  
**Purpose:** Define deterministic validation and normalization rules for Indian CIN and LLPIN identifiers.

## 1. Objective

The application accepts CINs and LLPINs and validates them independently.

The validation process must distinguish:

1. Input normalization.
2. Structural validation.
3. Semantic validation.
4. MCA registration verification.

A structurally valid identifier does not prove that an entity is registered or active.

## 2. Identifier Formats

### 2.1 CIN

A Corporate Identification Number contains 21 characters.

Example:

`U62011KA2026PTC123456`

| Segment                | Positions | Length | Description                  |
| ---------------------- | --------: | -----: | ---------------------------- |
| Listing status         |         1 |      1 | Listed / Unlisted indicator  |
| NIC code               |       2–6 |      5 | Industrial activity code     |
| Jurisdiction code      |       7–8 |      2 | State / jurisdiction segment |
| Incorporation year     |      9–12 |      4 | Year                         |
| Company classification |     13–15 |      3 | Company category             |
| Registration number    |     16–21 |      6 | Registration serial          |

Preliminary pattern:

```regex
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$
```

### 2.2 LLPIN

A Limited Liability Partnership Identification Number is described in preliminary research as three letters followed by four digits, commonly displayed with a hyphen.

Example:

`AAA-1234`

The canonical hyphen convention and acceptance of unhyphenated identifiers must be confirmed against MCA records.

Preliminary pattern:

```regex
^[A-Z]{3}-?[0-9]{4}$
```

## 3. Input Normalization

Apply normalization before validation.

| Input condition      | Action                                 |
| -------------------- | -------------------------------------- |
| Leading whitespace   | Trim                                   |
| Trailing whitespace  | Trim                                   |
| Lowercase characters | Convert to uppercase                   |
| Empty line in batch  | Skip                                   |
| Duplicate identifier | Flag duplicate                         |
| LLPIN without hyphen | Normalize only if confirmed acceptable |
| Internal whitespace  | Do not silently remove                 |

Preserve the original input for displaying errors and tracing results.

## 4. CIN Validation

### 4.1 Structural Checks

| Check           | Rule                    | Failure    |
| --------------- | ----------------------- | ---------- |
| Length          | Exactly 21 characters   | Hard error |
| Position 1      | `L` or `U`              | Hard error |
| Positions 2–6   | Five digits             | Hard error |
| Positions 7–8   | Two uppercase letters   | Hard error |
| Positions 9–12  | Four digits             | Hard error |
| Positions 13–15 | Three uppercase letters | Hard error |
| Positions 16–21 | Six digits              | Hard error |

### 4.2 Semantic Checks

| Check                                      | Expected behaviour                        |
| ------------------------------------------ | ----------------------------------------- |
| Unknown NIC code                           | Warning                                   |
| Unknown jurisdiction code                  | Warning                                   |
| Unknown classification code                | Warning                                   |
| Future incorporation year                  | Error                                     |
| Historical incorporation year              | Review against verified historical limits |
| Zero registration number                   | Pending authoritative verification        |
| Unusual listing/classification combination | Warning                                   |

Do not reject a CIN solely because its code is missing from an incomplete reference dataset.

### 4.3 Important Exceptions

- Historical CINs may use older NIC classifications.
- A company classification may be historical.
- Listing information may require external verification.
- A CIN segment does not establish the company's current business activity.
- No checksum should be assumed unless authoritative evidence establishes one.

## 5. LLPIN Validation

### 5.1 Structural Checks

| Check                  | Rule                                                | Failure        |
| ---------------------- | --------------------------------------------------- | -------------- |
| Length                 | 8 characters with hyphen, or 7 without              | Hard error     |
| First three characters | Uppercase letters                                   | Hard error     |
| Hyphen                 | Optional during normalization, pending verification | Format warning |
| Final four characters  | Numeric digits                                      | Hard error     |

### 5.2 Semantic Checks

- Do not infer the incorporation year from the alphabetic prefix.
- Do not infer the state or ROC from the LLPIN.
- Do not infer the LLP's active status from its identifier.
- Do not assume a checksum exists.
- Verify the sequential numbering rule and canonical format against official MCA evidence.

## 6. Entity Detection

Use deterministic rules to distinguish identifiers.

| Identifier       | Detection                                                   |
| ---------------- | ----------------------------------------------------------- |
| CIN              | 21-character CIN pattern                                    |
| LLPIN            | Three letters followed by four digits, with optional hyphen |
| Other identifier | Unsupported identifier                                      |
| Malformed input  | Invalid format                                              |

Do not classify an identifier as CIN or LLPIN based only on a partial match.

## 7. Validation Result Model

Every input should produce a structured result.

Suggested fields:

```json
{
  "input": "U62011KA2026PTC123456",
  "normalized_input": "U62011KA2026PTC123456",
  "entity_type": "COMPANY",
  "structural_status": "VALID",
  "registry_status": "UNVERIFIED",
  "decoded_information": {},
  "errors": [],
  "warnings": []
}
```

### Structural Status

| Status              | Meaning                                                         |
| ------------------- | --------------------------------------------------------------- |
| VALID               | All verified structural checks passed                           |
| VALID_WITH_WARNINGS | Structure passed, but some codes or semantics need verification |
| INVALID             | One or more structural checks failed                            |

### Registry Status

| Status            | Meaning                                          |
| ----------------- | ------------------------------------------------ |
| VERIFIED_ACTIVE   | MCA confirms active registration                 |
| VERIFIED_INACTIVE | MCA confirms inactive or other non-active status |
| NOT_FOUND         | Lookup did not find the identifier               |
| UNVERIFIED        | No registry lookup was performed                 |

A registry status must never be inferred from structural validation alone.

## 8. Error and Warning Categories

Suggested error codes:

| Code                      | Meaning                                      |
| ------------------------- | -------------------------------------------- |
| INVALID_LENGTH            | Incorrect identifier length                  |
| INVALID_CHARACTER         | Unsupported character                        |
| INVALID_LISTING_CODE      | Invalid listing indicator                    |
| INVALID_YEAR_FORMAT       | Invalid year segment                         |
| FUTURE_INCORPORATION_YEAR | Year is in the future                        |
| INVALID_SERIAL_FORMAT     | Registration number has invalid format       |
| INVALID_IDENTIFIER_FORMAT | Identifier does not match a supported format |

Suggested warning codes:

| Code                        | Meaning                                       |
| --------------------------- | --------------------------------------------- |
| UNKNOWN_NIC_CODE            | NIC code not found in current reference data  |
| UNKNOWN_JURISDICTION_CODE   | Jurisdiction code not found                   |
| UNKNOWN_CLASSIFICATION_CODE | Classification code not found                 |
| HISTORICAL_MAPPING          | Historical code detected                      |
| AMBIGUOUS_NIC_VERSION       | NIC revision cannot be determined confidently |
| NON_CANONICAL_LLPIN_FORMAT  | LLPIN formatting needs normalization          |
| DUPLICATE_IDENTIFIER        | Identifier appears more than once             |
| REGISTRY_LOOKUP_REQUIRED    | MCA verification has not been performed       |

## 9. Batch Processing Rules

- Accept multiple identifiers, one per line.
- Process each non-empty line independently.
- An invalid identifier must not stop the batch.
- Preserve input order.
- Flag duplicates.
- Return an individual result for every processed identifier.
- Clearly distinguish skipped empty lines from invalid identifiers.

## 10. Structural Validation vs. Registry Verification

The application must support offline structural validation.

It must not claim that an identifier exists merely because it matches the expected pattern.

Actual registration, legal name, registered address, incorporation date and current status require reliable MCA master-data verification.

## 11. Implementation Principles

1. Use deterministic validation logic.
2. Keep reference mappings separate from validation code.
3. Version NIC and jurisdiction datasets.
4. Treat unknown semantic codes as warnings where appropriate.
5. Do not use an LLM to decide whether an identifier is structurally valid.
6. Keep errors and warnings machine-readable.
7. Keep structural and registry statuses independent.

## 12. Pending Verification

Before freezing these rules, verify:

- Official CIN segment definitions.
- Historical NIC revisions and actual CIN usage.
- Complete jurisdiction code mappings.
- Company classification code meanings.
- LLPIN canonical formatting.
- LLPIN sequential allocation rules.
- Historical exceptions to serial-number and year checks.
- CIN changes following corporate events.

**Current conclusion:** The validation model and separation of structural checks from MCA verification are proposed design decisions. Individual domain rules remain subject to authoritative source verification.
