# LAW-SPEC: Ireland Revenue 2026 Company Car Benefit-in-Kind (BIK) (`ie-bik-car`)

## 1. Metadata & Effective Window
- **App Slug**: `ie-bik-car`
- **Jurisdiction**: Ireland (IE — Office of the Revenue Commissioners)
- **Statute / Scheme**: Taxes Consolidation Act 1997 Sec. 121 & Budget 2026 — CO2 Categories A1 (EV) to E, Business Mileage Bands (0–26k / 26–39k / 39–48k / 48k+ km), €10,000 Universal OMV Relief (A1–D), & €20,000 Additional EV OMV Relief (€30,000 Total EV Relief)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Office of the Revenue Commissioners (Revenue.ie) | Benefit-in-Kind (BIK) on Employer-Provided Vehicles — 2026 CO2 Categories (A1–E) & Mileage Bands | https://www.revenue.ie/en/employing-people/benefit-in-kind-for-employers/private-use-company-cars/calculating-value-benefit.aspx |
| S2 | Office of the Revenue Commissioners (Revenue.ie) | 2026 Universal €10,000 OMV Relief (Categories A1–D) & €20,000 Additional Electric Vehicle Relief (€30,000 Combined) | https://www.revenue.ie/en/employing-people/benefit-in-kind-for-employers/private-use-company-cars/exemptions.aspx |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `omvEur` | number | `> 0` | `50000` | Original Market Value (OMV) of company car in EUR. |
| `co2Category` | enum | `A1` \| `A` \| `B` \| `C` \| `D` \| `E` | `A1` | `A1` (0 g/km EV), `A` (1–59), `B` (60–99), `C` (100–139), `D` (140–179), `E` (180+). |
| `annualBusinessKm` | integer | `>= 0` | `20000` | Annual business kilometres (`0–26,000`, `26,001–39,000`, `39,001–48,000`, `48,001+`). |

### 3.2 Core Statutory Constants (2026 Budget, S1, S2)
1. **2026 OMV Reliefs**:
   - Categories `A, B, C, D`: **`€10,000`** universal OMV reduction.
   - Category `A1` (0 g/km BEV): `€10,000` universal + `€20,000` EV-specific = **`€30,000`** total OMV reduction.
   - Category `E`: **`€0`** reduction.
   - `taxableOmv = max(0, omvEur - omvRelief)`.
2. **2026 BIK % Table (by Mileage Band `0–26k / 26–39k / 39–48k / 48k+`)**:
   - `A1 (EV)`: `15% / 12% / 9% / 6%`
   - `A`: `22.5% / 18% / 13.5% / 9%`
   - `B`: `26.25% / 21% / 15.75% / 10.5%`
   - `C`: `30% / 24% / 18% / 12%`
   - `D`: `33.75% / 27% / 20.25% / 13.5%`
   - `E`: `37.5% / 30% / 22.5% / 15%`

### 3.3 Exact Calculation Algorithm
```text
omvRelief = (co2Category == 'A1') ? 30000 : ((co2Category == 'E') ? 0 : 10000)
taxableOmv = max(0, omvEur - omvRelief)
annualBikEur = round2(taxableOmv * bikRate(co2Category, annualBusinessKm))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2026 EV Cat A1, OMV €50,000, 30,000 km -> Relief €30k -> Taxable €20k × 12% = €2,400)**: `omvEur=50000, co2Category=A1, annualBusinessKm=30000, taxableOmv=20000, annualBikEur=2400` (S1, S2).
2. **Case 2 (2026 EV Cat A1, OMV €30,000 -> Relief €30k -> Taxable €0 -> BIK €0)**: `omvEur=30000, co2Category=A1, annualBusinessKm=10000, taxableOmv=0, annualBikEur=0` (S2).
3. **Case 3 (Cat C petrol, OMV €40,000, 20,000 km -> Relief €10k -> Taxable €30k × 30% = €9,000)**: `omvEur=40000, co2Category=C, annualBusinessKm=20000, taxableOmv=30000, annualBikEur=9000` (S1).
4. **Case 4 (Cat E high CO2, OMV €60,000, 20,000 km -> Relief €0 -> €60k × 37.5% = €22,500)**: `omvEur=60000, co2Category=E, annualBusinessKm=20000, taxableOmv=60000, annualBikEur=22500` (S1).
5. **Case 5 (Cat B hybrid, OMV €40,000, 50,000 km > 48k -> Relief €10k -> €30k × 10.5% = €3,150)**: `omvEur=40000, co2Category=B, annualBusinessKm=50000, taxableOmv=30000, annualBikEur=3150` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Ireland Revenue 2026 company car BIK (Cat A1 EV rates 15%/12%/9%/6%, €30,000 combined EV OMV relief, €10,000 Cat A–D relief) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js and app.js default to 2026 A1 15%/12%/9%/6%, €30k EV relief, €10k Cat A-D relief, €0 Cat E); upgraded to R0-VERIFIED. | S1, S2 |
