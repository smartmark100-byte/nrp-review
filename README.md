# NRP 新生兒急救複習（第 9 版）

繁體中文的新生兒急救（Neonatal Resuscitation Program, NRP）互動複習工具。

> **免責聲明：** 本工具僅供學習複習，不能取代正式 NRP 訓練或臨床判斷。臨床處置以所屬醫院的規範與流程為準。給藥前請再次核對體重、濃度與劑量。

## 指引版本

- 2025 American Heart Association and American Academy of Pediatrics Guidelines for CPR and ECC, Part 5: Neonatal Resuscitation
- NRP 第 9 版（Textbook of Neonatal Resuscitation, 9th Edition）
- 對照台灣新生兒科醫學會 NRP 第九版教材公告與 2026.01 版流程圖
- 另整理 2026 ILCOR CoSTR 新生兒部分

資料查核日期：2026-12-28。完整來源與資料限制請見工具內的「來源」分頁。

## 內容

- 一日學習：15 個依序排列的單元，含重點、小考、進度追蹤與錯題間隔複習
- 值班模式：輸入一次週數與體重，使用附計時的流程引導、問題查詢與預先算好的劑量
- 模擬演練：4 個 Megacode 式情境，可開啟限時決策
- 最新更新：第 8 版與第 9 版對照、AHA/AAP 2025 新增建議、ILCOR 2026、台灣採用情形
- 值班速查：急救流程、MR SOPA、目標 SpO₂、初始 FiO₂、藥物劑量、氣管內管尺寸與深度
- 計算器：依體重與週數計算劑量與裝備
- 測驗與閃卡：95 題題庫
- 情境練習

## 一日學習怎麼用

1. 開啟「一日學習」，按「開始」。
2. 讀完單元重點後做小考，答對 80% 即通過並前往下一單元。
3. 答錯的題目會進入錯題間隔複習，分別在 5、20、60、180 分鐘後到期。到期時按「開始複習」。
4. 最後一段整合第 9 版更新、計算器、模擬演練與 30 題總測驗。

## 使用方式

這是純靜態網站，不需要伺服器端程式。直接用瀏覽器開啟 `index.html`，或將整個資料夾放到任何靜態網站空間。

透過 HTTPS 開啟一次後，網站會快取檔案，之後可離線使用。直接從檔案開啟 `index.html` 也能離線使用。

學習進度、錯題、值班計時、計算器輸入與測驗紀錄只儲存在使用者自己瀏覽器的 `localStorage`。

## 開發

```sh
npm install
npm run typecheck
npm run build
```

原始碼在 `src/`，建置結果輸出到 `assets/`。
