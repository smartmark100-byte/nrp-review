import {
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  CollapsibleSection,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Link,
  Pill,
  Row,
  Stack,
  Stat,
  Table,
  Text,
  TextInput,
  useStoredState,
  isNumberArray,
  isNumberRecord,
  useTheme,
  useState,
  type CSSProperties,
} from "./ui";

type Node = Parameters<typeof Stack>[0]["children"];

const TWO_COL = "repeat(auto-fit, minmax(300px, 1fr))";

function NewTag({ old }: { old?: string }) {
  const t = useTheme();
  return (
    <span
      title={old ? `舊版：${old}` : "9th edition 更新"}
      style={{
        display: "inline-block",
        marginLeft: 6,
        padding: "0 5px",
        borderRadius: 4,
        fontSize: 11,
        lineHeight: "16px",
        fontWeight: 600,
        color: t.text.onAccent,
        background: t.accent.control,
        whiteSpace: "nowrap",
        verticalAlign: "middle",
      }}
    >
      更新
    </span>
  );
}

function U({ children, old }: { children: Node; old: string }) {
  return (
    <span>
      {children}
      <NewTag old={old} />
      <Text as="span" size="small" tone="tertiary">
        {" "}
        （舊：{old}）
      </Text>
    </span>
  );
}

function Bullets({ items }: { items: Node[] }) {
  const t = useTheme();
  return (
    <ul style={{ margin: 0, paddingLeft: 18, color: t.text.primary, fontSize: 14, lineHeight: "21px" }}>
      {items.map((it, i) => (
        <li key={i} style={{ marginBottom: 4 }}>
          {it}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, tag, children }: { title: string; tag?: boolean; children: Node }) {
  return (
    <Stack gap={8}>
      <H3>
        {title}
        {tag ? <NewTag /> : null}
      </H3>
      {children}
    </Stack>
  );
}

/* ---------------- Updates ---------------- */

type Change = { topic: string; group: string; old: string; now: string; note?: string };

const CHANGES: Change[] = [
  {
    topic: "流程圖起點",
    group: "出生與臍帶",
    old: "產前準備後直接進入快速評估",
    now: "第 1 分鐘內加入「出生」與「啟動臍帶處置」",
  },
  {
    topic: "延遲夾臍（DCC）",
    group: "出生與臍帶",
    old: "有活力早產兒至少 30–60 秒；有活力足月兒可考慮類似延遲",
    now: "多數不需立即急救的新生兒：至少延遲 60 秒",
    note: "AHA/AAP 2025：<37 週為 Class 1、LOE A；足月兒為 Class 2a。",
  },
  {
    topic: "臍帶擠壓（intact cord milking）",
    group: "出生與臍帶",
    old: "<28 週不建議（IVH 風險）",
    now: "【無活力】35–42 週刺激後仍無活力：可作為提早夾臍的替代；28–34 週證據不足，不建議常規使用。【所有 <28 週】不建議",
    note: "【不需立即急救】AHA/AAP 2025：28+0 至 36+6 週且無法延遲夾臍時，可考慮 intact cord milking。",
  },
  {
    topic: "初始步驟",
    group: "出生與臍帶",
    old: "保暖、擦乾、刺激、擺位、必要時抽吸",
    now: "保暖並維持正常體溫、擦乾、擺位、必要時刺激並清理氣道",
    note: "流程圖移除「抽吸」字樣；不論羊水清澈或胎便染色，都不建議常規抽吸。",
  },
  {
    topic: "用語",
    group: "換氣",
    old: "Positive-pressure ventilation（PPV）",
    now: "AAP/AHA 改稱 Ventilation",
    note: "台灣新生兒科醫學會 2026.01 流程圖仍寫「正壓換氣（PPV）」。",
  },
  {
    topic: "換氣速率",
    group: "換氣",
    old: "40–60 次/分",
    now: "30–60 次/分",
    note: "吸氣時間 0.5–1 秒。<28 週不應常規使用 >5 秒的 sustained inflation。",
  },
  {
    topic: "初始 PIP",
    group: "換氣",
    old: "20–25 cm H₂O",
    now: "建議 25 cm H₂O；可接受範圍：≥32 週 25–30，<32 週 20–25",
    note: "PEEP 仍為 5 cm H₂O。",
  },
  {
    topic: "開始換氣矯正步驟的時機",
    group: "換氣",
    old: "PPV 前 15 秒內心跳未上升且胸部無起伏",
    now: "開始換氣後 15–30 秒內心跳未上升且胸部無起伏",
  },
  {
    topic: "MR SOPA 順序",
    group: "換氣",
    old: "依序執行",
    now: "可依評估選擇最可能有效的步驟並調整順序",
  },
  {
    topic: "喉罩（laryngeal mask）",
    group: "換氣",
    old: "面罩換氣失敗且無法插管或插管失敗時的救援氣道",
    now: "可作為初始換氣裝置（面罩或喉罩）",
    note: "AHA/AAP 2025 的建議限 ≥34+0 週。",
  },
  {
    topic: "初始 FiO₂",
    group: "氧氣",
    old: "≥35 週 21%；<35 週 21–30%",
    now: "≥35 週 21%；32–34 週 21–30%；<32 週 ≥30%",
    note: "AHA/AAP 2025 對 <32 週寫 30–100%。",
  },
  {
    topic: "目標 SpO₂ 表",
    group: "氧氣",
    old: "從 1 分鐘 60–65% 開始",
    now: "從 2 分鐘 65–70% 開始，其餘數值不變",
    note: "因延遲夾臍至少 60 秒，通常不會在 1 分鐘測得血氧。",
  },
  {
    topic: "氣管內管尺寸",
    group: "插管",
    old: "<1 kg 2.5；1–2 kg 3.0；>2 kg 3.5",
    now: "<800 g 2.5（可選 2.0）；800–1,200 g 2.5；1,201–2,200 g 3.0；>2,200 g 3.5",
  },
  {
    topic: "氣管內管深度定位",
    group: "插管",
    old: "刻度對齊嘴唇（tip-to-lip）",
    now: "刻度對齊上牙齦前緣中線（tip-to-gum）",
    note: "深度表包含 <23 週／<500 g 的 5.0–5.5 cm。",
  },
];

const AHA_NEW: Change[] = [
  {
    topic: "影像喉鏡（video laryngoscopy）",
    group: "AHA/AAP 2025",
    old: "2020 AHA 指引未列為獨立建議",
    now: "需要插管時可使用（Class 2a）；傳統喉鏡仍合理",
  },
  {
    topic: "脈搏血氧儀時機",
    group: "AHA/AAP 2025",
    old: "2020 AHA 指引未列為獨立建議",
    now: "接受呼吸支持或給氧時應盡早放置（Class 1）",
  },
  {
    topic: "胸外按壓位置",
    group: "AHA/AAP 2025",
    old: "臨床常用，但 2020 指引未單獨列出",
    now: "胸骨下 1/3，避開劍突（Class 2b）",
  },
  {
    topic: "按壓者輪替",
    group: "AHA/AAP 2025",
    old: "2020 AHA 指引未列為獨立建議",
    now: "每 2–5 分鐘輪替，於評估心跳時換手（Class 2b）",
  },
];

const ILCOR_2026: Change[] = [
  {
    topic: "緊急血管通路",
    group: "ILCOR 2026",
    old: "2020：產房內 UVC 優先，無法時用 IO；產房外 UVC 或 IO 皆可",
    now: "剛出生時 UVC 優先，UVC 失敗或不可行時用 IO；臍靜脈不再通暢後可用 IO；周邊靜脈證據不足",
  },
  {
    topic: "呼吸功能監測儀（RFM）用於訓練",
    group: "ILCOR 2026",
    old: "先前無此建議",
    now: "資源允許時，可在模擬訓練中輔助練習面罩換氣",
  },
  {
    topic: "PPV 策略",
    group: "ILCOR 2026",
    old: "2010：使用足以改善心跳或使胸部起伏的壓力",
    now: "維持不變；ILCOR 將優先進行系統性回顧",
  },
];

function ChangeTable({ rows }: { rows: Change[] }) {
  const t = useTheme();
  return (
    <Table
      stacked
      headers={["項目", "舊", "新"]}
      rows={rows.map((c) => [
        <Text weight="semibold">{c.topic}</Text>,
        <Text tone="secondary">{c.old}</Text>,
        <Stack gap={2}>
          <Text style={{ color: t.text.primary }} weight="medium">
            {c.now}
          </Text>
          {c.note ? (
            <Text size="small" tone="tertiary">
              {c.note}
            </Text>
          ) : null}
        </Stack>,
      ])}
    />
  );
}

function Updates() {
  const t = useTheme();
  const [group, setGroup] = useState("全部");
  const groups = ["全部", "出生與臍帶", "換氣", "氧氣", "插管"];
  const shown = group === "全部" ? CHANGES : CHANGES.filter((c) => c.group === group);
  return (
    <Stack gap={24}>
      <Stack gap={10}>
        <H2>最新更新重點</H2>
        <Text tone="secondary">
          現行版本是 2025 年 10 月發布的 AHA/AAP 新生兒急救指引與 NRP 第 9 版。截至 2026-12-28，未查到 2026 年 AHA/AAP 新生兒急救 focused update 或第 9 版內容修正。
        </Text>
        <div style={{ background: t.fill.tertiary, borderRadius: 8, padding: 14 }}>
          <Grid columns="repeat(auto-fit, minmax(220px, 1fr))" gap={14}>
            <Stack gap={4}>
              <Text weight="semibold">台灣已採用第 9 版</Text>
              <Text size="small" tone="secondary">
                台灣新生兒科醫學會於 2026-06-10（民國 115 年）上線 NRP 第九版講義與課程規定，並提供 2026.01 版流程圖。臺灣兒科醫學會網站所列的 2026 年 NRP 課程也已標示第九版；教材與證書由新生兒科醫學會負責。
              </Text>
            </Stack>
            <Stack gap={4}>
              <Text weight="semibold">2026 年 ILCOR CoSTR</Text>
              <Text size="small" tone="secondary">
                2026 年 11 月發布的年度共識更新了緊急血管通路與模擬訓練用 RFM，沒有改變 NRP 第 9 版流程。
              </Text>
            </Stack>
            <Stack gap={4}>
              <Text weight="semibold">台灣在地用語與課程</Text>
              <Text size="small" tone="secondary">
                台灣流程圖保留 PPV 與 MRSOPA 名稱，Megacode 評估表仍列 CARDIO。學會另於 2026 年 10 月推出新生兒基本救命術（BNR）課程，對象為 EMT、產後護理之家與托育人員。
              </Text>
            </Stack>
          </Grid>
        </div>
      </Stack>

      <Stack gap={10}>
        <Row gap={8} align="center" wrap>
          <H3>NRP 第 8 版 → 第 9 版</H3>
          {groups.map((g) => (
            <Pill key={g} size="sm" active={group === g} onClick={() => setGroup(g)}>
              {g}
            </Pill>
          ))}
        </Row>
        <ChangeTable rows={shown} />
        <Text size="small" tone="tertiary">
          來源：AAP NRP 9th Edition Practice Changes。美國指導員須於 2026-06-01 前改用第 9 版。
        </Text>
      </Stack>

      <Section title="AHA/AAP 2025 新增的正式建議">
        <ChangeTable rows={AHA_NEW} />
      </Section>

      <Section title="ILCOR 2026 CoSTR（新生兒部分）">
        <ChangeTable rows={ILCOR_2026} />
      </Section>

      <Grid columns={TWO_COL} gap={20}>
        <Section title="維持不變">
          <Bullets
            items={[
              "出生 60 秒內開始換氣（apnea、gasping 或 HR <100）",
              "PEEP 5 cm H₂O",
              "有效換氣 30 秒後 HR 仍 <60 才開始胸外按壓",
              "按壓與換氣 3:1，按壓時 100% O₂",
              "Epinephrine IV/IO 0.02 mg/kg，每 3–5 分鐘",
              "體積擴充：NRP 10 mL/kg（AHA/AAP 指引列 10–20 mL/kg，與 2020 相同）",
              "2 分鐘以後的目標 SpO₂ 數值",
            ]}
          />
        </Section>
        <Section title="第 9 版新增補充章節">
          <Bullets
            items={[
              "第 15 章：罹患先天性心臟病新生兒的復甦與穩定處置",
              "第 16 章：新生兒加護病房內的復甦",
            ]}
          />
        </Section>
      </Grid>
    </Stack>
  );
}

/* ---------------- Reference ---------------- */

type Step = { id: string; title: string; when: string; tag?: boolean; body: Node[] };

const STEPS: Step[] = [
  {
    id: "prep",
    title: "產前準備",
    when: "出生前",
    body: [
      "產前諮詢、團隊簡報、裝備檢查。",
      "四個產前問題：預估週數？羊水是否清澈？其他危險因子？臍帶處置計畫？",
      "每次生產至少 1 位專責照顧新生兒的人員。",
    ],
  },
  {
    id: "cord",
    title: "出生與臍帶處置",
    when: "出生",
    tag: true,
    body: [
      <U old="30–60 秒">不需立即急救者延遲夾臍至少 60 秒</U>,
      <U old="僅提 <28 週不建議">35–42 週刺激後仍無活力，可考慮 intact cord milking</U>,
      "<28 週不可做 cord milking。",
    ],
  },
  {
    id: "init",
    title: "快速評估與初始步驟",
    when: "第 1 分鐘",
    tag: true,
    body: [
      "足月兒？肌肉張力好？呼吸或哭泣？皆是：與雙親肌膚接觸、常規照護、持續評估。",
      <U old="必要時抽吸">任一為否：保暖、擦乾、擺位，必要時刺激並清理氣道</U>,
      "體溫維持 36.5–37.5 °C。<32 週身體不擦乾，直接放入塑膠袋／包巾，戴帽，可加保溫墊。",
      "需要抽吸時先口後鼻，抽吸壓力 80–100 mmHg。胎便染色不需常規插管抽吸。",
    ],
  },
  {
    id: "ppv",
    title: "正壓換氣（PPV）",
    when: "Apnea、gasping 或 HR <100",
    tag: true,
    body: [
      "出生 60 秒內開始。接上右手或右手腕的 preductal SpO₂，考慮 ECG。",
      <U old="40–60 次/分">速率 30–60 次/分</U>,
      <U old="20–25">初始 PIP 25 cm H₂O（≥32 週 25–30；&lt;32 週 20–25）</U>,
      "PEEP 5 cm H₂O，流量 10 L/min。優先使用 T-piece，並備自充氣甦醒球。",
      <U old="僅作救援氣道">可用面罩或喉罩開始換氣</U>,
      "心跳上升是有效換氣最重要的指標。",
      "若有自主呼吸但呼吸費力或持續發紺：SpO₂、必要時給氧、考慮 CPAP。",
    ],
  },
  {
    id: "mrsopa",
    title: "換氣矯正步驟 MR SOPA",
    when: "HR 未上升且胸部無起伏",
    tag: true,
    body: [
      <U old="15 秒">開始換氣後 15–30 秒內評估</U>,
      <U old="依序執行">可依情況選擇並調整步驟順序</U>,
      "接上 ECG。胸部開始起伏後，持續有效換氣 30 秒再評估心跳。",
    ],
  },
  {
    id: "airway",
    title: "替代氣道：插管或喉罩",
    when: "面罩換氣無效、需胸外按壓、長時間換氣",
    tag: true,
    body: [
      <U old="tip-to-lip">深度刻度對齊上牙齦前緣中線（tip-to-gum）</U>,
      "確認位置：呼氣 CO₂ 偵測、心跳上升、雙側呼吸音與胸部起伏。",
      "有設備且熟悉時可用影像喉鏡。插管後突然惡化想 DOPE：移位、阻塞、氣胸、設備故障。",
    ],
  },
  {
    id: "cc",
    title: "胸外按壓",
    when: "有效換氣 30 秒後 HR 仍 <60",
    body: [
      "插管或放置喉罩，O₂ 調至 100%，使用 ECG 監測，建立 UVC 或 IO。",
      "3:1，每 2 秒一個循環：90 次按壓 + 30 次換氣／分。",
      "雙拇指環抱法，胸骨下 1/3（避開劍突），深度為胸廓前後徑 1/3，完全回彈。",
      "按壓者移到頭側，方便放置 UVC。60 秒後評估心跳。",
      <U old="2020 AHA 指引未列為獨立建議">每 2–5 分鐘於評估心跳時輪替按壓者</U>,
      "HR ≥60 停止按壓，繼續換氣，並依 SpO₂ 下調 O₂。",
    ],
  },
  {
    id: "epi",
    title: "Epinephrine",
    when: "按壓合併有效換氣 60 秒後 HR 仍 <60",
    body: [
      "濃度 0.1 mg/mL（1 mg/10 mL）。IV/IO 0.02 mg/kg = 0.2 mL/kg，快速推注後以 3 mL NS 沖管。",
      "HR 仍 <60 時每 3–5 分鐘重複。",
      "建立通路期間可經 ETT 給 0.1 mg/kg = 1 mL/kg，不沖管，以換氣送入肺部。",
      "ETT 給藥無效時，一取得 IV/IO 就立即給藥，不必等待間隔。",
    ],
  },
  {
    id: "vol",
    title: "體積擴充與再評估",
    when: "Epinephrine 後 HR 仍 <60",
    body: [
      "懷疑低血容積（蒼白、灌流差、脈搏弱、失血病史）：NS 或 O 型 Rh 陰性紅血球 10 mL/kg，5–10 分鐘給完，可重複。",
      "AHA/AAP 2025 列 10–20 mL/kg。",
      "考慮氣胸。重新檢查換氣與按壓品質。",
      "所有步驟確實執行後，約出生 20 分鐘仍無心跳，可與團隊及家屬討論停止急救。",
    ],
  },
  {
    id: "post",
    title: "急救後照護",
    when: "穩定後",
    body: [
      "密切監測，及早測血糖並持續追蹤。",
      "體溫管理；意外低體溫（<36 °C）需回溫。",
      "≥36 週中重度 HIE：依院內規範評估低溫治療（33.5–34.5 °C，出生 6 小時內開始，持續 72 小時）。",
      "與家屬溝通並進行團隊匯報。",
    ],
  },
];

function Algorithm() {
  const t = useTheme();
  const [open, setOpen] = useState<string>("ppv");
  const [all, setAll] = useState(false);
  return (
    <Stack gap={8}>
      <Row align="center" gap={8}>
        <H3>急救流程</H3>
        <Pill size="sm" active={all} onClick={() => setAll(!all)}>
          {all ? "收合全部" : "展開全部"}
        </Pill>
      </Row>
      <div style={{ borderLeft: `2px solid ${t.stroke.secondary}`, marginLeft: 10 }}>
        {STEPS.map((s, i) => {
          const isOpen = all || open === s.id;
          return (
            <div key={s.id} style={{ position: "relative", paddingLeft: 20, paddingBottom: 8 }}>
              <div
                style={{
                  position: "absolute",
                  left: -11,
                  top: 6,
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  fontSize: 11,
                  lineHeight: "20px",
                  textAlign: "center",
                  background: isOpen ? t.accent.control : t.bg.editor,
                  color: isOpen ? t.text.onAccent : t.text.secondary,
                  border: `1px solid ${isOpen ? t.accent.control : t.stroke.primary}`,
                }}
              >
                {i + 1}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAll(false);
                  setOpen(open === s.id && !all ? "" : s.id);
                }}
                style={{
                  all: "unset",
                  cursor: "pointer",
                  display: "block",
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "6px 10px",
                  borderRadius: 6,
                  background: isOpen ? t.fill.tertiary : "transparent",
                }}
              >
                <Text as="span" weight="semibold">
                  {s.title}
                </Text>
                {s.tag ? <NewTag /> : null}
                <Text as="span" size="small" tone="tertiary" style={{ marginLeft: 8 }}>
                  {s.when}
                </Text>
              </button>
              {isOpen ? (
                <div style={{ padding: "8px 10px 4px" }}>
                  <Bullets items={s.body} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Stack>
  );
}

const SPO2 = [
  ["2 分鐘", "65–70%"],
  ["3 分鐘", "70–75%"],
  ["4 分鐘", "75–80%"],
  ["5 分鐘", "80–85%"],
  ["10 分鐘", "85–95%"],
];

const ETT = [
  { w: "<800 g", ga: "22–25 週", size: "2.5 mm（可選 2.0）", suction: "5F" },
  { w: "800–1,200 g", ga: "26–28 週", size: "2.5 mm", suction: "5 或 6F" },
  { w: "1,201–2,200 g", ga: "29–34 週", size: "3.0 mm", suction: "6 或 8F" },
  { w: ">2,200 g", ga: ">34 週", size: "3.5 mm", suction: "8F" },
];

const DEPTH = [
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

const MRSOPA = [
  ["M", "Mask adjustment", "重新貼合面罩、提起下顎，可改雙手固定"],
  ["R", "Reposition", "頭頸擺在中立或輕微後仰"],
  ["S", "Suction", "抽吸口鼻分泌物"],
  ["O", "Open mouth", "以手指輕輕打開嘴巴"],
  ["P", "Pressure increase", "每次增加 5–10 cm H₂O"],
  ["A", "Alternative airway", "放置喉罩或氣管內管"],
];

function Reference() {
  return (
    <Stack gap={24}>
      <Row gap={6} align="center" wrap>
        <H2>值班速查</H2>
        <NewTag />
        <Text as="span" size="small" tone="secondary">
          標示為第 9 版或 AHA/AAP 2025 的更新項目
        </Text>
      </Row>
      <Grid columns="repeat(auto-fit, minmax(320px, 1fr))" gap={24} align="start">
        <Algorithm />
        <Stack gap={20}>
          <Section title="目標 SpO₂（preductal，右手）" tag>
            <Table headers={["出生後", "SpO₂"]} rows={SPO2} />
            <Text size="small" tone="tertiary">舊版另有 1 分鐘 60–65%，現已刪除。</Text>
          </Section>
          <Section title="初始 FiO₂ 與 PIP" tag>
            <Table
              headers={["週數", "初始 FiO₂", "初始 PIP（cm H₂O）"]}
              rows={[
                ["≥35 週", "21%", "25–30"],
                ["32–34 週", "21–30%", "25–30"],
                ["<32 週", "≥30%", "20–25"],
              ]}
            />
            <Text size="small" tone="tertiary">
              舊版：&lt;35 週 FiO₂ 21–30%；PIP 一律 20–25。胸外按壓時 FiO₂ 100%。
            </Text>
          </Section>
          <Section title="MR SOPA" tag>
            <Table headers={["", "步驟", "做法"]} rows={MRSOPA} />
            <Text size="small" tone="tertiary">
              每組矯正後給 5 口氣並評估胸部起伏。面罩換氣壓力上限常見為足月 40、早產 30 cm H₂O；部分第 9 版教材以 32 週為界（≥32 週 40、&lt;32 週 30）。
            </Text>
          </Section>
        </Stack>
      </Grid>

      <Divider />

      <Section title="藥物與輸液">
        <Table
          headers={["項目", "劑量", "給法"]}
          rows={[
            ["Epinephrine IV/IO", "0.02 mg/kg = 0.2 mL/kg（範圍 0.01–0.03 mg/kg）", "0.1 mg/mL，1 mL 空針，快速推注，3 mL NS 沖管，每 3–5 分鐘"],
            ["Epinephrine ETT", "0.1 mg/kg = 1 mL/kg（範圍 0.05–0.1 mg/kg）", "僅在建立血管通路期間；3–5 mL 空針並標示 ET ONLY；不沖管"],
            ["體積擴充", "10 mL/kg（AHA/AAP 2025 列 10–20 mL/kg）", "0.9% NS 或 O 型 Rh 陰性紅血球，5–10 分鐘，可重複"],
            ["緊急 UVC", "單腔 3.5F 或 5F", "放入約 2–4 cm 至可回抽到血，避免過深"],
          ]}
        />
        <Text size="small" tone="tertiary">
          配製：1 mg/mL epinephrine 取 1 mL，加 NS 至總量 10 mL，即 0.1 mg/mL。Naloxone 與 sodium bicarbonate 不用於常規新生兒急救。
        </Text>
      </Section>

      <Grid columns={TWO_COL} gap={20} align="start">
        <Section title="氣管內管與抽吸管" tag>
          <Table headers={["體重", "週數", "ETT 內徑", "抽吸管"]} rows={ETT.map((e) => [e.w, e.ga, e.size, e.suction])} />
          <Text size="small" tone="tertiary">
            舊版：&lt;1 kg 2.5；1–2 kg 3.0；&gt;2 kg 3.5。體重切點依 AAP 精確分界（台灣 2026.01 流程圖簡寫為 0.8–1.2 與 1.2–2.2 kg）。抽吸管尺寸依台灣新生兒科醫學會 2026.01 流程圖。
          </Text>
        </Section>
        <Section title="經口氣管內管深度（tip-to-gum）" tag>
          <Table headers={["週數", "深度（cm）", "體重（g）"]} rows={DEPTH.map((d) => [d.ga, d.cm, d.w])} />
          <Text size="small" tone="tertiary">舊版以嘴唇為定位點。也可用鼻中膈至耳屏距離（NTL）+ 1 cm 估算。</Text>
        </Section>
      </Grid>

      <Grid columns={TWO_COL} gap={20} align="start">
        <Section title="按壓品質檢查">
          <Bullets
            items={[
              "Airway：是否已有 ETT 或喉罩",
              "Chest movement：每次換氣胸部是否起伏",
              "Oxygen：是否為 100% O₂",
              "Rate：是否每 2 秒 3 次按壓加 1 次換氣",
              "Depth：深度是否為前後徑 1/3",
            ]}
          />
          <Text size="small" tone="tertiary">台灣 Megacode 評估表稱 CARDIO；加拿大兒科醫學會第 9 版教材稱 ACORD，內容相同。</Text>
        </Section>
        <Section title="其他裝備">
          <Bullets
            items={[
              "直式喉鏡葉片：足月 No. 1、早產 No. 0、極早產可選 No. 00",
              "口咽抽吸：10F 或 12F，80–100 mmHg",
              "口胃管：5/6F 或 8F，搭配 20 mL 空針；長時間面罩換氣或 CPAP 時減壓",
              "喉罩：新生兒尺寸（size 1）；AHA/AAP 建議適用 ≥34 週，多數廠商標示 ≥2 kg",
              "自由流量給氧：流量 10 L/min，靠近口鼻；不可經自充氣甦醒球的面罩給予",
            ]}
          />
        </Section>
      </Grid>
    </Stack>
  );
}

/* ---------------- Calculator ---------------- */

function fmt(n: number, d = 2) {
  return Number(n.toFixed(d)).toString();
}

function ettByWeight(g: number) {
  if (g < 800) return ETT[0];
  if (g <= 1200) return ETT[1];
  if (g <= 2200) return ETT[2];
  return ETT[3];
}
function ettByGa(w: number) {
  if (w <= 25) return ETT[0];
  if (w <= 28) return ETT[1];
  if (w <= 34) return ETT[2];
  return ETT[3];
}
function depthByWeight(grams: number) {
  const g = Math.floor(grams);
  const hit = DEPTH.find((d) => g >= d.wlo && g <= d.whi);
  if (hit) return `${hit.cm} cm`;
  if (g > 4200) return "超出表格（>4,200 g）";
  const idx = DEPTH.findIndex((d) => g < d.wlo);
  const lo = DEPTH[idx - 1].cm.split("–").pop();
  const hi = DEPTH[idx].cm.split("–")[0];
  return lo === hi ? `${lo} cm` : `${lo}–${hi} cm（介於兩區間）`;
}

const PRESETS = [
  { label: "24 週 600 g", g: "600", w: "24" },
  { label: "28 週 1,000 g", g: "1000", w: "28" },
  { label: "32 週 1,600 g", g: "1600", w: "32" },
  { label: "35 週 2,300 g", g: "2300", w: "35" },
  { label: "39 週 3,000 g", g: "3000", w: "39" },
];

function Calculator() {
  const t = useTheme();
  const [gStr, setG] = useStoredState("calc.grams", "3000");
  const [wStr, setW] = useStoredState("calc.weeks", "39");
  const [ntlStr, setNtl] = useStoredState("calc.ntl", "");
  const g = Number(gStr);
  const wRaw = Number(wStr);
  const w = Math.floor(wRaw);
  const okG = gStr.trim() !== "" && g >= 300 && g <= 6000;
  const okW = wStr.trim() !== "" && w >= 22 && w <= 43;
  const kg = g / 1000;
  const ntl = Number(ntlStr);
  const ntlOk = ntl >= 3 && ntl <= 12;
  const ntlBad = ntlStr.trim() !== "" && !ntlOk;
  const epiIv = Number((kg * 0.2).toFixed(2));

  const field: CSSProperties = { width: 140 };

  return (
    <Stack gap={20}>
      <H2>劑量與裝備計算器</H2>
      <Row gap={16} wrap align="end">
        <Stack gap={4}>
          <Text size="small" tone="secondary">體重（g）</Text>
          <TextInput label="體重（g）" type="number" value={gStr} onChange={setG} style={field} />
        </Stack>
        <Stack gap={4}>
          <Text size="small" tone="secondary">完成週數（週）</Text>
          <TextInput label="完成週數（週）" type="number" value={wStr} onChange={setW} style={field} />
        </Stack>
        <Stack gap={4}>
          <Text size="small" tone="secondary">NTL（cm，選填）</Text>
          <TextInput label="NTL（cm）" type="number" value={ntlStr} onChange={setNtl} placeholder="鼻中膈至耳屏" style={field} />
        </Stack>
      </Row>
      <Text size="small" tone="tertiary">
        週數以完成週數計算，小數捨去（例：34+6 週填 34）。NTL 輸入檢查範圍為 3–12 cm。
      </Text>
      {ntlBad ? (
        <Callout tone="warning">NTL 超出輸入檢查範圍 3–12 cm，未列入深度估算。請確認單位是公分。</Callout>
      ) : null}
      <Row gap={6} wrap>
        {PRESETS.map((p) => (
          <Pill
            key={p.label}
            size="sm"
            active={gStr === p.g && wStr === p.w}
            onClick={() => {
              setG(p.g);
              setW(p.w);
            }}
          >
            {p.label}
          </Pill>
        ))}
      </Row>

      {!okG || !okW ? (
        <Callout tone="warning" title="請確認輸入">
          體重請輸入 300–6,000 g，週數請輸入 22–43 週。例如 3.2 kg 請輸入 3200。
        </Callout>
      ) : (
        <>
          <div style={{ background: t.fill.tertiary, borderRadius: 8, padding: 16 }}>
            <Grid columns="repeat(auto-fit, minmax(150px, 1fr))" gap={16}>
              <Stat value={`${epiIv} mL`} label="Epinephrine IV/IO" tone="info" />
              <Stat value={`${fmt(kg * 1)} mL`} label="Epinephrine ETT" />
              <Stat value={`${fmt(kg * 10, 1)} mL`} label="體積擴充" />
              <Stat value={ettByWeight(g).size.split("（")[0]} label="ETT 內徑（依體重）" />
            </Grid>
          </div>

          <Grid columns={TWO_COL} gap={20} align="start">
            <Section title={`藥物（${fmt(kg, 3)} kg）`}>
              <Table
                headers={["項目", "計算結果"]}
                rows={[
                  ["Epinephrine IV/IO 0.02 mg/kg", `${fmt(kg * 0.02, 3)} mg = ${epiIv} mL`],
                  ["IV/IO 可接受範圍", `${fmt(kg * 0.1)}–${fmt(kg * 0.3)} mL`],
                  ["後續可考慮 0.03 mg/kg", `${fmt(kg * 0.3)} mL`],
                  ["沖管 NS", "3 mL（不論體重）"],
                  ["Epinephrine ETT 0.1 mg/kg", `${fmt(kg * 0.1, 3)} mg = ${fmt(kg)} mL`],
                  ["ETT 可接受範圍", `${fmt(kg * 0.5)}–${fmt(kg)} mL`],
                  ["體積擴充 10 mL/kg", `${fmt(kg * 10, 1)} mL，5–10 分鐘`],
                  ["AHA/AAP 2025 參考範圍 10–20 mL/kg", `${fmt(kg * 10, 1)}–${fmt(kg * 20, 1)} mL`],
                ]}
              />
              <Text size="small" tone="tertiary">
                Epinephrine 濃度 0.1 mg/mL。IV/IO 用 1 mL 空針{epiIv > 1 ? "（此劑量超過 1 mL，請依院內方式準備）" : ""}；ETT 用 3–5 mL 空針並標示 ET ONLY。
              </Text>
            </Section>

            <Section title={`換氣與氣道（${w} 週）`}>
              <Table
                headers={["項目", "建議"]}
                rows={[
                  [<span>初始 FiO₂<NewTag /></span>, w >= 35 ? "21%" : w >= 32 ? "21–30%" : "≥30%"],
                  [<span>初始 PIP<NewTag /></span>, w >= 32 ? "25 cm H₂O（25–30）" : "20–25 cm H₂O"],
                  ["PEEP／流量", "5 cm H₂O／10 L/min"],
                  [<span>換氣速率<NewTag /></span>, "30–60 次/分"],
                  [<span>ETT 內徑<NewTag /></span>, `依體重 ${ettByWeight(g).size}；依週數 ${ettByGa(w).size}`],
                  [
                    <span>ETT 深度（上牙齦）<NewTag /></span>,
                    `依週數 ${DEPTH.find((d) => w >= d.lo && w <= d.hi)?.cm} cm；依體重 ${depthByWeight(g)}${ntlOk ? `；NTL+1 = ${fmt(ntl + 1, 1)} cm` : ""}`,
                  ],
                  ["氣管內抽吸管", ettByWeight(g).suction],
                  ["喉鏡葉片", w >= 37 ? "No. 1" : g < 1000 || w < 28 ? "No. 0（可選 No. 00）" : "No. 0"],
                  ["喉罩", w >= 34 ? (g >= 2000 ? "可考慮新生兒尺寸" : "≥34 週但 <2 kg，依裝置規格") : "<34 週，證據有限"],
                  ["保溫", w < 32 ? "塑膠袋／包巾（身體不擦乾）、帽子、保溫墊" : "擦乾、保溫台、帽子"],
                  ["緊急 UVC", "單腔 3.5F 或 5F，約 2–4 cm 至回血"],
                ]}
              />
              {ettByWeight(g) !== ettByGa(w) ? (
                <Callout tone="warning">體重與週數對應的 ETT 尺寸不同，請依臨床判斷選擇並備妥相鄰尺寸。</Callout>
              ) : null}
            </Section>
          </Grid>
        </>
      )}
    </Stack>
  );
}

/* ---------------- Recall ---------------- */

type Q = { q: string; a: string; opts: string[]; why: string; upd?: boolean };

const QS: Q[] = [
  { q: "不需立即急救的新生兒，建議延遲夾臍多久？", a: "至少 60 秒", opts: ["至少 60 秒", "30 秒", "立即夾臍", "至少 5 分鐘"], why: "第 9 版由 30–60 秒延長為至少 60 秒。", upd: true },
  { q: "哪一類新生兒不可做 intact cord milking？", a: "<28 週", opts: ["<28 週", "36 週無活力", "40 週無活力", "38 週無活力"], why: "<28 週 cord milking 與嚴重 IVH 風險增加有關。" },
  { q: "第 9 版的換氣速率是多少？", a: "30–60 次/分", opts: ["30–60 次/分", "40–60 次/分", "20–30 次/分", "60–80 次/分"], why: "由 40–60 次/分擴大為 30–60 次/分。", upd: true },
  { q: "28 週早產兒開始呼吸支持時的初始 FiO₂？", a: "≥30%", opts: ["≥30%", "21%", "21–30%", "一律 100%"], why: "<32 週初始 FiO₂ ≥30%（AHA/AAP 寫 30–100%）。", upd: true },
  { q: "33 週早產兒的初始 FiO₂？", a: "21–30%", opts: ["21–30%", "固定 21%", "≥50%", "100%"], why: "32–34 週為 21–30%。", upd: true },
  { q: "目標 SpO₂ 表從何時開始？數值多少？", a: "2 分鐘 65–70%", opts: ["2 分鐘 65–70%", "1 分鐘 60–65%", "2 分鐘 75–80%", "5 分鐘 65–70%"], why: "刪除 1 分鐘的目標。", upd: true },
  { q: "出生 5 分鐘的目標 SpO₂？", a: "80–85%", opts: ["80–85%", "70–75%", "90–95%", "75–80%"], why: "2 分鐘 65–70%，之後每分鐘加 5%，到 5 分鐘為 80–85%。" },
  { q: "足月兒建議的初始 PIP？", a: "25 cm H₂O", opts: ["25 cm H₂O", "15 cm H₂O", "20 cm H₂O", "40 cm H₂O"], why: "建議 25 cm H₂O，≥32 週可接受範圍 25–30。", upd: true },
  { q: "開始換氣後多久心跳未上升且胸部無起伏，應啟動矯正步驟？", a: "15–30 秒內", opts: ["15–30 秒內", "5 秒內", "60 秒後", "2 分鐘後"], why: "由 15 秒延長為 15–30 秒。", upd: true },
  { q: "1,100 g 新生兒的 ETT 內徑？", a: "2.5 mm", opts: ["2.5 mm", "3.0 mm", "3.5 mm", "2.0 mm 為首選"], why: "800–1,200 g 用 2.5 mm；舊版 1–2 kg 用 3.0 mm。", upd: true },
  { q: "2,100 g 新生兒的 ETT 內徑？", a: "3.0 mm", opts: ["3.0 mm", "3.5 mm", "2.5 mm", "4.0 mm"], why: "1,201–2,200 g 用 3.0 mm；舊版 >2 kg 用 3.5 mm。", upd: true },
  { q: "ETT 深度刻度應對齊哪裡？", a: "上牙齦前緣中線", opts: ["上牙齦前緣中線", "上唇", "嘴角", "下唇"], why: "由 tip-to-lip 改為 tip-to-gum。", upd: true },
  { q: "30 週新生兒的 ETT 深度？", a: "7.0 cm", opts: ["7.0 cm", "6.0 cm", "8.0 cm", "9.0 cm"], why: "30–32 週為 7.0 cm。" },
  { q: "何時開始胸外按壓？", a: "有效換氣 30 秒後 HR 仍 <60", opts: ["有效換氣 30 秒後 HR 仍 <60", "出生時 HR <100", "初始步驟後 HR <60 立即開始", "SpO₂ <60%"], why: "必須先確認胸部有起伏的有效換氣 30 秒，最好經替代氣道。" },
  { q: "胸外按壓與換氣的比例及每分鐘次數？", a: "3:1，90 次按壓 + 30 次換氣", opts: ["3:1，90 次按壓 + 30 次換氣", "15:2，100 次按壓", "30:2，120 次按壓", "5:1，100 次按壓 + 20 次換氣"], why: "每 2 秒一個 3:1 循環。" },
  { q: "2.5 kg 新生兒的 IV epinephrine 劑量？", a: "0.5 mL（0.1 mg/mL）", opts: ["0.5 mL（0.1 mg/mL）", "0.25 mL（0.1 mg/mL）", "2.5 mL（0.1 mg/mL）", "0.5 mL（1 mg/mL）"], why: "0.02 mg/kg = 0.2 mL/kg × 2.5 kg = 0.5 mL。" },
  { q: "IV epinephrine 後沖管用多少 NS？", a: "3 mL", opts: ["3 mL", "0.5 mL", "1 mL/kg", "不需沖管"], why: "不論體重皆用 3 mL NS。" },
  { q: "ETT epinephrine 的建議劑量？", a: "0.1 mg/kg（1 mL/kg）", opts: ["0.1 mg/kg（1 mL/kg）", "0.02 mg/kg（0.2 mL/kg）", "0.01 mg/kg（0.1 mL/kg）", "1 mg/kg"], why: "範圍 0.05–0.1 mg/kg，不沖管。" },
  { q: "ETT epinephrine 無效，1 分鐘後 UVC 放好，下一步？", a: "立即給 IV epinephrine", opts: ["立即給 IV epinephrine", "等到滿 3 分鐘再給", "再給一次 ETT 劑量", "改給 sodium bicarbonate"], why: "AHA/AAP 2025：取得血管通路後立即給藥，不受給藥間隔限制。" },
  { q: "3 kg 新生兒的體積擴充量？", a: "30 mL，5–10 分鐘", opts: ["30 mL，5–10 分鐘", "60 mL，快速推注", "15 mL，30 分鐘", "90 mL，5 分鐘"], why: "NRP 為 10 mL/kg，5–10 分鐘給完。" },
  { q: "Preductal SpO₂ 探頭放在哪裡？", a: "右手或右手腕", opts: ["右手或右手腕", "左手", "右腳", "左腳"], why: "右手反映供應心臟與腦部的血氧。" },
  { q: "喉罩可作為初始換氣裝置的適用週數（AHA/AAP 2025）？", a: "≥34 週", opts: ["≥34 週", "≥28 週", "≥24 週", "任何週數"], why: "AHA/AAP 2025 限 ≥34+0 週。", upd: true },
  { q: "新生兒體溫目標？", a: "36.5–37.5 °C", opts: ["36.5–37.5 °C", "35.5–36.5 °C", "37.5–38.5 °C", "34–35 °C"], why: "避免 <36 °C 低體溫與 >38 °C 高體溫。" },
  { q: "胎便染色羊水且無活力的新生兒，首要處置？", a: "初始步驟，需要時開始 PPV", opts: ["初始步驟，需要時開始 PPV", "常規插管抽吸胎便", "先給 epinephrine", "延後 2 分鐘再評估"], why: "不建議常規氣管內抽吸；只有氣道阻塞時才插管抽吸。" },
  { q: "PEEP 的初始設定？", a: "5 cm H₂O", opts: ["5 cm H₂O", "0 cm H₂O", "10 cm H₂O", "15 cm H₂O"], why: "PEEP 維持 5 cm H₂O。" },
  { q: "胸外按壓者建議多久輪替？", a: "每 2–5 分鐘", opts: ["每 2–5 分鐘", "每 30 秒", "每 10 分鐘", "不需輪替"], why: "AHA/AAP 2025 新增，於評估心跳時換手。", upd: true },
];

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Recall() {
  const [mode, setMode] = useStoredState<"quiz" | "cards">("recall.mode", "quiz", (v) => v === "quiz" || v === "cards");
  const [onlyUpd, setOnlyUpd] = useStoredState("recall.onlyUpd", false);
  const pool = QS.map((q, i) => ({ ...q, i })).filter((q) => !onlyUpd || q.upd);
  return (
    <Stack gap={16}>
      <H2>主動回想</H2>
      <Row gap={6} wrap>
        <Pill active={mode === "quiz"} onClick={() => setMode("quiz")}>選擇題測驗</Pill>
        <Pill active={mode === "cards"} onClick={() => setMode("cards")}>閃卡</Pill>
        <Pill active={onlyUpd} onClick={() => setOnlyUpd(!onlyUpd)}>只看更新內容</Pill>
      </Row>
      {mode === "quiz" ? <Quiz key={`q${onlyUpd}`} pool={pool} /> : <Cards key={`c${onlyUpd}`} pool={pool} />}
    </Stack>
  );
}

type PQ = Q & { i: number };

function Option({ label, state, onClick }: { label: string; state: "idle" | "right" | "wrong" | "dim"; onClick: () => void }) {
  const t = useTheme();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state !== "idle"}
      style={{
        textAlign: "left",
        padding: "10px 12px",
        borderRadius: 6,
        fontSize: 14,
        fontFamily: "inherit",
        cursor: state === "idle" ? "pointer" : "default",
        color: state === "dim" ? t.text.tertiary : t.text.primary,
        background: state === "right" ? t.diff.insertedLine : state === "wrong" ? t.diff.removedLine : t.bg.editor,
        border: `1px solid ${state === "right" ? t.diff.stripAdded : state === "wrong" ? t.diff.stripRemoved : t.stroke.secondary}`,
      }}
    >
      {label}
    </button>
  );
}

function Quiz({ pool }: { pool: PQ[] }) {
  const [order, setOrder] = useState(() => shuffle(pool));
  const [n, setN] = useState(0);
  const [opts, setOpts] = useState(() => shuffle(order[0].opts));
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<PQ[]>([]);
  const [best, setBest] = useStoredState<Record<string, number>>("quiz.best", {}, isNumberRecord);

  const restart = (list: PQ[]) => {
    const o = shuffle(list);
    setOrder(o);
    setN(0);
    setOpts(shuffle(o[0].opts));
    setPick(null);
    setScore(0);
    setMissed([]);
  };

  if (n >= order.length) {
    const key = String(pool.length);
    return (
      <Stack gap={12}>
        <Stat value={`${score} / ${order.length}`} label="本次答對" tone={score === order.length ? "success" : "info"} />
        {best[key] !== undefined ? <Text size="small" tone="tertiary">這組題目最佳紀錄：{best[key]} / {pool.length}</Text> : null}
        {missed.length ? (
          <Table headers={["需再複習", "正確答案"]} rows={missed.map((m) => [m.q, m.a])} />
        ) : null}
        <Row gap={8}>
          <Button variant="primary" onClick={() => restart(pool)}>重新測驗</Button>
          {missed.length ? <Button variant="secondary" onClick={() => restart(missed)}>只練錯題</Button> : null}
        </Row>
      </Stack>
    );
  }

  const q = order[n];
  const next = () => {
    const nn = n + 1;
    if (nn >= order.length && order.length === pool.length) {
      const key = String(pool.length);
      setBest((b) => ({ ...b, [key]: Math.max(b[key] ?? 0, score) }));
    }
    setN(nn);
    setPick(null);
    if (nn < order.length) setOpts(shuffle(order[nn].opts));
  };

  return (
    <Card>
      <CardHeader trailing={<Text size="small" tone="tertiary">答對 {score}</Text>}>
        第 {n + 1} / {order.length} 題
      </CardHeader>
      <CardBody>
        <Stack gap={12}>
          <H3>
            {q.q}
            {q.upd ? <NewTag /> : null}
          </H3>
          <Stack gap={6}>
            {opts.map((o) => (
              <Option
                key={o}
                label={o}
                state={pick === null ? "idle" : o === q.a ? "right" : o === pick ? "wrong" : "dim"}
                onClick={() => {
                  setPick(o);
                  if (o === q.a) setScore(score + 1);
                  else setMissed([...missed, q]);
                }}
              />
            ))}
          </Stack>
          {pick !== null ? (
            <>
              <Callout tone={pick === q.a ? "success" : "danger"} title={pick === q.a ? "正確" : `正確答案：${q.a}`}>
                {q.why}
              </Callout>
              <Row>
                <Button variant="primary" onClick={next}>{n + 1 === order.length ? "看結果" : "下一題"}</Button>
              </Row>
            </>
          ) : null}
        </Stack>
      </CardBody>
    </Card>
  );
}

function Cards({ pool }: { pool: PQ[] }) {
  const t = useTheme();
  const [known, setKnown] = useStoredState<number[]>("cards.known", [], isNumberArray);
  const [n, setN] = useState(0);
  const [flip, setFlip] = useState(false);
  const [hideKnown, setHideKnown] = useState(false);
  const deck = hideKnown ? pool.filter((p) => !known.includes(p.i)) : pool;
  const knownCount = pool.filter((p) => known.includes(p.i)).length;
  const idx = deck.length ? n % deck.length : 0;
  const c = deck[idx];
  const go = (d: number) => {
    setFlip(false);
    setN((idx + d + deck.length) % deck.length);
  };
  return (
    <Stack gap={12}>
      <Row gap={8} align="center" wrap>
        <Text size="small" tone="secondary">已記住 {knownCount} / {pool.length}</Text>
        <Pill size="sm" active={hideKnown} onClick={() => { setHideKnown(!hideKnown); setN(0); setFlip(false); }}>隱藏已記住</Pill>
        {knownCount ? <Pill size="sm" onClick={() => { setKnown([]); setN(0); setFlip(false); }}>重設進度</Pill> : null}
      </Row>
      {c ? (
        <>
          <button
            type="button"
            onClick={() => setFlip(!flip)}
            style={{
              minHeight: 170,
              padding: 20,
              borderRadius: 8,
              border: `1px solid ${t.stroke.secondary}`,
              background: flip ? t.fill.tertiary : t.bg.editor,
              color: t.text.primary,
              fontFamily: "inherit",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 10,
              textAlign: "center",
            }}
          >
            <Text as="span" size="small" tone="tertiary">{idx + 1} / {deck.length}{c.upd ? <NewTag /> : null}</Text>
            <span style={{ fontSize: 16, fontWeight: 600 }}>{flip ? c.a : c.q}</span>
            <Text as="span" size="small" tone="secondary">{flip ? c.why : "點一下看答案"}</Text>
          </button>
          <Row gap={8} wrap>
            <Button variant="ghost" onClick={() => go(-1)}>上一張</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setKnown(known.filter((k) => k !== c.i));
                go(1);
              }}
            >
              還不熟
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!known.includes(c.i)) setKnown([...known, c.i]);
                setFlip(false);
                if (!hideKnown) setN((idx + 1) % deck.length);
              }}
            >
              記住了
            </Button>
          </Row>
        </>
      ) : (
        <Callout tone="success">這組閃卡都已記住。</Callout>
      )}
    </Stack>
  );
}

/* ---------------- Cases ---------------- */

type CaseStep = { text: string; opts: string[]; a: number; why: string };
type Case = { title: string; intro: string; steps: CaseStep[] };

const CASES: Case[] = [
  {
    title: "案例 1：足月兒出生後無力",
    intro: "39 週，預估 3.2 kg。產程中胎心音減速，羊水清澈。出生時肌肉張力差、沒有哭。",
    steps: [
      { text: "刺激後仍無活力，臍帶尚未夾住。下列哪項符合第 9 版？", opts: ["可考慮 intact cord milking 作為提早夾臍的替代", "必須等滿 3 分鐘才能夾臍", "常規先抽吸口鼻"], a: 0, why: "35–42 週刺激後仍無活力者，intact cord milking 可作為提早夾臍的替代。需要換氣時仍應在 60 秒內開始。" },
      { text: "初始步驟後仍 apnea，HR 80。換氣設定？", opts: ["FiO₂ 100%，PIP 20", "FiO₂ 21%，PIP 25，PEEP 5，30–60 次/分", "FiO₂ 30%，PIP 20，40–60 次/分"], a: 1, why: "≥35 週從 21% 開始，初始 PIP 25 cm H₂O，速率 30–60 次/分。" },
      { text: "20 秒後 HR 仍 80，胸部沒有起伏。下一步？", opts: ["開始胸外按壓", "執行換氣矯正步驟並接 ECG", "把 FiO₂ 調到 100% 再等 1 分鐘"], a: 1, why: "15–30 秒內心跳未上升且無胸部起伏，應做 MR SOPA。提高氧氣無法解決換氣無效。" },
      { text: "調整面罩與擺位後胸部起伏，HR 升到 130，開始自主呼吸。出生 3 分鐘 SpO₂ 72%。", opts: ["立即給 100% O₂", "符合目標，持續觀察", "立刻插管"], a: 1, why: "3 分鐘目標為 70–75%。" },
    ],
  },
  {
    title: "案例 2：27 週極早產兒",
    intro: "27 週，預估 950 g。產科已完成產前類固醇。",
    steps: [
      { text: "出生後的保溫方式？", opts: ["全身擦乾後放保溫台", "身體不擦乾放入塑膠袋，戴帽並加保溫墊", "先做 cord milking 再保溫"], a: 1, why: "<32 週使用塑膠袋／包巾。<28 週不可 cord milking。" },
      { text: "呼吸微弱、HR 90，開始換氣的設定？", opts: ["FiO₂ ≥30%，PIP 20–25，PEEP 5", "FiO₂ 21%，PIP 30", "FiO₂ 100%，sustained inflation 10 秒"], a: 0, why: "<32 週 FiO₂ ≥30%，PIP 20–25。<28 週不應常規使用 >5 秒 sustained inflation。" },
      { text: "需要插管。ETT 尺寸與深度？", opts: ["3.0 mm，嘴唇 7 cm", "2.5 mm，上牙齦 6.5 cm", "2.5 mm，嘴唇 8 cm"], a: 1, why: "800–1,200 g 用 2.5 mm；27–29 週深度 6.5 cm，對齊上牙齦前緣中線。" },
    ],
  },
  {
    title: "案例 3：需要胸外按壓與 epinephrine",
    intro: "38 週，2.5 kg，胎盤早期剝離緊急剖腹產。出生時蒼白、無呼吸、HR 40。",
    steps: [
      { text: "面罩換氣胸部起伏不佳，下一步？", opts: ["立即胸外按壓", "矯正換氣並建立替代氣道", "先給 epinephrine"], a: 1, why: "按壓前必須先有使胸部起伏的有效換氣 30 秒。" },
      { text: "插管後有效換氣 30 秒，HR 仍 40。", opts: ["100% O₂，3:1 胸外按壓，建立 UVC", "維持 21% O₂ 繼續換氣", "只給 epinephrine 不按壓"], a: 0, why: "HR <60 且已有效換氣 30 秒，開始按壓並使用 100% O₂。" },
      { text: "按壓 60 秒後 HR 仍 40，UVC 已放好。Epinephrine？", opts: ["0.5 mL（0.1 mg/mL）IV，3 mL NS 沖管", "0.25 mL（0.1 mg/mL）IV", "2.5 mL（0.1 mg/mL）IV"], a: 0, why: "0.2 mL/kg × 2.5 kg = 0.5 mL。" },
      { text: "仍蒼白、脈搏弱、HR 50。", opts: ["NS 或 O 型 Rh 陰性血 25 mL，5–10 分鐘", "NS 100 mL 快速推注", "給 naloxone"], a: 0, why: "有失血病史與低血容積表現，給 10 mL/kg。" },
    ],
  },
  {
    title: "案例 4：呼吸費力的晚期早產兒",
    intro: "35 週，2.4 kg，剖腹產。出生後會哭，HR 140，但持續呻吟與肋間凹陷。",
    steps: [
      { text: "初始處置？", opts: ["接 SpO₂，必要時給氧並考慮 CPAP", "立即插管", "開始胸外按壓"], a: 0, why: "有自主呼吸且 HR ≥100 但呼吸費力，走 SpO₂、給氧、考慮 CPAP 的分支。AHA/AAP 指出 ≥34 週使用 CPAP 的效益尚未確立。" },
      { text: "出生 4 分鐘 SpO₂ 70%，如何解讀？", opts: ["符合目標", "低於目標 75–80%", "高於目標"], a: 1, why: "4 分鐘目標為 75–80%。" },
      { text: "之後突然 apnea、HR 70，面罩難以密合。", opts: ["可考慮喉罩", "繼續自由流量給氧", "等待 1 分鐘"], a: 0, why: "Apnea 需要換氣。≥34 週面罩換氣失敗時，喉罩是合理的替代氣道。" },
    ],
  },
  {
    title: "案例 5：胎便染色",
    intro: "41 週，3.6 kg，濃稠胎便羊水。出生時無力、呼吸微弱。",
    steps: [
      { text: "首要處置？", opts: ["常規插管抽吸胎便", "初始步驟，需要時 60 秒內開始 PPV", "先抽吸 2 分鐘"], a: 1, why: "不論羊水是否胎便染色，都不建議常規抽吸。" },
      { text: "換氣時懷疑氣道被胎便阻塞，胸部無起伏。", opts: ["可插管並抽吸氣管", "提高 FiO₂ 即可", "開始胸外按壓"], a: 0, why: "換氣時有氣管阻塞證據，插管並抽吸可能有幫助。" },
      { text: "急救後新生兒意識低下、張力差，懷疑中重度 HIE。", opts: ["評估低溫治療並監測血糖", "立即加熱到 38 °C", "不需特別追蹤"], a: 0, why: "≥36 週中重度 HIE 應依規範提供低溫治療，並及早監測血糖。" },
    ],
  },
];

function CaseView({ c }: { c: Case }) {
  const [picks, setPicks] = useState<number[]>([]);
  const done = picks.length === c.steps.length;
  const right = picks.filter((p, i) => p === c.steps[i].a).length;
  return (
    <Stack gap={14}>
      <Text tone="secondary">{c.intro}</Text>
      {c.steps.slice(0, picks.length + 1).map((s, i) => {
        const p = picks[i];
        return (
          <Stack key={i} gap={6}>
            <Text weight="semibold">{i + 1}. {s.text}</Text>
            {s.opts.map((o, j) => (
              <Option
                key={j}
                label={o}
                state={p === undefined ? "idle" : j === s.a ? "right" : j === p ? "wrong" : "dim"}
                onClick={() => setPicks([...picks, j])}
              />
            ))}
            {p !== undefined ? <Text size="small" tone="secondary">{p === s.a ? "正確。" : "再想想。"}{s.why}</Text> : null}
          </Stack>
        );
      })}
      {done ? (
        <Row gap={10} align="center">
          <Text weight="semibold">完成：{right} / {c.steps.length}</Text>
          <Button variant="secondary" onClick={() => setPicks([])}>重做</Button>
        </Row>
      ) : null}
    </Stack>
  );
}

function Cases() {
  const [i, setI] = useState(0);
  return (
    <Stack gap={16}>
      <H2>情境練習</H2>
      <Row gap={6} wrap>
        {CASES.map((c, k) => (
          <Pill key={k} active={i === k} onClick={() => setI(k)}>{c.title}</Pill>
        ))}
      </Row>
      <Card>
        <CardHeader>{CASES[i].title}</CardHeader>
        <CardBody>
          <CaseView key={i} c={CASES[i]} />
        </CardBody>
      </Card>
    </Stack>
  );
}

/* ---------------- Sources ---------------- */

const SOURCES: [string, string][] = [
  ["AHA/AAP 2025 Part 5: Neonatal Resuscitation", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/neonatal-resuscitation"],
  ["Circulation 全文（Lee et al., 2025）", "https://www.ahajournals.org/doi/full/10.1161/CIR.0000000000001367"],
  ["2025 Neonatal Resuscitation Algorithm（PDF）", "https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/1-2-Algorithm-Neonatal-Resuscitation-250129.pdf"],
  ["Highlights of the 2025 AHA Guidelines（PDF）", "https://www.heart.org/-/media/CPR-Files/2025-documents-for-cpr-heart-edits-posting/Resuscitation-Science/252500_Hghlghts_2025ECCGuidelines.pdf"],
  ["AAP NRP 9th Edition Practice Changes（PDF）", "https://downloads.aap.org/DOICH/NRP%209th%20Edition%20Science%20Changes%20Table.pdf"],
  ["AAP NRP 9th Edition FAQ", "https://www.aap.org/en/pedialink/neonatal-resuscitation-program/nrp-frequently-asked-questions/nrp-new-initiatives--9th-edition/"],
  ["AAP NRP Skills Videos", "https://www.aap.org/en/pedialink/neonatal-resuscitation-program/nrp-skills-videos/"],
  ["2026 ILCOR CoSTR Summary", "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001473"],
  ["台灣新生兒科醫學會：NRP 第九版講義上線公告", "https://www.tsn-neonatology.com/content.aspx?id=559&pid=2"],
  ["台灣新生兒科醫學會 NRP 流程圖 2026.01（PDF）", "https://www.tsn-neonatology.com/retrieve/filedownload/20260724161336.pdf"],
  ["台灣新生兒科醫學會 NRP 專區", "https://www.tsn-neonatology.com/download_list.aspx?Kind=%E6%96%B0%E7%94%9F%E5%85%92%E9%AB%98%E7%B4%9A%E6%80%A5%E6%95%91%E6%95%91%E5%91%BD%E8%A1%93%20NRP"],
  ["臺灣兒科醫學會：NRP 第九版課程", "https://www.pediatr.org.tw/event/content.php?id=21157"],
  ["Canadian Paediatric Society NRP 9th Edition 變更（PDF）", "https://cps.ca/uploads/nrp/NRP_9Ed_CDN_Practice_Changes_2026_07_EN.pdf"],
  ["Perinatal Services BC NRP 9th Edition Practice Resource（PDF）", "https://cms.psbchealthhub.ca/sites/default/files/2023-11/NRP_Practice_Resource1.pdf"],
];

function Sources() {
  return (
    <Stack gap={16}>
      <H2>來源與說明</H2>
      <Bullets items={SOURCES.map(([l, h]) => <Link href={h}>{l}</Link>)} />
      <CollapsibleSection title="資料限制" defaultOpen>
        <Bullets
          items={[
            "NRP 第 9 版教科書與台灣第九版講義為付費資料，未能逐頁核對。主要數值取自 AHA/AAP 指引、AAP 變更表與台灣流程圖。",
            "體積擴充 10 mL/kg、PEEP、抽吸壓力與部分裝備規格來自引用第 9 版的教學資料。",
            "面罩換氣最高壓力的週數分界，各來源寫法不一。",
            "ACORD 名稱見於加拿大兒科醫學會第 9 版教材；台灣 Megacode 評估表使用 CARDIO。",
            "查核日期：2026-12-28。",
          ]}
        />
      </CollapsibleSection>
    </Stack>
  );
}

/* ---------------- App ---------------- */

const TABS = [
  ["updates", "最新更新"],
  ["ref", "值班速查"],
  ["calc", "計算器"],
  ["recall", "測驗與閃卡"],
  ["cases", "情境練習"],
  ["sources", "來源"],
] as const;

export default function NrpReview() {
  const t = useTheme();
  const [stored, setTab] = useStoredState<string>("tab", "updates");
  const tab = TABS.some(([k]) => k === stored) ? stored : "updates";
  return (
    <main className="app" style={{ color: t.text.primary }}>
      <Stack gap={18}>
        <Stack gap={4}>
          <H1>NRP 新生兒急救複習</H1>
          <Text tone="secondary">依據 AHA/AAP 2025 指引與 NRP 第 9 版，對照台灣新生兒科醫學會 2026 年教材</Text>
        </Stack>
        <Row gap={6} wrap>
          {TABS.map(([k, l]) => (
            <Pill key={k} active={tab === k} onClick={() => setTab(k)}>{l}</Pill>
          ))}
        </Row>
        {tab === "ref" ? (
          <div style={{ borderLeft: `3px solid ${t.accent.primary}`, padding: "6px 12px" }}>
            <Text size="small">
              <Text as="span" size="small" weight="semibold">第 9 版速記：</Text>
              延遲夾臍 ≥60 秒；換氣 30–60 次/分；PIP 25；&lt;32 週 FiO₂ ≥30%；SpO₂ 表從 2 分鐘起；≤1,200 g 用 2.5 ETT；深度對齊上牙齦。{" "}
              <button type="button" className="linklike" onClick={() => setTab("updates")}>查看全部更新</button>
            </Text>
          </div>
        ) : null}
        {tab === "updates" ? <Updates /> : null}
        {tab === "ref" ? <Reference /> : null}
        {tab === "calc" ? <Calculator /> : null}
        {tab === "recall" ? <Recall /> : null}
        {tab === "cases" ? <Cases /> : null}
        {tab === "sources" ? <Sources /> : null}
        <Divider />
        <Text size="small" tone="tertiary">
          本工具僅供學習複習。臨床處置以所屬醫院的規範與流程為準，給藥前請再次核對體重、濃度與劑量。
        </Text>
      </Stack>
    </main>
  );
}
