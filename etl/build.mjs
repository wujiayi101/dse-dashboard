// ETL: download HKDSE results stats (2017-2025) from data.gov.hk (HKEAA),
// parse, and emit a single compact dse.json the frontend reads.
//
//   node etl/build.mjs
//
// No deps. Resolves real CSV URLs via the CKAN package_show API so we never
// hard-code file names (they drift year to year, e.g. table5b -> table5b_1).

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
const API = "https://data.gov.hk/en-data/api/3/action/package_show?id=";
const OUT = fileURLToPath(new URL("../public/dse.json", import.meta.url));

// ---- tiny CSV parser (handles quoted fields w/ commas) ---------------------
function parseCSV(text) {
  // strip BOM
  text = text.replace(/^﻿/, "");
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c === "\r") { /* skip */ }
    else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ""));
}

// numbers come as "25 732", "1,234", "73.4%", "" -> Number|null
const num = (s) => {
  if (s == null) return null;
  const t = String(s).replace(/[\s,%]/g, "").trim();
  if (t === "" || t === "-" || t === "N.A." || t === "NA") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

async function fetchText(url) {
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}
async function pkg(id) {
  const j = JSON.parse(await fetchText(API + id));
  if (!j.success) throw new Error("pkg fail " + id);
  return j.result.resources;
}
const findRes = (resources, ...needles) =>
  resources.find(r =>
    needles.every(n => new RegExp(n, "i").test(r.name)) && /csv/i.test(r.format));
const findAll = (resources, ...needles) =>
  resources.filter(r =>
    needles.every(n => new RegExp(n, "i").test(r.name)) && /csv/i.test(r.format));

// ---- table3d : university-admission benchmarks -----------------------------
// columns: No,Description,Type, dM,dF,dT, aM,aF,aT
function parseUni(rows, year) {
  const out = { year, candidates: null, coreMin: null, eligible: null, coreLabel: null };
  let pendingNum = {}; // desc -> {a..} captured from Number row, % from Percentage row
  const get = (r) => ({
    desc: (r[1] || "").trim(),
    type: (r[2] || "").trim().toLowerCase(),
    dT: num(r[5]), aM: num(r[6]), aF: num(r[7]), aT: num(r[8]),
  });
  for (const r of rows.slice(1)) {
    const { desc, type, dT, aM, aF, aT } = get(r);
    if (!desc) continue;
    if (/^no\.?\s*of\s*(candidates|people)/i.test(desc) && type === "number") {
      out.candidates = { all: aT, male: aM, female: aF, day: dT };
    }
    // bare "Core subjects at 3322/332A or better" (the minimum)
    if (/^core subjects at (3322|332a) or better$/i.test(desc)) {
      out.coreLabel = /332a/i.test(desc) ? "332A" : "3322";
      if (type === "percentage") out.coreMin = { all: aT, male: aM, female: aF, day: dT };
    }
    // practical degree eligibility: + two electives at level 2+
    if (/with two electives? at level 2\+/i.test(desc) && type === "percentage") {
      out.eligible = { all: aT, male: aM, female: aF, day: dT };
    }
  }
  return out;
}

// ---- table5 (b/d/f = All Candidates) : per-subject performance -------------
// header-driven: find column indices by header text (drifts across years).
function colIndex(header, re) { return header.findIndex(h => re.test(h)); }

function parseSubjects(rows, store, year, category) {
  const header = rows[0].map(h => h.trim());
  const ci = {
    subj:   colIndex(header, /^subject$/i),
    subj2:  colIndex(header, /^subject_?2$/i),
    gender: colIndex(header, /gender/i),
    type:   colIndex(header, /^type$/i),
    enter:  colIndex(header, /entered/i),
    sat:    colIndex(header, /sat/i),
    s5ss:   colIndex(header, /5\*\*/),               // 5**
    s5sp:   colIndex(header, /5\*\+/),               // 5*+
    l5:     colIndex(header, /(^|[^*])5\+/),         // 5+
    l4:     colIndex(header, /4\+/),
    l2:     colIndex(header, /(^|[^1])2\+/),         // 2+ (level2 or above)
  };
  if (ci.s5ss < 0 || ci.subj < 0) return; // not a leveled table (e.g. CSD attained-only)

  for (const r of rows.slice(1)) {
    let name = (r[ci.subj] || "").trim();
    if (!name || /^total$/i.test(name)) continue;
    if (/^all (category|subjects)/i.test(name)) continue; // summary rows, not a subject
    const sub2 = ci.subj2 >= 0 ? (r[ci.subj2] || "").trim() : "";
    if (sub2) name = `${name} (${sub2})`;
    name = name.replace(/\s+/g, " ").trim(); // collapse double-spaces -> merge variants
    const gender = (r[ci.gender] || "").trim().toLowerCase();
    const type = (r[ci.type] || "").trim().toLowerCase();

    const rec = (store[name] ||= { category, byYear: {} });
    const y = (rec.byYear[year] ||= {});
    const val = (i) => i >= 0 ? num(r[i]) : null;

    if (type === "number") {
      if (gender === "total") { y.entered = val(ci.enter); y.sat = val(ci.sat); }
      else if (gender === "male") y.maleEntered = val(ci.enter);
      else if (gender === "female") y.femaleEntered = val(ci.enter);
    } else if (type === "percentage") {
      if (gender === "total") {
        y.star5 = val(ci.s5ss);              // 5** %
        y.star5p = val(ci.s5sp);             // 5*+ %  (5** and 5*)
        y.l5 = val(ci.l5); y.l4 = val(ci.l4); y.l2 = val(ci.l2);
      } else if (gender === "male") y.maleStar5 = val(ci.s5ss);
      else if (gender === "female") y.femaleStar5 = val(ci.s5ss);
    }
  }
}

// ---- main ------------------------------------------------------------------
const uni = [];
const subjects = {};

for (const year of YEARS) {
  process.stdout.write(`year ${year}: `);
  // table3 -> university admission (table3d)
  try {
    const r3 = await pkg(`hkeaa-hkdesstat-result-table3-${year}`);
    const t3d = findRes(r3, "related to university admission", "English");
    if (t3d) {
      uni.push(parseUni(parseCSV(await fetchText(t3d.url)), year));
      process.stdout.write("uni✓ ");
    } else process.stdout.write("uni? ");
  } catch (e) { process.stdout.write(`uniERR(${e.message}) `); }

  // table5 -> per-subject (All Candidates, English, Cat A/B/C)
  try {
    const r5 = await pkg(`hkeaa-hkdesstat-result-table5-${year}`);
    const cats = [["A", "Category A"], ["B", "Category B"], ["C", "Category C"]];
    let n = 0;
    for (const [cat, label] of cats) {
      for (const res of findAll(r5, label, "All Candidates", "English")) {
        parseSubjects(parseCSV(await fetchText(res.url)), subjects, year, cat);
        n++;
      }
    }
    process.stdout.write(`subj✓(${n} files) `);
  } catch (e) { process.stdout.write(`subjERR(${e.message}) `); }
  process.stdout.write("\n");
}

uni.sort((a, b) => a.year - b.year);

// Guard: only write a COMPLETE dataset. data.gov.hk is unreliable from some
// hosts (e.g. GitHub runners) and may return partial/empty results; we must
// never overwrite the good committed dse.json with a partial one. Require
// most years + a healthy subject count, else exit non-zero so CI keeps the
// committed file.
const nSubj = Object.keys(subjects).length;
if (uni.length < YEARS.length - 1 || nSubj < 30) {
  console.error(`\nETL incomplete (uni ${uni.length}/${YEARS.length}, subjects ${nSubj}) — `
    + "source likely unreachable. Refusing to write; keeping existing dse.json.");
  process.exit(1);
}

const out = {
  meta: {
    source: "data.gov.hk / HKEAA — HKDSE Examination Statistics",
    years: YEARS,
    note: "核心科达标门槛 2024 年起由 3322(含通识 L2)改为 332A(公民科 达标)。2020 为疫情年。",
  },
  uni,
  subjects,
};
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out));
console.log(`\nwrote ${OUT}`);
console.log(`uni years: ${uni.length}, subjects: ${Object.keys(subjects).length}`);
