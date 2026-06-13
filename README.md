# HKDSE Results Dashboard

> **🔗 Live: https://dse-dashboard.pages.dev**

A parent-facing dashboard analysing Hong Kong Diploma of Secondary Education (HKDSE) results over the years (2017–2025), built on open data from [data.gov.hk](https://data.gov.hk/en-datasets/category/education) (HKEAA). EN / 中文 toggle.

Four analysis views:

- 🎓 **University Track** — share meeting the core-subject threshold and minimum degree-entry bar over time, with male vs female comparison
- ⭐ **Difficulty / Top Grades** — per-subject 5\*\* / 5\*+ top-grade rates and pass rates ranking
- 🔥 **Subject Popularity** — entries per elective over the years, biggest risers/fallers
- ⚥ **Gender Gap** — male vs female 5\*\* top-grade rate per subject

## Develop

```bash
npm install
npm run data    # fetch from data.gov.hk → public/dse.json
npm run dev     # local preview
npm run build   # output to dist/
```

## Data pipeline

`etl/build.mjs` resolves each year's real CSV URLs via the data.gov.hk CKAN `package_show` API (file names drift year to year), parses table3d (university admission) and table5 (per-subject performance), and compiles a single `public/dse.json`. The frontend reads it statically — no backend.

Caveats: percentages are on an "All Candidates" basis. The core threshold changed from **3322** (with Liberal Studies L2) to **332A** (Citizenship & Social Development "Attained") in 2024. Category B (Applied Learning) and Category C (other languages) use grades rather than levels 1–5\*\*, so they're excluded from the top-grade analysis.

## Update cadence

HKDSE results are released once a year (mid-July), so **the data only changes annually**. The ETL has a completeness guard: it refuses to write unless it pulls a full dataset, so a flaky/blocked fetch never overwrites the good committed `dse.json`. GitHub runners can't reliably reach data.gov.hk, so in practice **refresh by running `npm run data` locally and committing** after the July release; CI just redeploys the committed snapshot.

## Deploy (Cloudflare Pages)

Auto-deploys on push to `main`, monthly schedule, or manual dispatch. Repo needs Secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The Pages project `dse-dashboard` is created automatically on first run.

## Disclaimer

For reference only. Rates are affected by curriculum reform and entry numbers — do not infer an individual student's results from them.
