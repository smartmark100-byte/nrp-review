export const SPO2 = [
  ["2 分鐘", "65–70%"],
  ["3 分鐘", "70–75%"],
  ["4 分鐘", "75–80%"],
  ["5 分鐘", "80–85%"],
  ["10 分鐘", "85–95%"],
];

export const ETT = [
  { w: "<800 g", ga: "22–25 週", size: "2.5 mm（可選 2.0）", suction: "5F" },
  { w: "800–1,200 g", ga: "26–28 週", size: "2.5 mm", suction: "5 或 6F" },
  { w: "1,201–2,200 g", ga: "29–34 週", size: "3.0 mm", suction: "6 或 8F" },
  { w: ">2,200 g", ga: ">34 週", size: "3.5 mm", suction: "8F" },
];

export const DEPTH = [
  { ga: "<23", lo: 0, hi: 22, w: "<500", wlo: 0, whi: 499, cm: "5.0–5.5" },
  { ga: "23–24", lo: 23, hi: 24, w: "500–600", wlo: 500, whi: 600, cm: "5.5" },
  { ga: "25–26", lo: 25, hi: 26, w: "700–800", wlo: 700, whi: 800, cm: "6.0" },
  { ga: "27–29", lo: 27, hi: 29, w: "900–1,000", wlo: 900, whi: 1000, cm: "6.5" },
  { ga: "30–32", lo: 30, hi: 32, w: "1,100–1,400", wlo: 1100, whi: 1400, cm: "7.0" },
  { ga: "33–34", lo: 33, hi: 34, w: "1,500–1,800", wlo: 1500, whi: 1800, cm: "7.5" },
  { ga: "35–37", lo: 35, hi: 37, w: "1,900–2,400", wlo: 1900, whi: 2400, cm: "8.0" },
  { ga: "38–40", lo: 38, hi: 40, w: "2,500–3,100", wlo: 2500, whi: 3100, cm: "8.5" },
  { ga: "41–43", lo: 41, hi: 43, w: "3,200–4,200", wlo: 3200, whi: 4200, cm: "9.0" },
];

export const MRSOPA = [
  ["M", "Mask adjustment", "重新貼合面罩、提起下顎，可改雙手固定"],
  ["R", "Reposition", "頭頸擺在中立或輕微後仰"],
  ["S", "Suction", "抽吸口鼻分泌物"],
  ["O", "Open mouth", "以手指輕輕打開嘴巴"],
  ["P", "Pressure increase", "每次增加 5–10 cm H₂O"],
  ["A", "Alternative airway", "放置喉罩或氣管內管"],
];

export function fmt(n: number, d = 2) {
  return Number(n.toFixed(d)).toString();
}

export function ettByWeight(g: number) {
  if (g < 800) return ETT[0];
  if (g <= 1200) return ETT[1];
  if (g <= 2200) return ETT[2];
  return ETT[3];
}
export function ettByGa(w: number) {
  if (w <= 25) return ETT[0];
  if (w <= 28) return ETT[1];
  if (w <= 34) return ETT[2];
  return ETT[3];
}
export function depthByWeight(grams: number) {
  const g = Math.floor(grams);
  const hit = DEPTH.find((d) => g >= d.wlo && g <= d.whi);
  if (hit) return `${hit.cm} cm`;
  if (g > 4200) return "超出表格（>4,200 g）";
  const idx = DEPTH.findIndex((d) => g < d.wlo);
  const lo = DEPTH[idx - 1].cm.split("–").pop();
  const hi = DEPTH[idx].cm.split("–")[0];
  return lo === hi ? `${lo} cm` : `${lo}–${hi} cm（介於兩區間）`;
}

export const PRESETS = [
  { label: "24 週 600 g", g: "600", w: "24" },
  { label: "28 週 1,000 g", g: "1000", w: "28" },
  { label: "32 週 1,600 g", g: "1600", w: "32" },
  { label: "35 週 2,300 g", g: "2300", w: "35" },
  { label: "39 週 3,000 g", g: "3000", w: "39" },
];


// Integer grams keep all displayed decimal places without rounding dose limits.
export function doses(g: number) {
  return {
    epiIv: g / 5000, epiIvMg: g / 50000,
    epiIvMin: g / 10000, epiIvMax: (3 * g) / 10000,
    epiEt: g / 1000, epiEtMg: g / 10000, epiEtMin: g / 2000,
    vol: g / 100, volMax: g / 50,
    capacity: g > 5000 ? "本次 IV/IO 起始量超過 1 mL，ETT 超過 5 mL，請依院內流程覆核量具與準備方式。"
      : 3 * g > 10000 ? "IV/IO 上限超過 1 mL，請依院內流程覆核量具與準備方式。" : "",
  };
}

export function patient(gStr: string, wStr: string) {
  const g = Number(gStr);
  const w = Math.floor(Number(wStr));
  if (gStr.trim() === "" || wStr.trim() === "" || !Number.isInteger(g) || !(g >= 300 && g <= 6000) || !(w >= 22 && w <= 43)) return null;
  const kg = g / 1000;
  const ett = ettByWeight(g);
  return {
    g,
    w,
    kg,
    ...doses(g),
    fio2: w >= 35 ? "21%" : w >= 32 ? "21–30%" : "≥30%",
    pip: w >= 32 ? "25（25–30）" : "20–25",
    ett: ett.size,
    ettGa: ettByGa(w).size,
    depth: DEPTH.find((d) => w >= d.lo && w <= d.hi)!.cm,
    depthW: depthByWeight(g),
    suction: ett.suction,
    blade: w >= 37 ? "No. 1" : g < 1000 || w < 28 ? "No. 0（可選 No. 00）" : "No. 0",
    lma: w >= 34 ? (g >= 2000 ? "可考慮新生兒尺寸" : "≥34 週但 <2 kg，依裝置規格") : "<34 週，證據有限",
    warm: w < 32 ? "塑膠袋／包巾（身體不擦乾）、帽子、保溫墊" : "擦乾、保溫台、帽子",
  };
}
export type Patient = NonNullable<ReturnType<typeof patient>>;

export function spo2At(sec: number) {
  const m = sec / 60;
  if (m < 2) return "2 分鐘起才有目標值";
  if (m >= 10) return "85–95%";
  if (m >= 5) return "80–85%（5 分鐘目標）";
  const i = Math.floor(m) - 2;
  return `${SPO2[i][1]}（${SPO2[i][0]}）`;
}

export function clock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export const SRC = {
  aha: ["AHA/AAP 2025 Part 5", "https://www.ahajournals.org/doi/full/10.1161/CIR.0000000000001367"],
  alg: ["2025 新生兒急救流程圖", "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/1-2-Algorithm-Neonatal-Resuscitation-250129.pdf"],
  aap: ["AAP NRP 9th Edition 變更表", "https://downloads.aap.org/DOICH/NRP%209th%20Edition%20Science%20Changes%20Table.pdf"],
  tw: ["台灣新生兒科醫學會 2026.01 流程圖", "https://www.tsn-neonatology.com/retrieve/filedownload/20260724161336.pdf"],
  mega: ["台灣 NRP Megacode 評估表", "https://www.tsn-neonatology.com/retrieve/filedownload/20260610160149.pdf"],
  psbc: ["Perinatal Services BC NRP 9th 資源", "https://cms.psbchealthhub.ca/sites/default/files/2023-11/NRP_Practice_Resource1.pdf"],
  cps: ["CPS NRP FAQ", "https://cps.ca/en/nrp-prn/faqs"],
  ilcor: ["2026 ILCOR CoSTR", "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001473"],
  cdh: ["Canadian CDH Collaborative 2023", "https://fn.bmj.com/content/109/3/239"],
  equip: ["CPS NRP 9th 裝備清單", "https://cps.ca/uploads/nrp/NRP_9Ed_Supplies_Equipment_Checklist_2026_07_EN.pdf"],
} as const;
export type SrcKey = keyof typeof SRC;
