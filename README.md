# IE Company Car BIK Calc

An offline-ready calculator for Irish **Benefit-in-Kind (BIK)** company car tax under **Revenue Commissioners (Ireland) TDM Part 05-01-01b** (tax years **2025–2026**).

## Features

- **OMV Reductions & EV Relief**: Applies the €10,000 universal OMV reduction (Categories A1–D) plus EV-specific relief (€20,000 in 2026 for Category A1 = €30,000 total; €35,000 in 2025 = €45,000 total), floored at €0.
- **2026 Category A1 & CO₂ Categories (A–E)**: Calculates exact rates across all four business mileage bands (`0–26,000 km`, `26,001–39,000 km`, `39,001–48,000 km`, and the permanent `48,001+ km` tier).
- **Integer-Cents Precision**: All EUR amounts and basis-point rates use integer arithmetic to prevent floating-point drift.
- **Part-Year UTC Pro-Rata & Contributions**: Optional UTC date-range pro-rata calculation, employee contribution (“making good”) deduction, and marginal PAYE + USC + PRSI payroll estimate.
- **Mileage Band Cliff Insight & 2025/2026 Comparison**: Shows kilometres required to reach the next lower BIK band and side-by-side comparison against the prior tax year.
- **Print / A4 Summary & 100% Local Privacy**: Clean A4 print stylesheet, clipboard summary export, offline single-file HTML download (`Ctrl+S` / `⌘S`), and zero data uploads.

## Verification & Preview

Requires Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
node tools/preview.mjs
```

## Author & License

Written by **TaiOne** (TaiOne sounds like Taiwan).

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Public Directory](https://peterkuo.github.io/webApps/)
