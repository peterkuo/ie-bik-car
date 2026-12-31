'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ie-bik-car",
  "revision": "2.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IE",
    "jurisdiction": "IE",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Revenue Commissioners (Ireland)",
    "officialUrl": "https://www.revenue.ie/en/employing-people/benefit-in-kind-for-employers/private-use-company-cars/calculating-value-benefit.aspx",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Dublin",
    "sources": [
      "Taxes Consolidation Act 1997 Sec. 121 & Revenue Commissioners TDM Part 05-01-01b (2025-2026)",
      "Budget 2026: Category A1 (0 g/km EV) 15%/12%/9%/6% rates, EUR 10,000 universal OMV relief (A1-D), EUR 20,000 EV relief (EUR 30,000 combined in 2026; EUR 45,000 in 2025), permanent 48,001+ km threshold"
    ],
    "exclusions": [
      "Regular home-to-work commuting is excluded from annual business mileage",
      "Marginal PAYE/USC/PRSI estimate excludes personal tax credits, joint assessment, and full payslip deductions"
    ],
    "assumptions": [
      "OMV uses the official Irish list price new including VAT and VRT",
      "Tax years 2025 and 2026 are 365-day non-leap years; EUR values round HALF_UP to 2 decimal places"
    ]
  },
  "ruleSets": [
    {
      "id": "ie-bik-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "ie2025"
    },
    {
      "id": "ie-bik-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ie2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "omvEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "52000",
      "allowGrouping": true,
      "signed": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "category",
      "type": "enum",
      "options": [
        "A1",
        "A",
        "B",
        "C",
        "D",
        "E"
      ],
      "default": "A1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "annualKm",
      "type": "integer",
      "min": "0",
      "max": "200000",
      "default": "30000",
      "allowGrouping": false,
      "slider": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "partYear",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "activeDays",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "365",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "contribEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "signed": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "itBps",
      "type": "integer",
      "min": "0",
      "max": "10000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "uscBps",
      "type": "integer",
      "min": "0",
      "max": "10000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "prsiBps",
      "type": "integer",
      "min": "0",
      "max": "10000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    }
  ],
  "params": {
    "ie2025": {
      "yearDays": "365",
      "taxYearInt": "2025",
      "categoryTable": {
        "A1": {
          "r0": "2250",
          "r1": "1800",
          "r2": "1350",
          "r3": "900",
          "universalCap": "1000000",
          "evCap": "3500000"
        },
        "A": {
          "r0": "2250",
          "r1": "1800",
          "r2": "1350",
          "r3": "900",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "B": {
          "r0": "2625",
          "r1": "2100",
          "r2": "1575",
          "r3": "1050",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "C": {
          "r0": "3000",
          "r1": "2400",
          "r2": "1800",
          "r3": "1200",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "D": {
          "r0": "3375",
          "r1": "2700",
          "r2": "2025",
          "r3": "1350",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "E": {
          "r0": "3750",
          "r1": "3000",
          "r2": "2250",
          "r3": "1500",
          "universalCap": "0",
          "evCap": "0"
        }
      },
      "mileageBands": [
        {
          "min": "0",
          "max": "26000",
          "bandId": "0",
          "nextBandMinKm": "26001"
        },
        {
          "min": "26001",
          "max": "39000",
          "bandId": "1",
          "nextBandMinKm": "39001"
        },
        {
          "min": "39001",
          "max": "48000",
          "bandId": "2",
          "nextBandMinKm": "48001"
        },
        {
          "min": "48001",
          "max": null,
          "bandId": "3",
          "nextBandMinKm": "0"
        }
      ]
    },
    "ie2026": {
      "yearDays": "365",
      "taxYearInt": "2026",
      "categoryTable": {
        "A1": {
          "r0": "1500",
          "r1": "1200",
          "r2": "900",
          "r3": "600",
          "universalCap": "1000000",
          "evCap": "2000000"
        },
        "A": {
          "r0": "2250",
          "r1": "1800",
          "r2": "1350",
          "r3": "900",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "B": {
          "r0": "2625",
          "r1": "2100",
          "r2": "1575",
          "r3": "1050",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "C": {
          "r0": "3000",
          "r1": "2400",
          "r2": "1800",
          "r3": "1200",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "D": {
          "r0": "3375",
          "r1": "2700",
          "r2": "2025",
          "r3": "1350",
          "universalCap": "1000000",
          "evCap": "0"
        },
        "E": {
          "r0": "3750",
          "r1": "3000",
          "r2": "2250",
          "r3": "1500",
          "universalCap": "0",
          "evCap": "0"
        }
      },
      "mileageBands": [
        {
          "min": "0",
          "max": "26000",
          "bandId": "0",
          "nextBandMinKm": "26001"
        },
        {
          "min": "26001",
          "max": "39000",
          "bandId": "1",
          "nextBandMinKm": "39001"
        },
        {
          "min": "39001",
          "max": "48000",
          "bandId": "2",
          "nextBandMinKm": "48001"
        },
        {
          "min": "48001",
          "max": null,
          "bandId": "3",
          "nextBandMinKm": "0"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "omvCents",
      "op": "round.clamp",
      "args": [
        "$in.omvEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "100000000"
      },
      "errorField": "omvEur"
    },
    {
      "id": "kmChecked",
      "op": "round.clamp",
      "args": [
        "$in.annualKm"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "200000"
      },
      "errorField": "annualKm"
    },
    {
      "id": "contribCents",
      "op": "round.clamp",
      "args": [
        "$in.contribEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "100000000"
      },
      "errorField": "contribEur"
    },
    {
      "id": "rawActiveDays",
      "op": "logic.if",
      "args": [
        "$in.partYear",
        "$in.activeDays",
        "$p.yearDays"
      ]
    },
    {
      "id": "effectiveActiveDays",
      "op": "round.clamp",
      "args": [
        "$n.rawActiveDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.yearDays",
      "errorField": "activeDays"
    },
    {
      "id": "universalCapCents",
      "op": "lookup.exact",
      "args": [
        "$p.categoryTable",
        "$in.category"
      ],
      "field": "universalCap",
      "errorField": "category"
    },
    {
      "id": "evCapCents",
      "op": "lookup.exact",
      "args": [
        "$p.categoryTable",
        "$in.category"
      ],
      "field": "evCap",
      "errorField": "category"
    },
    {
      "id": "r0Bps",
      "op": "lookup.exact",
      "args": [
        "$p.categoryTable",
        "$in.category"
      ],
      "field": "r0",
      "errorField": "category"
    },
    {
      "id": "r1Bps",
      "op": "lookup.exact",
      "args": [
        "$p.categoryTable",
        "$in.category"
      ],
      "field": "r1",
      "errorField": "category"
    },
    {
      "id": "r2Bps",
      "op": "lookup.exact",
      "args": [
        "$p.categoryTable",
        "$in.category"
      ],
      "field": "r2",
      "errorField": "category"
    },
    {
      "id": "r3Bps",
      "op": "lookup.exact",
      "args": [
        "$p.categoryTable",
        "$in.category"
      ],
      "field": "r3",
      "errorField": "category"
    },
    {
      "id": "bandIdRaw",
      "op": "lookup.range",
      "args": [
        "$p.mileageBands",
        "$n.kmChecked"
      ],
      "field": "bandId",
      "errorField": "annualKm"
    },
    {
      "id": "bandId",
      "op": "math.add",
      "args": [
        "$n.bandIdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextBandMinKmRaw",
      "op": "lookup.range",
      "args": [
        "$p.mileageBands",
        "$n.kmChecked"
      ],
      "field": "nextBandMinKm",
      "errorField": "annualKm"
    },
    {
      "id": "nextBandMinKm",
      "op": "math.add",
      "args": [
        "$n.nextBandMinKmRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isBand0",
      "op": "logic.eq",
      "args": [
        "$n.bandId",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isBand1",
      "op": "logic.eq",
      "args": [
        "$n.bandId",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "isBand2",
      "op": "logic.eq",
      "args": [
        "$n.bandId",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "rate2or3",
      "op": "logic.if",
      "args": [
        "$n.isBand2",
        "$n.r2Bps",
        "$n.r3Bps"
      ]
    },
    {
      "id": "rate1to3",
      "op": "logic.if",
      "args": [
        "$n.isBand1",
        "$n.r1Bps",
        "$n.rate2or3"
      ]
    },
    {
      "id": "rateBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.isBand0",
        "$n.r0Bps",
        "$n.rate1to3"
      ]
    },
    {
      "id": "rateBps",
      "op": "math.add",
      "args": [
        "$n.rateBpsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextRate1to3",
      "op": "logic.if",
      "args": [
        "$n.isBand1",
        "$n.r2Bps",
        "$n.r3Bps"
      ]
    },
    {
      "id": "nextRateBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.isBand0",
        "$n.r1Bps",
        "$n.nextRate1to3"
      ]
    },
    {
      "id": "nextRateBps",
      "op": "math.add",
      "args": [
        "$n.nextRateBpsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "universalReliefCents",
      "op": "math.min",
      "args": [
        "$n.omvCents",
        "$n.universalCapCents"
      ]
    },
    {
      "id": "remainingAfterUniversal",
      "op": "math.sub",
      "args": [
        "$n.omvCents",
        "$n.universalReliefCents"
      ]
    },
    {
      "id": "evReliefCents",
      "op": "math.min",
      "args": [
        "$n.remainingAfterUniversal",
        "$n.evCapCents"
      ]
    },
    {
      "id": "totalReliefCents",
      "op": "math.add",
      "args": [
        "$n.universalReliefCents",
        "$n.evReliefCents"
      ]
    },
    {
      "id": "adjustedOmvCents",
      "op": "math.sub",
      "args": [
        "$n.omvCents",
        "$n.totalReliefCents"
      ]
    },
    {
      "id": "fullYearGrossBikCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.adjustedOmvCents",
        "$n.rateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isFullYearDays",
      "op": "logic.eq",
      "args": [
        "$n.effectiveActiveDays",
        "$p.yearDays"
      ]
    },
    {
      "id": "proRataCalcCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.fullYearGrossBikCents",
        "$n.effectiveActiveDays",
        "$p.yearDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "proRataBikCents",
      "op": "logic.if",
      "args": [
        "$n.isFullYearDays",
        "$n.fullYearGrossBikCents",
        "$n.proRataCalcCents"
      ]
    },
    {
      "id": "appliedContribCents",
      "op": "math.min",
      "args": [
        "$n.proRataBikCents",
        "$n.contribCents"
      ]
    },
    {
      "id": "annualBikCents",
      "op": "math.sub",
      "args": [
        "$n.proRataBikCents",
        "$n.appliedContribCents"
      ]
    },
    {
      "id": "monthlyBikCents",
      "op": "math.divRound",
      "args": [
        "$n.annualBikCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyBikCents",
      "op": "math.divRound",
      "args": [
        "$n.annualBikCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "itPlusUscBps",
      "op": "math.add",
      "args": [
        "$in.itBps",
        "$in.uscBps"
      ]
    },
    {
      "id": "combinedTaxBps",
      "op": "math.add",
      "args": [
        "$n.itPlusUscBps",
        "$in.prsiBps"
      ]
    },
    {
      "id": "estAnnualTaxCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualBikCents",
        "$n.combinedTaxBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "estMonthlyTaxCents",
      "op": "math.divRound",
      "args": [
        "$n.estAnnualTaxCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "estWeeklyTaxCents",
      "op": "math.divRound",
      "args": [
        "$n.estAnnualTaxCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nextFullYearCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.adjustedOmvCents",
        "$n.nextRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nextProRataCalcCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.nextFullYearCents",
        "$n.effectiveActiveDays",
        "$p.yearDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nextProRataCents",
      "op": "logic.if",
      "args": [
        "$n.isFullYearDays",
        "$n.nextFullYearCents",
        "$n.nextProRataCalcCents"
      ]
    },
    {
      "id": "nextAppliedContribCents",
      "op": "math.min",
      "args": [
        "$n.nextProRataCents",
        "$n.contribCents"
      ]
    },
    {
      "id": "nextAnnualBikCents",
      "op": "math.sub",
      "args": [
        "$n.nextProRataCents",
        "$n.nextAppliedContribCents"
      ]
    },
    {
      "id": "rawNextBandSaving",
      "op": "math.sub",
      "args": [
        "$n.annualBikCents",
        "$n.nextAnnualBikCents"
      ]
    },
    {
      "id": "nextBandSavingCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNextBandSaving"
      ]
    },
    {
      "id": "hasLowerBand",
      "op": "logic.lt",
      "args": [
        "$n.bandId",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "hasPositiveAdjOmv",
      "op": "logic.gt",
      "args": [
        "$n.adjustedOmvCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasPositiveSaving",
      "op": "logic.gt",
      "args": [
        "$n.nextBandSavingCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasNextBandHint",
      "op": "logic.and",
      "args": [
        "$n.hasLowerBand",
        "$n.hasPositiveAdjOmv",
        "$n.hasPositiveSaving"
      ]
    },
    {
      "id": "rawKmNeeded",
      "op": "math.sub",
      "args": [
        "$n.nextBandMinKm",
        "$n.kmChecked"
      ]
    },
    {
      "id": "kmNeededPos",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawKmNeeded"
      ]
    },
    {
      "id": "kmToNextBand",
      "op": "logic.if",
      "args": [
        "$n.hasLowerBand",
        "$n.kmNeededPos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "taxYearNum",
      "op": "math.add",
      "args": [
        "$p.taxYearInt",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "yearDaysNum",
      "op": "math.add",
      "args": [
        "$p.yearDays",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "taxYear",
      "ref": "$n.taxYearNum",
      "type": "integer",
      "unit": "year"
    },
    {
      "id": "yearDays",
      "ref": "$n.yearDaysNum",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "omvCents",
      "ref": "$n.omvCents",
      "type": "money"
    },
    {
      "id": "annualKm",
      "ref": "$n.kmChecked",
      "type": "integer",
      "unit": "km"
    },
    {
      "id": "bandId",
      "ref": "$n.bandId",
      "type": "integer",
      "unit": "band"
    },
    {
      "id": "rateBps",
      "ref": "$n.rateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "universalCapCents",
      "ref": "$n.universalCapCents",
      "type": "money"
    },
    {
      "id": "evCapCents",
      "ref": "$n.evCapCents",
      "type": "money"
    },
    {
      "id": "universalReliefCents",
      "ref": "$n.universalReliefCents",
      "type": "money"
    },
    {
      "id": "evReliefCents",
      "ref": "$n.evReliefCents",
      "type": "money"
    },
    {
      "id": "totalReliefCents",
      "ref": "$n.totalReliefCents",
      "type": "money"
    },
    {
      "id": "adjustedOmvCents",
      "ref": "$n.adjustedOmvCents",
      "type": "money"
    },
    {
      "id": "fullYearGrossBikCents",
      "ref": "$n.fullYearGrossBikCents",
      "type": "money"
    },
    {
      "id": "effectiveActiveDays",
      "ref": "$n.effectiveActiveDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "proRataBikCents",
      "ref": "$n.proRataBikCents",
      "type": "money"
    },
    {
      "id": "contribCents",
      "ref": "$n.contribCents",
      "type": "money"
    },
    {
      "id": "appliedContribCents",
      "ref": "$n.appliedContribCents",
      "type": "money"
    },
    {
      "id": "annualBikCents",
      "ref": "$n.annualBikCents",
      "type": "money"
    },
    {
      "id": "monthlyBikCents",
      "ref": "$n.monthlyBikCents",
      "type": "money"
    },
    {
      "id": "weeklyBikCents",
      "ref": "$n.weeklyBikCents",
      "type": "money"
    },
    {
      "id": "combinedTaxBps",
      "ref": "$n.combinedTaxBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "estAnnualTaxCents",
      "ref": "$n.estAnnualTaxCents",
      "type": "money"
    },
    {
      "id": "estMonthlyTaxCents",
      "ref": "$n.estMonthlyTaxCents",
      "type": "money"
    },
    {
      "id": "estWeeklyTaxCents",
      "ref": "$n.estWeeklyTaxCents",
      "type": "money"
    },
    {
      "id": "hasNextBandHint",
      "ref": "$n.hasNextBandHint",
      "type": "boolean"
    },
    {
      "id": "kmToNextBand",
      "ref": "$n.kmToNextBand",
      "type": "integer",
      "unit": "km"
    },
    {
      "id": "nextBandMinKm",
      "ref": "$n.nextBandMinKm",
      "type": "integer",
      "unit": "km"
    },
    {
      "id": "nextRateBps",
      "ref": "$n.nextRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "nextBandSavingCents",
      "ref": "$n.nextBandSavingCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "annualBikCents",
          "monthlyBikCents",
          "weeklyBikCents",
          "estAnnualTaxCents"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "calc",
      "breakdown"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IE-BIK-2026-A1-50K-30K",
      "IE-BIK-2026-A1-30K-10K",
      "IE-BIK-2026-C-40K-20K",
      "IE-BIK-2026-E-60K-20K",
      "IE-BIK-2026-B-40K-50K",
      "IE-BIK-2025-A1-52K-30K",
      "IE-BIK-2026-A1-52K-30K-PAYROLL",
      "IE-BIK-2026-A1-52K-PARTYEAR-CONTRIB"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Verified via IE-BIK-CAR-P2-001 browser slider smoke test (0..200000 km, step=1 exact mileage band boundaries)."
    },
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
