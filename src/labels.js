// English (from data) -> Traditional Chinese display labels.
// Fallback: show English if not mapped.
export const SUBJECT_TC = {
  "Biology": "生物",
  "Chemistry": "化學",
  "Physics": "物理",
  "Economics": "經濟",
  "Geography": "地理",
  "History": "歷史",
  "Chinese History": "中國歷史",
  "Chinese Language": "中國語文",
  "Chinese Literature": "中國文學",
  "English Language": "英國語文",
  "Literature in English": "英語文學",
  "Liberal Studies": "通識教育",
  "Ethics and Religious Studies": "倫理與宗教",
  "Music": "音樂",
  "Physical Education": "體育",
  "Visual Arts": "視覺藝術",
  "Tourism and Hospitality Studies": "旅遊與款待",
  "Information and Communication Technology": "資訊及通訊科技",
  "Design and Applied Technology": "設計與應用科技",
  "Health Management and Social Care": "健康管理與社會關懷",
  "Mathematics (Compulsory Part)": "數學（必修部分）",
  "Mathematics (Extended Part (Calculus and Statistics))": "數學 M1（微積分與統計）",
  "Mathematics (Extended Part (Algebra and Calculus))": "數學 M2（代數與微積分）",
  "Business, Accounting and Financial Studies (Accounting)": "企業會計與財務概論（會計）",
  "Business, Accounting and Financial Studies (Business Management)": "企業會計與財務概論（商業管理）",
  "Technology and Living (Food Science and Technology)": "科技與生活（食品科學與科技）",
  "Technology and Living (Fashion, Clothing and Textiles)": "科技與生活（服裝、成衣與紡織）",
  "Science (Integrated Science)": "科學（綜合科學）",
  "Science (Combined Science)": "科學（組合科學）",
  "Science (Combined Science (Biology, Chemistry))": "組合科學（生物、化學）",
  "Science (Combined Science (Biology, Physics))": "組合科學（生物、物理）",
  "Science (Combined Science (Chemistry, Physics))": "組合科學（化學、物理）",
  "Science (Combined Science (Biology))": "組合科學（生物）",
  "Science (Combined Science (Chemistry))": "組合科學（化學）",
  "Science (Combined Science (Physics))": "組合科學（物理）",
};

// Compulsory core subjects (4C) — everyone takes them, not an "elective choice".
export const COMPULSORY = new Set([
  "Chinese Language",
  "English Language",
  "Mathematics (Compulsory Part)",
  "Liberal Studies", // core 2017-2023; replaced by 公民科 (CSD, attained-only) from 2024
]);

export const tc = (name) => SUBJECT_TC[name] || name;
