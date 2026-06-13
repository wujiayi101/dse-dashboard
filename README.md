# 歷年 DSE 成績分析儀表板 · HKDSE Results Dashboard

> **🔗 線上版：https://dse-dashboard.pages.dev**

家長參考用的香港中學文憑試 (HKDSE) 歷年成績分析（2017–2025），數據源自 [data.gov.hk](https://data.gov.hk/tc-datasets/category/education)（考評局 HKEAA 公開數據）。支援中英文切換。

四個分析角度：

- 🎓 **升大學趨勢** — 核心科達標率與大學最低收生比率走勢，含男女對比
- ⭐ **各科難度 / 摘星率** — 各科 5\*\* / 5\*+ 摘星率與達標率排行
- 🔥 **選科熱度** — 各選修科報考人數趨勢與升跌榜
- ⚥ **男女表現差異** — 各科 5\*\* 摘星率男女差距

## 開發

```bash
npm install
npm run data    # 抓 data.gov.hk → public/dse.json
npm run dev     # 本地預覽
npm run build   # 生成 dist/
```

## 數據與更新

`etl/build.mjs` 經 data.gov.hk CKAN API 解析各年 CSV 真實網址（檔名逐年有變），整理成單一 `public/dse.json`，前端純靜態讀取。

DSE 每年放榜一次（約 7 月中），故**每年才有新數據**。GitHub Actions 每月自動重跑 ETL 並部署到 Cloudflare Pages。

口徑：百分比為「全體考生」；核心門檻 2024 起由 3322（通識 L2）改為 332A（公民科達標）；Category B/C 採等級制，不納入摘星分析。

## 部署

push 到 `main`、每月排程或手動觸發即自動部署。需在 repo 設 Secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。

---

數據僅供參考，受課程改革、報考人數等影響，請勿單純以此推斷個別學生成績。
