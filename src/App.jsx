import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine, Cell,
} from "recharts";
import { COMPULSORY } from "./labels.js";
import { makeT } from "./i18n.js";

const COL = { brand: "#2f6df0", pink: "#e85d9b", green: "#18a965", amber: "#e8a33d", red: "#e2574c", muted: "#9aa6bd" };
const pct = (v) => (v == null ? "—" : `${v}%`);

export default function App() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("uni");
  const [lang, setLang] = useState(() => localStorage.getItem("dse_lang") || "tc");
  const [err, setErr] = useState(null);
  const t = useMemo(() => makeT(lang), [lang]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}dse.json`)
      .then((r) => r.json()).then(setData).catch((e) => setErr(String(e)));
  }, []);
  useEffect(() => { localStorage.setItem("dse_lang", lang); }, [lang]);

  const toggleLang = () => setLang((l) => (l === "tc" ? "en" : "tc"));
  const TABS = [
    { id: "uni", name: t("tab_uni") }, { id: "diff", name: t("tab_diff") },
    { id: "pop", name: t("tab_pop") }, { id: "gender", name: t("tab_gender") },
  ];

  if (err) return <div className="wrap" style={{ paddingTop: 40 }}>{t("loadErr")}{err}</div>;
  if (!data) return <div className="wrap" style={{ paddingTop: 40 }}>{t("loading")}</div>;

  return (
    <>
      <header className="top">
        <div className="wrap">
          <button className="langtoggle" onClick={toggleLang}>{t("langBtn")}</button>
          <h1>{t("title")}</h1>
          <p>{t("intro", data.meta.years[0], data.meta.years.at(-1))}</p>
          <p className="src">{t("source", data.meta.source)}</p>
        </div>
      </header>

      <div className="wrap">
        <div className="tabs">
          {TABS.map((tb) => (
            <button key={tb.id} className={`tab ${tab === tb.id ? "active" : ""}`} onClick={() => setTab(tb.id)}>{tb.name}</button>
          ))}
        </div>

        {tab === "uni" && <UniTab data={data} t={t} />}
        {tab === "diff" && <DiffTab data={data} t={t} />}
        {tab === "pop" && <PopTab data={data} t={t} />}
        {tab === "gender" && <GenderTab data={data} t={t} />}

        <div className="foot">{t("foot")}</div>
      </div>
    </>
  );
}

/* ---------------- Tab 1: 升大學趨勢 ---------------- */
function UniTab({ data, t }) {
  const rows = data.uni.filter((u) => u.coreMin);
  const last = rows.at(-1), prev = rows.at(-2);
  const series = rows.map((u) => ({
    year: u.year, min: u.coreMin?.all, elig: u.eligible?.all,
    male: u.coreMin?.male, female: u.coreMin?.female,
  }));
  const delta = (a, b) => (a == null || b == null ? null : +(a - b).toFixed(1));
  const dMin = delta(last.coreMin?.all, prev?.coreMin?.all);
  const coreBadge = last.coreLabel === "332A" ? t("uni_csd") : t("uni_ls");

  return (
    <>
      <div className="note"><b>{t("uni_note", last.coreLabel, coreBadge)}</b></div>

      <div className="card">
        <h2>{t("uni_overview", last.year)}</h2>
        <p className="sub">{t("allCands")}</p>
        <div className="kpis">
          <Kpi v={pct(last.coreMin?.all)} l={t("kpi_min", last.coreLabel)} d={dMin} dl={t("yoy")} ppt={t("ppt")} />
          <Kpi v={pct(last.eligible?.all)} l={t("kpi_elig")} />
          <Kpi v={last.candidates?.all?.toLocaleString()} l={t("kpi_cands")} />
          <Kpi v={pct(+(last.coreMin?.female - last.coreMin?.male).toFixed(1))} l={t("kpi_fgap")} />
        </div>
      </div>

      <div className="card">
        <h2>{t("uni_trend")}</h2>
        <p className="sub">{t("uni_trend_sub")}</p>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={series} margin={{ top: 10, right: 20, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis domain={[25, 45]} tick={{ fontSize: 12 }} unit="%" />
            <Tooltip formatter={(v) => pct(v)} />
            <Legend />
            <ReferenceLine x={2024} stroke={COL.amber} strokeDasharray="4 4"
              label={{ value: t("uni_breakLabel"), position: "top", fontSize: 11, fill: COL.amber }} />
            <Line name={t("s_min")} dataKey="min" stroke={COL.brand} strokeWidth={3} dot={{ r: 3 }} />
            <Line name={t("s_elig")} dataKey="elig" stroke={COL.green} strokeWidth={3} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2>{t("uni_gender")}</h2>
        <p className="sub">{t("uni_gender_sub")}</p>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={series} margin={{ top: 10, right: 20, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis domain={[25, 50]} tick={{ fontSize: 12 }} unit="%" />
            <Tooltip formatter={(v) => pct(v)} />
            <Legend />
            <Line name={t("male")} dataKey="male" stroke={COL.brand} strokeWidth={3} dot={{ r: 3 }} />
            <Line name={t("female")} dataKey="female" stroke={COL.pink} strokeWidth={3} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

/* ---------------- Tab 2: 各科難度 / 摘星率 ---------------- */
function DiffTab({ data, t }) {
  const years = data.meta.years;
  const [year, setYear] = useState(years.at(-1));
  const [coreOn, setCoreOn] = useState(false);
  const [sort, setSort] = useState("star5p");

  const list = useMemo(() => {
    const out = [];
    for (const [name, rec] of Object.entries(data.subjects)) {
      const y = rec.byYear[year];
      if (!y || y.star5 == null) continue;
      if (!coreOn && COMPULSORY.has(name)) continue;
      out.push({ name, label: t.subj(name), core: COMPULSORY.has(name),
        entered: y.entered, star5: y.star5, star5p: y.star5p, l4: y.l4, l2: y.l2 });
    }
    return out.sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1));
  }, [data, year, coreOn, sort, t]);

  const top = list.slice(0, 14);

  return (
    <>
      <div className="note">{t("diff_note")}</div>

      <div className="card">
        <div className="controls">
          <label>{t("year")}</label>
          <select value={year} onChange={(e) => setYear(+e.target.value)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <span className={`chip ${coreOn ? "on" : ""}`} onClick={() => setCoreOn(!coreOn)}>
            {coreOn ? "✓ " : ""}{t("incCore")}
          </span>
          <span style={{ flex: 1 }} />
          <label>{t("sortBy")}</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="star5p">{t("o_star5p")}</option>
            <option value="star5">{t("o_star5")}</option>
            <option value="l2">{t("o_l2")}</option>
            <option value="entered">{t("o_entered")}</option>
          </select>
        </div>

        <h2>{t("diff_rank", year)}</h2>
        <p className="sub">{t("diff_rank_sub")}</p>
        <ResponsiveContainer width="100%" height={Math.max(280, top.length * 30)}>
          <BarChart data={top} layout="vertical" margin={{ top: 0, right: 28, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" horizontal={false} />
            <XAxis type="number" unit="%" tick={{ fontSize: 12 }} />
            <YAxis type="category" dataKey="label" width={t.lang === "en" ? 180 : 150} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => pct(v)} />
            <Bar dataKey="star5p" radius={[0, 5, 5, 0]}>
              {top.map((d, i) => <Cell key={i} fill={d.core ? COL.amber : COL.brand} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2>{t("diff_table")}</h2>
        <p className="sub">
          {t("diff_table_sub").split("{easy}")[0]}
          <span className="tag easy">{t("t_easy")}</span>
          {t("diff_table_sub").split("{easy}")[1]?.split("{hard}")[0]}
          <span className="tag hard">{t("t_hard")}</span>
          {t("diff_table_sub").split("{hard}")[1]}
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th className="no">{t("th_subj")}</th>
                <Th k="entered" sort={sort} set={setSort}>{t("th_entered")}</Th>
                <Th k="star5" sort={sort} set={setSort}>5**</Th>
                <Th k="star5p" sort={sort} set={setSort}>5*+</Th>
                <Th k="l4" sort={sort} set={setSort}>{t("th_l4")}</Th>
                <Th k="l2" sort={sort} set={setSort}>{t("th_l2")}</Th>
                <th className="no">{t("th_assess")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((d) => {
                const easy = d.star5p >= 9 && d.l2 >= 88;
                const hard = d.l2 != null && d.l2 < 82;
                return (
                  <tr key={d.name}>
                    <td>{d.label} {d.core && <span className="tag core">{t("t_core")}</span>}</td>
                    <td>{d.entered?.toLocaleString() ?? "—"}</td>
                    <td>{pct(d.star5)}</td>
                    <td><b>{pct(d.star5p)}</b></td>
                    <td>{pct(d.l4)}</td>
                    <td>{pct(d.l2)}</td>
                    <td>{easy ? <span className="tag easy">{t("t_easy")}</span> : hard ? <span className="tag hard">{t("t_hard")}</span> : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------------- Tab 3: 選科熱度 ---------------- */
function PopTab({ data, t }) {
  const years = data.meta.years;
  const electives = Object.entries(data.subjects)
    .filter(([n, r]) => !COMPULSORY.has(n) && r.byYear[years.at(-1)]?.entered != null)
    .sort((a, b) => (b[1].byYear[years.at(-1)].entered) - (a[1].byYear[years.at(-1)].entered))
    .map(([n]) => n);

  const [sel, setSel] = useState(electives.slice(0, 5));
  const toggle = (n) => setSel((s) => s.includes(n) ? s.filter((x) => x !== n) : [...s, n].slice(-8));

  const series = years.map((y) => {
    const row = { year: y };
    for (const n of sel) row[n] = data.subjects[n]?.byYear[y]?.entered ?? null;
    return row;
  });
  const palette = [COL.brand, COL.pink, COL.green, COL.amber, COL.red, "#7a5af5", "#0fb5c9", "#9aa6bd"];

  const trend = electives.map((n) => {
    const ys = years.filter((y) => data.subjects[n].byYear[y]?.entered != null);
    if (ys.length < 2) return null;
    const a = data.subjects[n].byYear[ys[0]].entered, b = data.subjects[n].byYear[ys.at(-1)].entered;
    return { name: n, label: t.subj(n), a, b, chg: +(((b - a) / a) * 100).toFixed(0) };
  }).filter(Boolean).sort((x, y) => y.chg - x.chg);
  const risers = trend.slice(0, 5), fallers = trend.slice(-5).reverse();

  return (
    <>
      <div className="note">{t("pop_note")}</div>

      <div className="card">
        <h2>{t("pop_trend")}</h2>
        <p className="sub">{t("pop_trend_sub")}</p>
        <div className="chips" style={{ marginBottom: 16 }}>
          {electives.map((n) => (
            <span key={n} className={`chip ${sel.includes(n) ? "on" : ""}`} onClick={() => toggle(n)}>{t.subj(n)}</span>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={series} margin={{ top: 10, right: 20, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v, n) => [v?.toLocaleString(), t.subj(n)]} />
            <Legend formatter={(n) => t.subj(n)} />
            {sel.map((n, i) => (
              <Line key={n} dataKey={n} stroke={palette[i % palette.length]} strokeWidth={2.5} dot={{ r: 2 }} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2>{t("pop_rank")}</h2>
        <p className="sub">{t("pop_rank_sub")}</p>
        <div className="kpis">
          <div>
            <h3 style={{ color: COL.green, margin: "0 0 8px", fontSize: 15 }}>{t("risers")}</h3>
            {risers.map((tr) => <RankRow key={tr.name} t={tr} cls="up" />)}
          </div>
          <div>
            <h3 style={{ color: COL.red, margin: "0 0 8px", fontSize: 15 }}>{t("fallers")}</h3>
            {fallers.map((tr) => <RankRow key={tr.name} t={tr} cls="down" />)}
          </div>
        </div>
      </div>
    </>
  );
}

function RankRow({ t, cls }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--line)", fontSize: 14 }}>
      <span>{t.label}</span>
      <span><span style={{ color: "var(--muted)", fontSize: 12 }}>{t.a?.toLocaleString()}→{t.b?.toLocaleString()}</span> <b className={cls}>{t.chg > 0 ? "+" : ""}{t.chg}%</b></span>
    </div>
  );
}

/* ---------------- Tab 4: 男女表現差異 ---------------- */
function GenderTab({ data, t }) {
  const years = data.meta.years;
  const [year, setYear] = useState(years.at(-1));

  const list = useMemo(() => {
    const out = [];
    for (const [name, rec] of Object.entries(data.subjects)) {
      const y = rec.byYear[year];
      if (!y || y.maleStar5 == null || y.femaleStar5 == null) continue;
      if (COMPULSORY.has(name)) continue;
      out.push({ name, label: t.subj(name), male: y.maleStar5, female: y.femaleStar5, diff: +(y.maleStar5 - y.femaleStar5).toFixed(1) });
    }
    return out.sort((a, b) => b.diff - a.diff);
  }, [data, year, t]);

  const boys = list.slice(0, 8);
  const girls = list.slice(-8).reverse();

  const Chart = ({ rows, title, hint }) => (
    <div className="card">
      <h2>{title}</h2>
      <p className="sub">{hint} · {t("gen_chart_sub", year)}</p>
      <ResponsiveContainer width="100%" height={Math.max(240, rows.length * 34)}>
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 20, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" horizontal={false} />
          <XAxis type="number" unit="%" tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="label" width={t.lang === "en" ? 180 : 150} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v) => pct(v)} />
          <Legend />
          <Bar name={t("male")} dataKey="male" fill={COL.brand} radius={[0, 4, 4, 0]} />
          <Bar name={t("female")} dataKey="female" fill={COL.pink} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <>
      <div className="note">{t("gen_note")}</div>
      <div className="card" style={{ paddingBottom: 8 }}>
        <div className="controls">
          <label>{t("year")}</label>
          <select value={year} onChange={(e) => setYear(+e.target.value)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
      <Chart rows={boys} title={t("gen_boys")} hint={t("gen_boys_sub")} />
      <Chart rows={girls} title={t("gen_girls")} hint={t("gen_girls_sub")} />
    </>
  );
}

/* ---------------- shared ---------------- */
function Kpi({ v, l, d, dl, ppt }) {
  return (
    <div className="kpi">
      <div className="v">{v ?? "—"}</div>
      <div className="l">{l}</div>
      {d != null && <div className={`d ${d >= 0 ? "up" : "down"}`}>{d >= 0 ? "▲" : "▼"} {Math.abs(d)} {ppt} {dl}</div>}
    </div>
  );
}
function Th({ k, sort, set, children }) {
  return <th onClick={() => set(k)} style={sort === k ? { color: "var(--brand)" } : undefined}>{children}{sort === k ? " ▾" : ""}</th>;
}
