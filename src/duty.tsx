import { clock, MRSOPA, patient, PRESETS, spo2At, type Patient, type SrcKey } from "./clinical";
import { Bullets, Cites, useNow } from "./common";
import { Flowchart } from "./flowchart";
import { Button, Callout, Card, CardBody, CardHeader, H2, H3, Pill, Row, Stack, Table, Text, TextInput, useState, useStoredState } from "./ui";

type Stage = "birth" | "init" | "vent" | "fix" | "eff" | "airway" | "cpr" | "support" | "post";
type Ev = { t: number; label: string };
type Dose = { t: number; route: "IV/IO" | "ETT"; grams: number; ml: number; concentration: 0.1 };
type Session = { grams?: number; weeks?: number; doses?: Dose[]; start: number; stage: Stage; since: number; log: Ev[]; paused?: number };

const STAGES: Stage[] = ["birth", "init", "vent", "fix", "eff", "airway", "cpr", "support", "post"];
const isSession = (v: unknown) => {
  if (v === null) return true;
  const s = v as Session;
  return !!s && (s.doses === undefined || (Array.isArray(s.doses) && s.doses.every((d) =>
    d && ["IV/IO", "ETT"].includes(d.route) && d.concentration === 0.1 && [d.t, d.grams, d.ml].every(Number.isFinite)))) &&
    typeof s.start === "number" && typeof s.since === "number" && STAGES.includes(s.stage) &&
    Array.isArray(s.log) && s.log.every((e) => e && typeof e.t === "number" && typeof e.label === "string") &&
    (s.paused === undefined || typeof s.paused === "number");
};

type Choice = [string, Stage, boolean?];
type Guide = { title: string; timer?: [number, number, string]; items: string[]; ask: string; next: Choice[] };

function guide(st: Stage, p: Patient): Guide {
  const vent = `FiO₂ ${p.fio2}，PIP ${p.pip}，PEEP 5 cm H₂O，30–60 次/分`;
  const ett = `ETT ${p.ett}，上牙齦 ${p.depth} cm，喉鏡葉片 ${p.blade}`;
  switch (st) {
    case "birth":
      return { title: "出生與臍帶處置", timer: [60, 60, "延遲夾臍 60 秒"],
        items: ["不需立即急救者延遲夾臍至少 60 秒", p.w < 28 ? "<28 週不可做 cord milking" : p.w >= 35 ? "刺激後仍無活力可考慮 intact cord milking" : "28–34 週無活力者不建議常規 cord milking"],
        ask: "足月、張力好、有呼吸或哭泣？", next: [["三項皆是", "post"], ["任一為否", "init"]] };
    case "init":
      return { title: "初始步驟", items: [p.warm, "擺位，必要時刺激並清理氣道", "評估呼吸與心跳"],
        ask: "呼吸與心跳？", next: [["Apnea、gasping 或 HR <100", "vent"], ["呼吸費力或持續發紺", "support"], ["呼吸良好且 HR ≥100", "post"]] };
    case "vent":
      return { title: "開始正壓換氣", timer: [15, 30, "15–30 秒內評估 HR 與胸部起伏"],
        items: [vent, "右手 SpO₂，考慮 ECG", p.w >= 34 ? "可用面罩或喉罩" : "使用面罩"],
        ask: "反應如何？", next: [["從第一口即有效：沿用換氣起點", "eff", true], ["現在才確認有效：從現在計時", "eff"], ["HR 未升且胸部無起伏", "fix"]] };
    case "fix":
      return { title: "換氣矯正 MR SOPA", items: [...MRSOPA.map(([k, n, d]) => `${k} ${n}：${d}`), "接上 ECG"],
        ask: "胸部是否起伏？", next: [["胸部開始起伏", "eff"], ["需要替代氣道", "airway"]] };
    case "airway":
      return { title: "建立替代氣道", items: [ett, `喉罩：${p.lma}`, "以 CO₂ 偵測、胸部起伏與呼吸音確認位置", "接上 ECG"],
        ask: "氣道建立後", next: [["開始有效換氣", "eff"]] };
    case "eff":
      return { title: "有效換氣 30 秒", timer: [30, 30, "30 秒後評估 HR"], items: ["確認每次換氣胸部都有起伏", "依 SpO₂ 調整 FiO₂"],
        ask: "30 秒後 HR？", next: [["HR ≥100，有效自主呼吸且穩定", "post"], ["HR ≥100，仍無呼吸或喘息樣呼吸：持續有效換氣", "eff"], ["HR ≥100，自主呼吸費力或持續發紺", "support"], ["HR 60–99：檢查換氣並考慮替代氣道", "airway"], ["HR 60–99 且已有替代氣道：繼續換氣", "eff"], ["HR <60", "cpr"]] };
    case "cpr":
      return { title: "胸外按壓", timer: [60, 60, "每 60 秒評估 HR"],
        items: [`替代氣道：${ett}`, "FiO₂ 100%，ECG 監測", "3:1，雙拇指環抱，胸骨下 1/3，深度 1/3 前後徑", "建立 UVC 或 IO", "每 2–5 分鐘輪替按壓者"],
        ask: "評估 HR", next: [["HR ≥60：停止按壓，持續換氣並依目標調氧", "eff"], ["HR <60：記錄評估，繼續按壓及有效換氣", "cpr"]] };
    case "support":
      return { title: "呼吸支持", items: ["右手 SpO₂", "必要時給氧並依目標調整", "考慮 CPAP 5 cm H₂O"],
        ask: "後續？", next: [["穩定", "post"], ["Apnea、gasping 或 HR <100", "vent"]] };
    case "post":
      return { title: "穩定後照護", items: ["體溫 36.5–37.5 °C", "長時間換氣或進階急救後監測血糖", ...(p.w >= 36 ? ["中重度 HIE 評估低溫治療"] : []), "與家屬溝通並團隊匯報"],
        ask: "若再次惡化", next: [["Apnea、gasping 或 HR <100", "vent"]] };
  }
}

function Guided({ p, ss, setSs }: { p: Patient; ss: Session | null; setSs: (s: Session | null) => void }) {
  const now = useNow(!!ss && ss.paused === undefined);
  if (!ss) {
    return (
      <Stack gap={10}>
        <Text tone="secondary">限模擬練習。開始後鎖定週數與體重，更換個案請另開場次。</Text>
        <Button variant="primary" onClick={() => {
          if (!confirm(`確認本次模擬為 ${p.w} 週、${p.g} g？`)) return;
          const t = Date.now();
          setSs({ start: t, stage: "birth", grams: p.g, weeks: p.w, doses: [], since: t,
            log: [{ t, label: `出生（${p.w} 週、${p.g} g）` }] });
        }}>確認個案並開始計時（出生）</Button>
      </Stack>
    );
  }
  const t = ss.paused ?? Math.max(now, ss.since);
  const total = (t - ss.start) / 1000;
  const inStage = (t - ss.since) / 1000;
  const g = guide(ss.stage, p);
  const move = (label: string, to: Stage, keepStart = false) => {
    if (ss.paused !== undefined) return;
    const n = Date.now();
    const since = keepStart ? ss.since : n;
    setSs({ ...ss, stage: to, since, log: [...ss.log, { t: n, label }] });
  };
  const doses = ss.doses ?? [];
  const iv = doses.filter((d) => d.route === "IV/IO");
  const last = doses[doses.length - 1];
  const elapsed = last ? Math.max(0, (t - last.t) / 1000) : 0;
  const recordDose = (route: Dose["route"]) => {
    const ml = route === "IV/IO" ? p.epiIv : p.epiEt;
    const label = `Epinephrine ${route} ${ml} mL（0.1 mg/mL，${p.g} g）`;
    if (!confirm(`確認已給予 ${label}？`)) return;
    const t = Date.now();
    setSs({ ...ss, doses: [...doses, { t, route, grams: p.g, ml, concentration: 0.1 }],
      log: [...ss.log, { t, label }] });
  };
  let due = false;
  let timerText = "";
  if (g.timer) {
    const [a, b, label] = g.timer;
    due = inStage >= a;
    timerText = ss.stage === "cpr"
      ? due ? "現在評估 HR，請記錄結果" : `距評估 HR 還有 ${Math.ceil(a - inStage)} 秒`
      : `${label}：${!due ? `還有 ${Math.ceil(a - inStage)} 秒` : ss.stage === "birth" ? "時間到" : inStage <= b ? "現在評估" : "已到評估時間"}`;
  }
  return (
    <Stack gap={12}>
      <div className="duty-clock">
        <div><span>出生後</span><b>{clock(total)}</b></div>
        <div><span>目標 SpO₂</span><b className="sm">{spo2At(total)}</b></div>
      </div>
      {total < 60 && (ss.stage === "birth" || ss.stage === "init") ? (
        <Text size="small" tone="secondary">若需換氣，應在 {Math.ceil(60 - total)} 秒內開始。</Text>
      ) : null}
      {total >= 60 && (ss.stage === "birth" || ss.stage === "init") ? (
        <Callout tone="warning">已超過出生 60 秒。若 apnea、gasping 或 HR &lt;100，請立即開始換氣。</Callout>
      ) : null}
      {total >= 1200 && ss.stage === "cpr" ? (
        <Callout tone="warning">已達出生 20 分鐘。若所有步驟確實執行後仍無心跳，可與團隊及家屬討論停止急救。</Callout>
      ) : null}
      <Card>
        <CardHeader trailing={<Text size="small" tone="tertiary">{clock(inStage)}</Text>}>{g.title}</CardHeader>
        <CardBody>
          <Stack gap={12}>
            {g.timer ? <div className={`timer${due ? " due" : ""}`} role={due ? "alert" : "timer"}>{timerText}</div> : null}
            <Bullets items={g.items} />
            {ss.stage === "cpr" && ss.paused === undefined ? (
              <div className="epi">
                <Text weight="semibold">Epinephrine 0.1 mg/mL｜IV/IO {p.epiIv} mL，另以 3 mL NS 沖管</Text>
                <Text>僅在建立通路期間可考慮 ETT {p.epiEt} mL，不沖管。精算值，量取請依院內規範。{p.capacity}</Text>
                <Text>已記錄 IV/IO {iv.length} 次、ETT {doses.length - iv.length} 次。</Text>
                {last ? (
                  <Callout tone="warning">
                    {iv.length > 0 && last.route === "ETT" && <div>已有血管內給藥紀錄，請先核對通路和上次 IV/IO 時間（距今 {clock((t - iv[iv.length - 1].t) / 1000)}）。</div>}
                    上次 {last.route} 距今 {clock(elapsed)}。
                    {last.route === "ETT"
                      ? iv.length ? "請依院內流程覆核後續給藥。" : "若 ETT 後反應不足，取得通路即給血管內劑量，不必等滿 3 分鐘。"
                      : elapsed < 180 ? `若 HR 仍 <60，每 3–5 分鐘可重複，距 3 分鐘尚有 ${Math.ceil(180 - elapsed)} 秒。`
                      : elapsed <= 300 ? "已達 3–5 分鐘，若 HR 仍 <60 可重複。"
                      : "已超過 5 分鐘，請立即核對 HR 和給藥紀錄。"}
                  </Callout>
                ) : <Text>按壓合併有效換氣滿 60 秒且 HR 仍 &lt;60 時給藥。</Text>}
                <Row gap={8} wrap>
                  <Button onClick={() => recordDose("IV/IO")}>記錄已給 IV/IO</Button>
                  <Button onClick={() => recordDose("ETT")}>記錄 ETT 給藥</Button>
                  <Button onClick={() => { const n = Date.now(); setSs({ ...ss, log: [...ss.log, { t: n, label: `體積擴充 ${p.vol} mL` }] }); }}>記錄輸液 {p.vol} mL</Button>
                </Row>
                {last ? <Text size="small" tone="secondary">HR 仍 &lt;60：考慮低血容積（{p.vol} mL，5–10 分鐘）或氣胸。</Text> : null}
              </div>
            ) : null}
            {ss.paused === undefined ? (
              <>
                <H3>{g.ask}</H3>
                <div className="choices">
                  {g.next.map(([l, to, keepStart]) => ss.stage === "cpr" && to === "cpr" && !due ? null : <Button key={l} variant="primary" onClick={() => move(l, to, keepStart)}>{l}</Button>)}
                </div>
              </>
            ) : <Text tone="secondary">計時已停止。</Text>}
          </Stack>
        </CardBody>
      </Card>
      <Row gap={6} wrap>
        <Text size="small" tone="tertiary">直接跳到：</Text>
        {(["vent", "fix", "airway", "cpr", "post"] as Stage[]).map((x) => (
          <Pill key={x} size="sm" active={ss.stage === x} onClick={() => ss.stage !== x && move(`跳到${guide(x, p).title}`, x)}>{guide(x, p).title}</Pill>
        ))}
      </Row>
      <details className="collapsible">
        <summary>事件紀錄（{ss.log.length}）</summary>
        <div className="collapsible-body">
          <Table headers={["時間", "事件"]} rows={ss.log.map((e) => [clock((e.t - ss.start) / 1000), e.label])} />
        </div>
      </details>
      <Row gap={8} wrap>
        {ss.paused === undefined ? <Button onClick={() => setSs({ ...ss, paused: Date.now() })}>停止計時</Button> : null}
        <Button variant="ghost" onClick={() => { if (confirm("清除這次計時與紀錄？")) setSs(null); }}>重新開始</Button>
      </Row>
      <Cites keys={["alg", "aha", "tw", "aap"]} />
    </Stack>
  );
}

type Problem = { title: string; keys: string; steps: (p: Patient) => string[]; src: SrcKey[] };
const PROBLEMS: Problem[] = [
  { title: "胸部沒有起伏", keys: "no chest rise 起伏 換氣無效 mrsopa 漏氣", src: ["aap", "aha", "psbc"], steps: (p) => [
    "15–30 秒內 HR 未升且胸部無起伏即開始矯正", ...MRSOPA.map(([k, n, d]) => `${k} ${n}：${d}`), `插管：${p.ett}，上牙齦 ${p.depth} cm`] },
  { title: "HR <60", keys: "bradycardia 心跳慢 過緩 按壓 cpr", src: ["aha", "alg"], steps: (p) => [
    "先確認有效換氣（胸部起伏）30 秒", `建立替代氣道：${p.ett}`, "100% O₂，3:1 胸外按壓，ECG", "建立 UVC 或 IO", `60 秒後仍 <60：epinephrine IV/IO ${p.epiIv} mL`] },
  { title: "HR 60–99", keys: "心跳 60 100 換氣", src: ["alg", "aha"], steps: (p) => [
    "持續有效換氣，檢查胸部起伏", "接 ECG，考慮插管或喉罩", `ETT ${p.ett}，上牙齦 ${p.depth} cm`, "不需胸外按壓"] },
  { title: "插管後突然惡化", keys: "dope sudden deterioration 惡化 移位 阻塞", src: ["mega", "aha"], steps: (p) => [
    "D 移位：檢查刻度、CO₂ 偵測與呼吸音", `O 阻塞：以 ${p.suction} 抽吸管抽吸`, "P 氣胸：比較兩側呼吸音與胸部起伏", "E 設備：檢查氣源、管路與壓力", "無法確認時移除 ETT，改面罩或喉罩換氣"] },
  { title: "Epinephrine 劑量", keys: "epinephrine 腎上腺素 藥物 劑量", src: ["tw", "aha"], steps: (p) => [
    "濃度 0.1 mg/mL（1 mg/10 mL）", `IV/IO ${p.epiIv} mL，3 mL NS 沖管，每 3–5 分鐘`, `後續可考慮最高 ${p.epiIvMax} mL`, `無通路時 ETT ${p.epiEt} mL，不沖管`, "ETT 無效時一有通路立即給 IV"] },
  { title: "給藥後仍無反應", keys: "低血容積 失血 氣胸 無反應 hypovolemia pneumothorax", src: ["aha", "alg"], steps: (p) => [
    "重新檢查換氣與按壓品質（CARDIO）", `低血容積：NS 或 O 型 Rh 陰性血 ${p.vol} mL，5–10 分鐘`, "張力性氣胸：依院內流程胸腔穿刺", "每 3–5 分鐘重複 epinephrine"] },
  { title: "SpO₂ 偏低", keys: "spo2 血氧 發紺 氧氣 fio2 cyanosis", src: ["aha", "aap"], steps: (p) => [
    `初始 FiO₂ ${p.fio2}`, "確認探頭在右手或右手腕", "目標：2 分 65–70、3 分 70–75、4 分 75–80、5 分 80–85、10 分 85–95%", "先確認換氣有效，再調整 FiO₂"] },
  { title: "呼吸費力或持續發紺", keys: "cpap 呼吸窘迫 呻吟 凹陷 labored", src: ["alg", "aha"], steps: () => [
    "接右手 SpO₂", "必要時給自由流量氧氣", "考慮 CPAP 5 cm H₂O", "若 apnea 或 HR <100 改為換氣"] },
  { title: "插管尺寸與深度", keys: "ett 插管 氣管內管 深度 intubation", src: ["aap", "tw"], steps: (p) => [
    `依體重 ${p.ett}；依週數 ${p.ettGa}`, `深度依週數 ${p.depth} cm；依體重 ${p.depthW}`, "刻度對齊上牙齦前緣中線", `喉鏡葉片 ${p.blade}；抽吸管 ${p.suction}`] },
  { title: "面罩難以密合或插管困難", keys: "喉罩 lma laryngeal mask 困難插管", src: ["aha", "aap"], steps: (p) => [
    "改雙手固定面罩", `喉罩：${p.lma}`, "有設備且熟悉時用影像喉鏡"] },
  { title: "無法建立血管通路", keys: "uvc io 臍靜脈 骨內 通路", src: ["aha", "ilcor", "cps"], steps: (p) => [
    "首選緊急 UVC：單腔 3.5F 或 5F，約 2–4 cm 至回血", "UVC 失敗或不可行時用 IO", `等待期間可經 ETT 給 epinephrine ${p.epiEt} mL`] },
  { title: "ECG 有心跳但聽不到", keys: "pea ecg 脈搏", src: ["aha", "cps"], steps: () => [
    "按壓期間 ECG 可能有干擾", "ECG >60 時以可聽到的心跳或可觸及的脈搏排除 PEA", "尋找原因：嚴重缺氧、低血容積、張力性氣胸等"] },
  { title: "早產兒", keys: "preterm 早產 塑膠袋 保溫", src: ["aha", "psbc"], steps: (p) => [p.warm, `初始 FiO₂ ${p.fio2}，PIP ${p.pip}`, "有自主呼吸時可優先 CPAP"] },
  { title: "胎便染色", keys: "meconium 胎便 msaf", src: ["aha"], steps: () => ["照常進行初始步驟，需要時 60 秒內換氣", "不常規插管抽吸", "有氣管阻塞證據時才插管抽吸"] },
  { title: "母親使用鴉片類藥物", keys: "opioid naloxone 鴉片 嗎啡", src: ["cps", "aha"], steps: () => ["以 PPV 支持呼吸", "不使用 naloxone 作為初始急救藥物"] },
  { title: "先天性橫膈疝氣", keys: "cdh 橫膈 疝氣 diaphragm", src: ["cdh"], steps: () => ["避免面罩換氣", "儘早插管", "放置口胃管或鼻胃管減壓"] },
  { title: "體溫過低或過高", keys: "體溫 低體溫 高體溫 temperature", src: ["aha"], steps: (p) => ["目標 36.5–37.5 °C", p.warm, "避免 <36 °C 與 >38 °C"] },
  { title: "急救後照護", keys: "post 血糖 hie 低溫治療 後續", src: ["aha"], steps: () => ["密切監測並及早測血糖", "≥36 週中重度 HIE 評估低溫治療", "與家屬溝通並團隊匯報"] },
  { title: "何時停止急救", keys: "停止 20 分鐘 倫理 stop", src: ["aha"], steps: () => ["所有步驟確實執行後仍無心跳", "約出生 20 分鐘時與團隊及家屬討論"] },
];

function Lookup({ p }: { p: Patient }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const term = q.trim().toLowerCase();
  const list = PROBLEMS.filter((x) => !term || `${x.title} ${x.keys} ${x.steps(p).join(" ")}`.toLowerCase().includes(term));
  return (
    <Stack gap={10}>
      <TextInput type="search" label="搜尋問題" value={q} onChange={(v) => { setQ(v); setSel(null); }} placeholder="搜尋問題，例如 起伏、HR <60、DOPE" style={{ width: "100%" }} />
      <Row gap={6} wrap>
        {list.map((x) => <Pill key={x.title} active={sel === x.title} onClick={() => setSel(sel === x.title ? null : x.title)}>{x.title}</Pill>)}
      </Row>
      {!list.length ? <Text tone="secondary">找不到相符的問題，請換個關鍵字。</Text> : null}
      {list.filter((x) => x.title === sel || (term && list.length <= 2 && !sel)).map((x) => (
        <Card key={x.title}>
          <CardHeader>{x.title}</CardHeader>
          <CardBody><Stack gap={8}><Bullets items={x.steps(p)} /><Cites keys={x.src} /></Stack></CardBody>
        </Card>
      ))}
    </Stack>
  );
}

function Doses({ p }: { p: Patient }) {
  const rows: [string, string, string][] = [
    ["Epinephrine IV/IO", `${p.epiIv} mL`, "0.1 mg/mL，3 mL NS 沖管"],
    ["Epinephrine ETT", `${p.epiEt} mL`, "僅在無通路時，不沖管"],
    ["體積擴充", `${p.vol} mL`, `5–10 分鐘；AHA/AAP 參考 ${p.vol}–${p.volMax} mL`],
    ["初始 FiO₂", p.fio2, "按壓時 100%"],
    ["PIP", `${p.pip}`, "cm H₂O；PEEP 5"],
    ["ETT", p.ett, `上牙齦 ${p.depth} cm`],
    ["喉鏡葉片", p.blade, `抽吸管 ${p.suction}`],
    ["喉罩", p.lma, ""],
  ];
  return (
    <Stack gap={8}>
      <div className="doses">
        {rows.map(([k, v, n]) => (
          <div key={k}><span>{k}</span><b>{v}</b>{n ? <small>{n}</small> : null}</div>
        ))}
      </div>
      <Text size="small" tone="tertiary">保溫：{p.warm}。更多細節見「計算器」分頁。</Text>
      <Cites keys={["tw", "aha", "aap"]} />
    </Stack>
  );
}

export function Duty() {
  const [ss, setSs] = useStoredState<Session | null>("duty.session", null, isSession);
  const [g, setG] = useState("");
  const [w, setW] = useState("");
  const [view, setView] = useStoredState("duty.view", "guide", (v) => v === "guide" || v === "find" || v === "dose" || v === "chart");
  const [edit, setEdit] = useState(true);
  const [correcting, setCorrecting] = useState(false);
  const draft = patient(g, w);
  const p = ss ? patient(String(ss.grams), String(ss.weeks)) : draft;
  const reset = () => { setCorrecting(false); setG(""); setW(""); setSs(null); setView("guide"); setEdit(true); };
  if (ss && (!p || !ss.doses)) return (
    <Stack>
      <Callout tone="warning">舊場次缺少已確認的個案或給藥資料，僅供查閱。請先保留所需紀錄再開新場次。</Callout>
      <Table headers={["時間", "事件"]} rows={ss.log.map((e) => [clock((e.t - ss.start) / 1000), e.label])} />
      <Button onClick={() => { if (confirm("清除舊場次及紀錄？")) reset(); }}>清除舊場次</Button>
    </Stack>
  );
  return (
    <div className="duty">
      <Stack gap={14}>
        <H2>值班快速模式</H2>
        <div className="patient">
          {!(p && (ss || !edit)) ? (
          <details className="collapsible" open>
            <summary>官方流程圖（台灣新生兒科醫學會 2026.01）</summary>
            <div className="collapsible-body"><Flowchart /></div>
          </details>
        ) : null}
        {p && (ss || !edit) ? (
            <Row gap={8} wrap>
              <Text weight="semibold">{p.w} 週・{p.g} g</Text>
              <Text size="small" tone="secondary">Epi IV（0.1 mg/mL）{p.epiIv} mL・ETT {p.ett.split("（")[0]}／{p.depth} cm・FiO₂ {p.fio2}</Text>
              {!ss ? <Button onClick={() => setEdit(true)}>修改</Button> : <>
                <Text>場次已鎖定</Text>
                {ss.paused === undefined && !correcting && <Button onClick={() => {
                  setG(String(p.g)); setW(String(p.w)); setCorrecting(true);
                }}>更正本次資料</Button>}
              </>}
            </Row>
          ) : (
            <Stack gap={10}>
              <Row gap={10} wrap>
                <label className="fld">週數<TextInput type="number" label="值班週數" value={w} onChange={setW} style={{ width: 110 }} /></label>
                <label className="fld">體重（g）<TextInput type="number" label="值班體重" value={g} onChange={setG} style={{ width: 130 }} /></label>
              </Row>
              <Row gap={6} wrap>{PRESETS.map((x) => <Pill key={x.label} size="sm" onClick={() => { setG(x.g); setW(x.w); }}>{x.label}</Pill>)}</Row>
              {p ? <Row><Button variant="primary" onClick={() => setEdit(false)}>完成</Button></Row> : <Callout tone="warning">請輸入 22–43 週與整數 300–6,000 g。</Callout>}
            </Stack>
          )}
        </div>
        {ss && p && correcting && (
          <Stack>
            <Text>只更正同一個案。確認前仍沿用原資料，過去的給藥紀錄會保留。</Text>
            <Row gap={8} wrap>
              <label>週數<TextInput type="number" label="更正週數" value={w} onChange={setW} /></label>
              <label>體重（g）<TextInput type="number" label="更正體重" value={g} onChange={setG} /></label>
            </Row>
            <Row gap={8} wrap>
              {draft ? <Button onClick={() => {
                const label = `更正個案：${p.w} 週 ${p.g} g → ${draft.w} 週 ${draft.g} g`;
                if (!confirm(label + "，確認重新計算？")) return;
                setSs({ ...ss, grams: draft.g, weeks: draft.w, log: [...ss.log, { t: Date.now(), label }] });
                setCorrecting(false);
              }}>確認更正</Button> : <Text>請輸入 22–43 週及整數 300–6,000 g。</Text>}
              <Button onClick={() => setCorrecting(false)}>取消</Button>
            </Row>
          </Stack>
        )}
        {p && (ss || !edit) ? (
          <>
            <Text size="small">限模擬練習。劑量為精算值，量取精度請依院內規範。{p.capacity}</Text>
            <div className="seg">
              {[["guide", "流程引導"], ["find", "問題查詢"], ["dose", "劑量裝備"], ["chart", "官方流程圖"]].map(([k, l]) => (
                <button key={k} type="button" aria-pressed={view === k} className={view === k ? "on" : ""} onClick={() => setView(k)}>{l}</button>
              ))}
            </div>
            {view === "guide" ? <Guided p={p} ss={ss} setSs={(v) => { if (!v) reset(); else { if (v.paused !== undefined) setCorrecting(false); setSs(v); } }} /> : view === "find" ? <Lookup p={p} /> : view === "chart" ? <Flowchart /> : <Doses p={p} />}
          </>
        ) : null}
      </Stack>
    </div>
  );
}
