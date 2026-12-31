# ie-bik-car 接手紀錄

## 專案定位與地區分類

- **Slug**：`ie-bik-car`
- **顯示名稱**：`IE Company Car BIK Calc`（中文：`愛爾蘭公司車 BIK 福利稅`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="IE"`（Ireland），依據愛爾蘭稅務局 Revenue Commissioners TDM Part 05-01-01b（2025–2026 稅務年度）。
- **版本狀態**：`v001 · Beta`（單語 `[en]` Beta 豁免，隱藏 `#language`；摘 `Beta` 轉正前須補齊全 18 語 UI 與通過 `PERSONA-QA.md`）。

## 預覽與發布狀態

- **目前進度**：已完成 `calculator-kit` v1.1.0 單引擎同位取代（`v002`）、保留 `IE-BIK-CAR-P2-001` 滑桿修補與原儲存鍵 `ie-bik-car.state.v1`、硬防線全綠、`verify-calc-app` 全綠、1,500 組三方對拍與 5 視角真 Chrome CDP 截圖自評（94/100，0 P0/P1）。
- **GH 發布交接**：已備妥 `v002` 交付，待完成 `v001` 封存、推送 `origin/main` 與 `publish-app.mjs ie-bik-car --sync --queue` 投遞 `directory-queue`（最新狀態見文末「v002 同位取代發布紀錄」）。
- **預覽與正式站統計**：`v001` 依 `history.mjs` 封存至 `history/v001.html`；GoatCounter 僅在正式站 `/ie-bik-car/` 線上頂層頁面統計瀏覽，私人輸入與本機預覽零上傳。

## 驗收紀錄（2026-12-27）

| 檢查項目 | 結果 | 備註 |
| --- | --- | --- |
| `node tools/prepare-preview.mjs` | `Preview v001` | 同步 `offline.html` 與 `#feedback` 版號 |
| `node --test tools/verify.mjs` | **20/20 PASS** | 含 `LAW_META`、UTC `reviewDue`、2025/2026 EV 減免、整數分守恆、里程邊界與 18 語 `directory-names.json` |
| `stability-lint.mjs . --strict` | **0 error / 0 warn** | 通過 R105 (`@media screen`)、R110 (`#moreApps`)、R053、R127、R130 (`LAW_META`)、R170、R195 |
| `stability-smoke.mjs ie-bik-car` | **8/8 gates PASS** | 雙端無溢位／無疊蓋／無遮擋、壞 storage 自癒、斷網可用（`R115` 禁下載） |
| **評審團 2.1（Round 2）** | **94 / 100（零 P0 / 零 P1）** | R1 為 88 分（修繕 `#mobileSummaryStrip` 層疊順序、桌機右欄 `shRatio=1.00` 一屏收盡、`#resetBtn` 44px 熱區）；R2 實測桌機 `shRatio=1.00`、手機 Tab1 `1.05` / Tab2 `1.12`、手機頂列 `44px` |

### 評審團 2.1 P2 後續打磨建議（轉正時順手處理）
1. 手機 `390×844` 下 `.brand` 因標題較寬將 `v001 · Beta by TaiOne` 折行，列高仍為 `44px`；轉正時可評估精簡短標。
2. `2025 (Prior)` 模式下 `#msRateBadge` 與 `#matrixHeading` 可一併同步顯示 `Cat A (0 g/km EV)` 與 `#resultEyebrow` 一致。

## 公開清單 18 語系名稱與一句話簡介草稿（R040）

| 語系 | 簡短在地名稱（`tools/directory-names.json`） | 一句話自然簡介草稿（R040） |
| --- | --- | --- |
| `en` | Ireland Company Car BIK Calc | Calculate Irish company car Benefit-in-Kind (BIK) tax for 2025–2026 by OMV, CO2 band, business mileage, and EV relief. |
| `zh-TW` | 愛爾蘭公司車 BIK 福利稅 | 試算愛爾蘭 2025–2026 年公司車 BIK 福利稅，依 OMV、CO2 級距、商務里程與電動車減免計算應稅額與薪資稅負。 |
| `zh-CN` | 爱尔兰公司车 BIK 福利税 | 试算爱尔兰 2025–2026 年公司车 BIK 福利税，按 OMV、CO2 档位、商务里程与电动车减免计算应税额与代扣税预估。 |
| `ja` | アイルランド社用車 BIK 税額計算 | アイルランドの 2025–2026 年度社用車 BIK 課税額を OMV・CO2 区分・業務走行距離・EV 控除から試算します。 |
| `ko` | 아일랜드 법인차 BIK 세금 계산기 | 2025–2026년 아일랜드 법인차 BIK 현물급여 과세액을 OMV·CO2 등급·업무 주행거리·EV 공제 기준으로 계산합니다. |
| `es` | Calculadora BIK coche empresa (Irlanda) | Calcula el impuesto BIK de coche de empresa en Irlanda (2025–2026) según OMV, tramo CO2, kilometraje laboral y alivio EV. |
| `pt` | Calculadora BIK carro empresa (Irlanda) | Calcule o imposto BIK de carro da empresa na Irlanda (2025–2026) por OMV, faixa de CO2, quilometragem e alívio para EV. |
| `fr` | Calcul BIK voiture de fonction (Irlande) | Calculez l’avantage en nature (BIK) d’une voiture de fonction en Irlande (2025–2026) selon OMV, CO2, kilométrage pro et bonus VE. |
| `de` | Irland Firmenwagen BIK-Rechner | Berechnet den irischen Firmenwagen-BIK (2025–2026) nach OMV, CO2-Klasse, Dienstkilometern und E-Auto-Freibetrag. |
| `it` | Calcolo BIK auto aziendale (Irlanda) | Calcola il benefit aziendale auto (BIK) in Irlanda per il 2025–2026 per OMV, fascia CO2, chilometri lavorativi e sgravio EV. |
| `ru` | Расчёт BIK служебного авто (Ирландия) | Расчёт налога BIK на служебный автомобиль в Ирландии (2025–2026) по OMV, классу CO2, деловому пробегу и льготе для EV. |
| `tr` | İrlanda Şirket Aracı BIK Hesaplayıcı | İrlanda 2025–2026 şirket aracı BIK vergisini OMV, CO2 sınıfı, iş kilometresi ve elektrikli araç indirimiyle hesaplar. |
| `ar` | حاسبة ضريبة سيارة العمل BIK (أيرلندا) | احسب ضريبة المزايا العينية لسيارات العمل في أيرلندا (2025–2026) حسب القيمة السوقية وانبعاثات CO2 ومسافة العمل وإعفاء السيارات الكهربائية. |
| `hi` | आयरलैंड कंपनी कार BIK टैक्स कैलकुलेटर | आयरलैंड (2025–2026) के लिए OMV, CO2 श्रेणी, व्यावसायिक माइलेज और EV छूट के अनुसार कंपनी कार BIK टैक्स की गणना करें। |
| `bn` | আয়ারল্যান্ড কোম্পানি কার BIK ট্যাক্স | আয়ারল্যান্ডের ২০২৫–২০২৬ অর্থবছরের OMV, CO2 শ্রেণি, ব্যবসায়িক মাইলেজ ও EV ছাড় অনুযায়ী কোম্পানি গাড়ির BIK কর হিসাব করুন। |
| `id` | Kalkulator Pajak Mobil Dinas BIK Irlandia | Hitung pajak BIK mobil dinas di Irlandia (2025–2026) berdasarkan OMV, kategori CO2, jarak tempuh dinas, dan insentif EV. |
| `vi` | Tính thuế BIK xe công ty (Ireland) | Tính thuế phúc lợi xe công ty (BIK) tại Ireland giai đoạn 2025–2026 theo OMV, mức CO2, số km công tác và ưu đãi xe điện. |
| `th` | คำนวณภาษีรถบริษัท BIK ไอร์แลนด์ | คำนวณภาษีสวัสดิการรถบริษัท (BIK) ของไอร์แลนด์ปี 2025–2026 ตามมูลค่า OMV ระดับ CO2 ระยะทางธุรกิจ และส่วนลดรถ EV |

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:41:53.360Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-bik-car（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-bik-car/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ie-bik-car --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 同位取代發布紀錄（calculator-kit v1.1.0，2027-01-01）

- **架構換代**：保留 `ie-bik-car` 原儲存庫、Pages URL、`manifest.webmanifest`（無重裝洗白）與儲存鍵 `ie-bik-car.state.v1`；新增 `tools/calculator-kit/descriptor.json`、`tools/oracles/index.json`、`docs/PARITY-MATRIX.md`、`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/runtime/*.mjs`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。`calc.js` 改為零重複公式的薄型單引擎轉接器；`sw.js` 與 `offline.html` 已納入預快取與依序內聯。
- **保留與改善**：完整承接先前未提交的 `IE-BIK-CAR-P2-001`（`kmInput`/`kmSlider` `max="200000"`, `step="1"`）；補上 R254 非法／負數／超限輸入安全撤回（顯示 `—` 並禁用列印／複製，清空仍親切視為 `€0.00`）；修正 R202 全域與 `@media print` `[hidden]` 保護；順手完成 `2025 (Prior)` 模式下 `#msRateBadge` 與 `#matrixHeading` 同步顯示 `Cat A (0 g/km EV)`。
- **覆核日保留差異（待跨年覆核任務處理）**：依 `CALCULATOR-KIT-MIGRATION.md` 第 5 步「不因換代自動順延覆核日」，`descriptor.json` 與 `calc.js` 保留原 `LAW_META.reviewDue = "2027-01-01"` 與 UTC `>=` 觸發邏輯；`docs/LAW-SPEC.md` 所載 `2027-01-15` 留待跨年法規更新任務對齊。
- **驗收證據**：
  - `check-law-spec.mjs ie-bik-car --require-r0-verified`：**PASS**（`R0-VERIFIED`）
  - 三方對拍（舊引擎 × 新引擎 × 獨立 Oracle）：**1,500 / 1,500 matched**（`oracleVerifiedCount=1290`, `invariantCheckedCount=6000`, `0 regression`, `0 unresolved`, `0 invariant failure`）；變形測試 **PASS**；突變測試 **7/7 caught**；儲存遷移與回退演練（`ie-bik-car.state.v1`）**PASS**。
  - `node --test tools/verify.mjs`：**21/21 PASS**（新增單引擎撤回、矩陣一致性與 `calc-kit.js`/`calc-descriptor.js` 載入順序測試）
  - `node tools/verify-calc-app.mjs ie-bik-car --require-law-spec --smoke`：**ok: true**（12 Oracles、8 R230 checks、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
  - 5 視角真 Chrome CDP 截圖（`desktop 1280×800`, `mobile 390×844`, `landscape 844×390`, `offline`, `print A4`）與功能實測：零水平溢位、桌機 `shRatio=1.00` / `rightScrollRatio=1.00`、手機 Tab1 `1.05` / Tab2 `1.12`、頂列 `44px`、`kmSlider` 精確對齊 `26000/26001/39000/39001/48000/48001/120000`、負數撤回與清空 `€0.00` 恢復正常、`@media print` 隱藏 `[hidden]` 元素。
  - 評審團 2.1 自評：**94 / 100（零 P0 / 零 P1）**（P2：手機 Tab2 `Universal OMV reduction (Cat A1–D)` 斷行、轉正時補齊 18 語 UI）。
  - 狀態：待推送至 `origin/main` 並投遞 `directory-queue`。
