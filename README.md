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

- 最新更新：第 8 版與第 9 版對照、AHA/AAP 2025 新增建議、ILCOR 2026、台灣採用情形
- 值班速查：急救流程、MR SOPA、目標 SpO₂、初始 FiO₂、藥物劑量、氣管內管尺寸與深度
- 計算器：依體重與週數計算劑量與裝備
- 測驗與閃卡
- 情境練習

## 使用方式

這是純靜態網站，不需要伺服器端程式。直接用瀏覽器開啟 `index.html`，或將整個資料夾放到任何靜態網站空間。

分頁、計算器輸入、測驗最佳紀錄與閃卡進度只儲存在使用者自己瀏覽器的 `localStorage`。

## 開發

```sh
npm install
npm run typecheck
npm run build
```

原始碼在 `src/`，建置結果輸出到 `assets/`。
