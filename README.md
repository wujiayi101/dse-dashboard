# 歷年 DSE 成績分析儀表板 · HKDSE Results Dashboard

家長參考用的香港中學文憑試 (HKDSE) 歷年成績多方位分析。數據源自 [data.gov.hk](https://data.gov.hk/tc-datasets/category/education)（考評局 HKEAA 公開數據，2017–2025）。

四個分析角度 / Four analysis views:

1. **🎓 升大學趨勢** — 核心科達標率（3322 / 332A）與符合大學最低收生比率的歷年走勢，含男女對比。
2. **⭐ 各科難度 / 摘星率** — 各科 5\*\*、5\*+ 摘星率與 2 級+ 達標率排行，標示「好出成績」與「高風險」科目。
3. **🔥 選科熱度** — 各選修科歷年報考人數趨勢，升幅 / 跌幅榜。
4. **⚥ 男女表現差異** — 各科 5\*\* 摘星率的男女差距。

支援中英文切換（右上角按鈕）。

## 開發 / Develop

```bash
npm install
npm run data     # 從 data.gov.hk 抓取並生成 public/dse.json
npm run dev      # 本地開發
npm run build    # 生成 dist/（靜態檔，可直接部署）
```

## 數據 / Data pipeline

`etl/build.mjs` 透過 data.gov.hk 的 CKAN `package_show` API 解析資源真實下載網址（檔名逐年有變，故不寫死），下載各年 table3d（升大學統計）與 table5（各科表現）CSV，整理成單一 `public/dse.json`。前端純靜態讀取，無後端。

口徑說明：百分比皆為「全體考生 (All Candidates)」。核心科門檻 2024 年起由 **3322**（含通識 2 級）改為 **332A**（公民科達標）。Category B（應用學習）與 Category C（其他語言）採等級制（非 1–5\*\*），故不納入摘星分析。

## 更新頻率 / Update cadence

DSE 成績每年放榜一次（約 7 月中），data.gov.hk 隨後更新該年數據——**實際每年才有新數據**。

`.github/workflows/deploy.yml` 設定為**每月 20 日**自動重跑 ETL 並部署到 Cloudflare Pages，足以在放榜後數週內自動收錄新一年數據。若想更快，7 月可臨時改為每週。

## 部署 / Deploy (Cloudflare Pages)

GitHub Actions 已配置自動部署。在 repo 設定以下 Secrets：

- `CLOUDFLARE_API_TOKEN` — Cloudflare 權杖（權限：Account → Cloudflare Pages → Edit）
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare 帳戶 ID

首次需在 Cloudflare 建立名為 `dse-dashboard` 的 Pages 專案（或改 workflow 內 `--project-name`）。之後每次 push 到 `main`、每月排程、或手動觸發都會重新建置部署。

亦可手動部署：

```bash
npm run build
npx wrangler pages deploy dist --project-name=dse-dashboard
```

## 免責 / Disclaimer

數據僅供參考。比率受課程改革、報考人數變化等因素影響，請勿單純以此推斷個別學生成績。
