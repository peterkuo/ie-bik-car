# ie-bik-car Parity Matrix（calculator-kit 同位取代）

> 基準版：`v001`（`origin/main` `2c3c422` / `dc6e15d`）＋ 未提交本機候選 `v002`（`IE-BIK-CAR-P2-001`）
> 目標版：`v002`（`calculator-kit` v1.1.0 單引擎同位取代，保留原 UI/CSS/儲存鍵/PWA 身分）

| 既有功能 / 賣點 / 定案 | 舊版狀態 | 新版承接方式 | 標記 | 備註與證據 |
| --- | --- | --- | --- | --- |
| 身分與 PWA（`scope: "./"`, `start_url: "./"`, 無 `id` 更動） | `manifest.webmanifest` | 完全保留不改動 | `preserved` | 無重裝洗白風險 |
| `(A)` 類 `data-region="IE"` 與單語 `[en]` Beta 隱藏 `#language`（R127） | `index.html`, `locales.js` | 完全保留不改動 | `preserved` | 摘 Beta 前再補 18 語 |
| `LAW_META.reviewDue`（`2027-01-01`）與逾期黃色警示條（R130） | `calc.js`, `app.js`, `index.html` | 保留原 `2027-01-01` 覆核日與 UTC `>=` 觸發語意，維持開放試算 | `preserved` | 不因換代順延覆核日；`LAW-SPEC.md` 所列 `2027-01-15` 留待跨年覆核任務統一處理 |
| 2026 Category A1（0 g/km EV：`15%/12%/9%/6%`）與 €30k 減免 | 手寫 `calc.js` | `descriptor.json` `ruleSet: ie-bik-2026` 宣告式 DAG | `preserved` | 由 12 筆獨立 Oracle + 三方對拍驗證 |
| 2025 比較模式（EV `22.5%/18%/13.5%/9%`、€45k 減免） | 手寫 `calc.js` | `descriptor.json` `ruleSet: ie-bik-2025` 宣告式 DAG | `preserved` | `2025-12-31` → `2026-01-01` 邊界納入 `r230Probes` |
| CO2 級距 A–E 與 4 里程級距（`0–26k / 26,001–39k / 39,001–48k / 48,001+ km`） | 手寫 `calc.js` | `descriptor.json` `lookup.exact` + `lookup.range` | `preserved` | 覆蓋 26k/39k/48k ±1 km 邊界 |
| 商務里程滑桿精確對齊跨級距邊界（`IE-BIK-CAR-P2-001`） | `v001` 上限 `60000`、`step=500` | 承接本機候選 `v002`：`max="200000"`、`step="1"`，同步 `app.js` `Math.min(200000, ...)` | `improved` | 保留未提交本機候選修補 |
| 按日比例分攤（Part-year UTC days） | 手寫 `calc.js` | `calc.js` 復用 `CK.parseStrictIsoDate` 算日數後送 `descriptor.json` `mulDivRound` | `preserved` | 2026-07-01..2026-12-31 = 184/365 |
| 員工分攤「making good」（上限為按比例 BIK，不變負數） | 手寫 `calc.js` | `descriptor.json` `math.min` + `math.sub` | `preserved` | 含超額 €99,999 測例 |
| 邊際 PAYE + USC + PRSI 預估（52.35% / 27.35% / BIK only / 自訂） | 手寫 `calc.js` | `descriptor.json` 宣告式 `combinedTaxBps` 與月／週換算 | `preserved` | `default: 0` 確保純 BIK Oracle 乾淨，`app.js` 預設 52.35% |
| 下一里程級距斷崖省稅提示（`nextBandHint`）與年度對比列 | 手寫 `calc.js` | `descriptor.json` 計算 `hasNextBandHint`/`kmToNextBand`/`nextBandSavingCents` | `preserved` | 零重複公式 |
| 非法／超限／負數輸入安全撤回（R254） | 舊版會靜默夾為 `0` | `engine.evaluate` 嚴格撤回；`app.js` 顯示 `—` 提示並暫停列印與複製直到恢復合法 | `improved` | 空白 Reset 仍親切視為 `€0.00` |
| 2025 模式 `#msRateBadge` / `#matrixHeading` 顯示 `Cat A (0 g/km EV)` | `HANDOFF.md` P2 建議 | 與 `#resultEyebrow` 同步顯示 | `improved` | 消除 2025 模式下標籤顯示 `Cat A1` 的不一致 |
| 儲存鍵 `ie-bik-car.state.v1` 無損續用與回退 | `app.js` | 原鍵名不變，保留既有欄位結構與損壞自癒 | `preserved` | 通過升級 → 編輯 → 回退 → 再升級演練 |
| 快選範例（EV €52k / PHEV €48k / Petrol €42k）、Reset+Undo Toast、Print / A4、Copy Summary | `index.html`, `app.js` | 全數保留 | `preserved` | 離線與桌面／手機皆可操作 |
| `#moreApps` 放「？」底部（R110）、`#share` 放「？」頂端（R053）、無 `#fragment` 外洩 | `index.html`, `app.js` | 全數保留，`privacy.share: "none"` | `preserved` | 符合私人財務試算隱私原則 |
| 離線單檔 `offline.html` 與 Service Worker `sw.js` | `offline.mjs`, `sw.js` | 加入 `calc-kit.js`、`calc-descriptor.js` 到預快取與依序內聯 | `preserved` | 通過 `history.mjs` 封存隔離與無網驗證 |
