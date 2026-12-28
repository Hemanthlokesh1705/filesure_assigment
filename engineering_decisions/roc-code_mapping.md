# ROC and CIN Jurisdiction Code Mapping

**Status:** Research – Pending Verification  
**Purpose:** Maintain a reference for decoding the two-character jurisdiction segment of Indian CINs.

## 1. Objective

The CIN contains a two-character segment at positions 7–8.

This segment is commonly described as the state code. However, it must not be confused with the current Registrar of Companies (ROC) office identifier.

The application should distinguish:

- CIN jurisdiction code.
- State or Union Territory.
- ROC office.
- Historical jurisdiction.
- Current ROC jurisdiction.

## 2. Important Distinction

India has multiple ROC offices within certain states.

Therefore:

- One state may have multiple ROC offices.
- A CIN jurisdiction code does not necessarily identify one specific ROC office.
- The exact ROC jurisdiction may require MCA master-data lookup.
- Historical CINs may contain codes that differ from current administrative arrangements.

**Design decision:** Do not derive an exact ROC office solely from the two-character CIN segment.

## 3. Preliminary Code Reference

The following mappings are candidates identified during initial research. They are not yet an approved, exhaustive mapping.

| CIN code | State / UT                  | Research status                    |
| -------- | --------------------------- | ---------------------------------- |
| AN       | Andaman and Nicobar Islands | Pending verification               |
| AP       | Andhra Pradesh              | Pending verification               |
| AR       | Arunachal Pradesh           | Pending verification               |
| AS       | Assam                       | Pending verification               |
| BR       | Bihar                       | Pending verification               |
| CG       | Chhattisgarh                | Pending verification               |
| CH       | Chandigarh                  | Pending verification               |
| DD       | Daman and Diu               | Historical mapping to verify       |
| DL       | Delhi                       | Pending verification               |
| DN       | Dadra and Nagar Haveli      | Historical mapping to verify       |
| GA       | Goa                         | Pending verification               |
| GJ       | Gujarat                     | Pending verification               |
| HP       | Himachal Pradesh            | Pending verification               |
| HR       | Haryana                     | Pending verification               |
| JH       | Jharkhand                   | Pending verification               |
| JK       | Jammu and Kashmir           | Pending verification               |
| KA       | Karnataka                   | Pending verification               |
| KL       | Kerala                      | Pending verification               |
| LA       | Ladakh                      | Unverified                         |
| LD       | Lakshadweep                 | Pending verification               |
| MH       | Maharashtra                 | Pending verification               |
| ML       | Meghalaya                   | Pending verification               |
| MN       | Manipur                     | Pending verification               |
| MP       | Madhya Pradesh              | Pending verification               |
| MZ       | Mizoram                     | Pending verification               |
| NL       | Nagaland                    | Pending verification               |
| OR       | Odisha                      | Historical mapping to verify       |
| OD       | Odisha                      | Pending verification               |
| PB       | Punjab                      | Pending verification               |
| PY       | Puducherry                  | Pending verification               |
| RJ       | Rajasthan                   | Pending verification               |
| SK       | Sikkim                      | Pending verification               |
| TG       | Telangana                   | Pending verification               |
| TS       | Telangana                   | Historical/current usage to verify |
| TN       | Tamil Nadu                  | Pending verification               |
| TR       | Tripura                     | Pending verification               |
| UP       | Uttar Pradesh               | Pending verification               |
| UR       | Uttarakhand                 | Pending verification               |
| UT       | Uttarakhand                 | Historical/current usage to verify |
| WB       | West Bengal                 | Pending verification               |

**Important:** This is a research checklist, not a production-ready allowlist. The additional aliases `CT`, `PN`, `MR`, `ME`, `TZ` and `UK` mentioned in preliminary research are deliberately excluded from the accepted mapping until independently verified.

## 4. February 2026 ROC Restructuring

Initial research indicates that ROC jurisdictions were reorganized with effect from 16 February 2026.

The restructuring included changes involving:

- Delhi and Haryana.
- Uttar Pradesh.
- Maharashtra.
- West Bengal.

The exact impact on existing CINs and the allocation of jurisdiction codes must be verified against MCA notifications and official records.

A change in ROC administrative jurisdiction must not automatically be interpreted as a change in an existing CIN.

## 5. Recommended Data Model

Maintain jurisdiction codes separately from ROC offices.

Suggested structure:

```json
{
  "code": "KA",
  "state": "Karnataka",
  "status": "pending_verification",
  "effective_from": null,
  "effective_to": null,
  "source": null,
  "notes": "Candidate mapping; verify against MCA records"
}
```

For ROC offices, maintain a separate dataset:

```json
{
  "roc_id": "roc_bengaluru",
  "name": "Registrar of Companies, Bengaluru",
  "state": "Karnataka",
  "effective_from": null,
  "effective_to": null,
  "source": null
}
```

These are conceptual examples, not verified production records.

## 6. Verification Requirements

Before implementation, verify:

1. Every known CIN jurisdiction code using MCA records.
2. Historical codes and their corresponding states.
3. Whether aliases were actually used in issued CINs.
4. Whether the 2026 restructuring changed any CIN allocation rules.
5. The relationship between CIN jurisdiction codes and current ROC offices.
6. Whether any codes are obsolete but still valid in existing CINs.

## 7. Implementation Decisions

- Do not hardcode only the current ROC office list as valid CIN codes.
- Do not assume state abbreviations are automatically valid CIN codes.
- Keep historical and current mappings versioned.
- Unknown codes should produce a warning rather than an automatic rejection when the identifier has valid syntax.
- Do not claim an exact ROC office without sufficient evidence.

## 8. Sources to Verify

- Ministry of Corporate Affairs: https://www.mca.gov.in/
- MCA ROC directory: https://www.mca.gov.in/content/mca/global/en/contact-us/roc.html
- Gazette of India: https://egazette.gov.in/
- Press Information Bureau: https://pib.gov.in/

**Current conclusion:** The CIN jurisdiction mapping requires further verification. The preliminary list must not be treated as exhaustive or authoritative.
