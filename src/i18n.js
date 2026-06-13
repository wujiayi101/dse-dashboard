import { SUBJECT_TC } from "./labels.js";

// UI strings. {0},{1}... are positional params.
const STR = {
  tc: {
    title: "歷年 DSE 成績分析 · 家長參考",
    intro: "香港中學文憑試 (HKDSE) {0}–{1} 年歷屆數據，多方位拆解升學門檻、科目難度、選科趨勢與男女差異，助家長為子女規劃。",
    source: "數據來源：{0}（公開數據，僅供參考）",
    foot: "數據經整理自 data.gov.hk 開放數據，百分比為「全體考生」口徑。比率受課程改革、報考人數等因素影響，請勿單純以此推斷子女成績。",
    loading: "載入中…",
    loadErr: "載入數據失敗：",
    tab_uni: "🎓 升大學趨勢", tab_diff: "⭐ 各科難度 / 摘星率", tab_pop: "🔥 選科熱度", tab_gender: "⚥ 男女表現差異",

    uni_note: "怎麼看升大學機會？ 香港八大資助學位的最低門檻是核心科達 {0}（中、英文 3 級，數學 2 級，{1}）。要實際入大學，多數課程還要 兩科選修達 2 級或以上——即下圖綠線。",
    uni_csd: "公民科達標", uni_ls: "通識 2 級",
    uni_overview: "{0} 年概況", allCands: "全體考生",
    kpi_min: "核心科達 {0} 門檻", kpi_elig: "符合大學最低收生（含兩選修）",
    kpi_cands: "全體考生人數", kpi_fgap: "女生達標率高於男生", yoy: "按年", ppt: "百分點",
    uni_trend: "歷年達標率趨勢", uni_trend_sub: "藍線＝核心科達門檻；綠線＝符合大學最低收生（含兩科選修 2 級+）",
    uni_breakLabel: "通識→公民科",
    s_min: "核心科達門檻", s_elig: "符合大學收生",
    uni_gender: "男女達標率對比", uni_gender_sub: "核心科達門檻比率（全體考生），歷年女生持續領先",
    male: "男生", female: "女生",

    diff_note: "摘星率＝考獲 5* 及 5** 的比率（5*+），反映「拔尖」難度；達標率 (2 級+) 反映「合格 / 不肥佬」的容易程度。摘星率高、達標率也高＝相對好出成績的科目。",
    year: "年份", incCore: "包含必修核心科", sortBy: "排序",
    o_star5p: "摘星率 5*+", o_star5: "5** 比率", o_l2: "達標率 2級+", o_entered: "報考人數",
    diff_rank: "{0} 年各科摘星率（5*+）排行", diff_rank_sub: "前 14 名 · 數值為考獲 5* 或 5** 的考生百分比",
    diff_table: "完整科目表",
    diff_table_sub: "點擊欄目標題排序。標籤：{easy}＝摘星與達標皆高；{hard}＝達標率偏低",
    th_subj: "科目", th_entered: "報考人數", th_l4: "4級+", th_l2: "2級+ 達標", th_assess: "評估",
    t_easy: "好出成績", t_hard: "高風險", t_core: "必修",

    pop_note: "選科熱度＝該科報考人數的歷年變化，反映科目冷熱與選科風向。整體考生人數同期下跌，故多數科目報考數自然回落——看相對升跌更有意義。",
    pop_trend: "報考人數趨勢", pop_trend_sub: "點選科目（最多 8 個）比較歷年報考人數",
    pop_rank: "升幅 / 跌幅榜（選修科）", pop_rank_sub: "報考人數由首年至最近一年的百分比變化",
    risers: "📈 報考升幅最大", fallers: "📉 報考跌幅最大",

    gen_note: "男女表現差異：整體女生達標率較高（見「升大學趨勢」），但頂尖 (5**) 層面各科有別——理科、數理延伸科男生摘星較多，語文與文科女生較強。",
    gen_boys: "男生摘星較強的科目", gen_boys_sub: "男生 5** 比率減女生，差距最大",
    gen_girls: "女生摘星較強的科目", gen_girls_sub: "女生 5** 比率減男生，差距最大",
    gen_chart_sub: "{0} 年 5** 比率（男 vs 女）",
    langBtn: "EN",
  },
  en: {
    title: "HKDSE Results Over the Years · A Parent's Guide",
    intro: "Multi-angle analysis of Hong Kong DSE data {0}–{1}: university thresholds, subject difficulty, subject-choice trends and gender gaps — to help parents plan.",
    source: "Source: {0} (open data, for reference only)",
    foot: "Compiled from data.gov.hk open data; percentages are on an 'all candidates' basis. Rates are affected by curriculum reform and entry numbers — do not infer your child's results from them directly.",
    loading: "Loading…",
    loadErr: "Failed to load data: ",
    tab_uni: "🎓 University Track", tab_diff: "⭐ Difficulty / Top Grades", tab_pop: "🔥 Subject Popularity", tab_gender: "⚥ Gender Gap",

    uni_note: "Reading university chances: the minimum bar for the 8 subsidised degree programmes is core subjects at {0} (Chinese & English L3, Maths L2, {1}). To actually enter, most programmes also need two electives at level 2+ — the green line below.",
    uni_csd: "Citizenship 'Attained'", uni_ls: "Liberal Studies L2",
    uni_overview: "{0} Snapshot", allCands: "All candidates",
    kpi_min: "Core subjects at {0}", kpi_elig: "Meets min. degree entry (incl. 2 electives)",
    kpi_cands: "Total candidates", kpi_fgap: "Female lead over male (pass bar)", yoy: "YoY", ppt: "ppt",
    uni_trend: "Threshold Attainment Over Time", uni_trend_sub: "Blue = met core threshold; Green = meets min. degree entry (incl. two electives at L2+)",
    uni_breakLabel: "LS → Citizenship",
    s_min: "Met core threshold", s_elig: "Meets degree entry",
    uni_gender: "Male vs Female Attainment", uni_gender_sub: "Core-threshold rate (all candidates); females lead every year",
    male: "Male", female: "Female",

    diff_note: "Top-grade rate = share scoring 5* and 5** (5*+), the 'high-flyer' difficulty; Pass rate (L2+) reflects how easy it is to pass. High on both = relatively rewarding subjects.",
    year: "Year", incCore: "Include compulsory core", sortBy: "Sort by",
    o_star5p: "Top grades 5*+", o_star5: "5** rate", o_l2: "Pass rate L2+", o_entered: "Entries",
    diff_rank: "{0} Top-grade Rate (5*+) Ranking", diff_rank_sub: "Top 14 · % of candidates scoring 5* or 5**",
    diff_table: "Full Subject Table",
    diff_table_sub: "Click a column header to sort. Tags: {easy} = high on both; {hard} = low pass rate",
    th_subj: "Subject", th_entered: "Entries", th_l4: "L4+", th_l2: "L2+ pass", th_assess: "Verdict",
    t_easy: "Rewarding", t_hard: "High risk", t_core: "Core",

    pop_note: "Subject popularity = change in entries over the years, showing which subjects are heating up or cooling. Total candidates fell over this period, so most subjects' entries drop naturally — relative change matters more.",
    pop_trend: "Entries Over Time", pop_trend_sub: "Pick subjects (max 8) to compare entries across years",
    pop_rank: "Biggest Risers / Fallers (electives)", pop_rank_sub: "% change in entries from first to latest available year",
    risers: "📈 Biggest risers", fallers: "📉 Biggest fallers",

    gen_note: "Gender gap: females have a higher pass rate overall (see University Track), but at the very top (5**) it varies by subject — boys take more top grades in sciences and extended maths, girls lead in languages and humanities.",
    gen_boys: "Subjects Where Boys Take More Top Grades", gen_boys_sub: "Male 5** rate minus female, largest gaps",
    gen_girls: "Subjects Where Girls Take More Top Grades", gen_girls_sub: "Female 5** rate minus male, largest gaps",
    gen_chart_sub: "{0} · 5** rate (M vs F)",
    langBtn: "中文",
  },
};

export function makeT(lang) {
  const dict = STR[lang] || STR.tc;
  const t = (key, ...args) => {
    let s = dict[key] ?? key;
    args.forEach((a, i) => { s = s.replaceAll(`{${i}}`, a); });
    return s;
  };
  // subject label by language: TC from map, EN = raw English key
  t.subj = (name) => (lang === "en" ? name : (SUBJECT_TC[name] || name));
  t.lang = lang;
  return t;
}
