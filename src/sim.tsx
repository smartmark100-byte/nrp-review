import { useEffect } from "react";
import { clock } from "./clinical";
import { Bar, Cites, Option, shuffle, useNow } from "./common";
import { Button, Callout, Card, CardBody, CardHeader, Grid, H2, H3, Pill, Row, Stack, Stat, Table, Text, isNumberRecord, useState, useStoredState } from "./ui";

type S = { at: number; hr: number; spo2?: number; text: string; a: string; wrong: string[]; why: string };
type Scenario = { id: string; title: string; intro: string; steps: S[] };

const s = (at: number, hr: number, text: string, a: string, wrong: string[], why: string, spo2?: number): S => ({ at, hr, text, a, wrong, why, spo2 });

const SCENARIOS: Scenario[] = [
  {
    id: "term",
    title: "足月兒完整 Megacode",
    intro: "39 週，3.0 kg。胎盤早期剝離緊急剖腹產，出生時蒼白、無力、無呼吸。",
    steps: [
      s(0, 50, "出生後立即要做什麼？", "保暖、擦乾、擺位，必要時刺激並清理氣道", ["常規插管抽吸", "等待 2 分鐘", "先給 epinephrine"], "先完成初始步驟。"),
      s(30, 50, "仍無呼吸。下一步？", "開始 PPV：FiO₂ 21%、PIP 25、PEEP 5", ["開始胸外按壓", "給自由流量氧氣", "FiO₂ 100% 並等待"], "Apnea 或 HR <100 應在 60 秒內開始換氣。"),
      s(50, 50, "換氣 20 秒，HR 未上升且胸部無起伏。", "執行 MR SOPA 並接 ECG", ["開始胸外按壓", "調高 FiO₂", "給 epinephrine"], "15–30 秒內無反應且無胸部起伏，先矯正換氣。"),
      s(80, 50, "矯正後仍無起伏，決定插管。ETT 選擇？", "3.5 mm，上牙齦 8.5 cm", ["3.0 mm，嘴唇 9 cm", "3.5 mm，嘴唇 10 cm", "2.5 mm，上牙齦 7 cm"], ">2,200 g 用 3.5 mm；38–40 週 8.5 cm。"),
      s(110, 50, "插管後胸部起伏，有效換氣 30 秒，HR 仍 50。", "100% O₂，3:1 胸外按壓，建立 UVC", ["維持 21% O₂ 繼續換氣", "只給 epinephrine", "15:2 按壓"], "有效換氣 30 秒後 HR <60 開始按壓。"),
      s(170, 50, "按壓 60 秒後 HR 仍 50，UVC 已放好。依 0.02 mg/kg、0.1 mg/mL 計算起始 IV 劑量。", "Epinephrine 0.6 mL IV，3 mL NS 沖管", ["Epinephrine 0.3 mL IV", "Epinephrine 3 mL IV", "停止按壓觀察"], "0.2 mL/kg × 3 kg = 0.6 mL。"),
      s(260, 50, "仍蒼白、脈搏弱、HR 50。", "NS 或 O 型 Rh 陰性血 30 mL，5–10 分鐘", ["NS 100 mL 快速推注", "給 naloxone", "給 sodium bicarbonate"], "懷疑低血容積給 10 mL/kg。"),
      s(420, 90, "HR 回升到 90。", "停止按壓，繼續換氣，確認血氧訊號與換氣效果，依目標調整 FiO₂", ["繼續按壓", "立即拔管", "再給一次 epinephrine"], "HR ≥60 停止按壓。此時 SpO₂ 70% 偏低，應確認訊號和換氣效果，依目標調整氧氣。", 70),
      s(600, 130, "HR 130，開始自主呼吸。後續照護？", "監測血糖與體溫，評估 HIE", ["送回嬰兒室即可", "加熱到 38.5 °C", "不需追蹤"], "進階急救後需密切監測。", 90),
    ],
  },
  {
    id: "preterm",
    title: "26 週極早產兒",
    intro: "26 週，800 g，緊急剖腹產。",
    steps: [
      s(0, 90, "出生後的保溫與臍帶處置？", "身體不擦乾放入塑膠袋，不做 cord milking", ["全身擦乾", "先做 cord milking", "關閉保溫台"], "<32 週用塑膠袋；<28 週不可 cord milking。"),
      s(30, 80, "呼吸微弱、HR 80。換氣設定？", "FiO₂ ≥30%，PIP 20–25，PEEP 5", ["FiO₂ 21%，PIP 30", "Sustained inflation 10 秒", "只給 CPAP"], "<32 週 FiO₂ ≥30%、PIP 20–25。"),
      s(60, 80, "胸部有起伏，有效換氣 30 秒後 HR 80。", "接 ECG，考慮替代氣道並持續有效換氣", ["開始胸外按壓", "給 epinephrine", "停止換氣"], "HR 60–99 時繼續改善換氣，不按壓。"),
      s(90, 80, "決定插管。", "2.5 mm，上牙齦 6.0 cm", ["3.0 mm，上牙齦 7.0 cm", "2.5 mm，嘴唇 8 cm", "3.5 mm，上牙齦 6.0 cm"], "800–1,200 g 用 2.5 mm；25–26 週 6.0 cm。"),
      s(300, 140, "HR 140，SpO₂ 98%，FiO₂ 60%。", "下調 FiO₂", ["維持 FiO₂", "調到 100%", "拔管"], "5 分鐘目標 80–85%。", 98),
    ],
  },
  {
    id: "dope",
    title: "插管後突然惡化",
    intro: "36 週，2.4 kg。已插管換氣，HR 原本 140。",
    steps: [
      s(0, 70, "HR 突然掉到 70，胸部起伏變差。", "依 DOPE 檢查移位、阻塞、氣胸、設備", ["立即給 epinephrine", "忽略並等待", "給體積擴充"], "插管後突然惡化先查 DOPE。", 60),
      s(20, 70, "CO₂ 偵測器沒有變色，管子刻度外移。", "移除 ETT，改面罩或喉罩換氣後重新插管", ["把管子再推進 3 cm", "開始胸外按壓", "調高 FiO₂ 等待"], "ETT 移位時需重新建立有效氣道。", 55),
      s(50, 70, "重新插管的尺寸與深度？", "3.5 mm，上牙齦 8.0 cm", ["3.0 mm，上牙齦 7.0 cm", "3.5 mm，嘴唇 10 cm", "2.5 mm，上牙齦 8.0 cm"], ">2,200 g 用 3.5 mm；35–37 週 8.0 cm。", 55),
      s(90, 120, "CO₂ 偵測器變色，HR 120。", "固定 ETT 並持續監測", ["立即拔管", "給 epinephrine", "停止監測"], "確認位置後固定。", 80),
    ],
  },
  {
    id: "access",
    title: "血管通路尚未建立",
    intro: "40 週，3.5 kg。已插管並胸外按壓 60 秒，UVC 仍在放置中。",
    steps: [
      s(0, 40, "需要 epinephrine。", "經 ETT 給 3.5 mL，不沖管", ["經 ETT 給 0.7 mL", "等待 UVC 5 分鐘", "經 ETT 給 3.5 mL 並沖 3 mL NS"], "ETT 劑量 1 mL/kg，不沖管。"),
      s(60, 40, "1 分鐘後 UVC 放好，HR 仍 40。", "立即 IV 給 0.7 mL，3 mL NS 沖管", ["再等 2 分鐘", "IV 給 3.5 mL", "再給一次 ETT 劑量"], "ETT 無效時取得通路後立即給 IV。"),
      s(180, 40, "右側呼吸音明顯減弱，胸部不對稱。", "考慮氣胸並依院內流程處理", ["忽略", "給 naloxone", "降低 FiO₂"], "無反應時考慮氣胸。"),
      s(300, 45, "距上次 IV epinephrine 已 4 分鐘。", "再給一次 IV epinephrine", ["不能再給", "改給 sodium bicarbonate", "停止按壓"], "每 3–5 分鐘可重複。"),
    ],
  },
];

const LIMIT = 20;

function Run({ sc, timed, onExit, onScore }: { sc: Scenario; timed: boolean; onExit: () => void; onScore: (p: number) => void }) {
  const [n, setN] = useState(0);
  const [opts, setOpts] = useState(() => shuffle([sc.steps[0].a, ...sc.steps[0].wrong]));
  const [pick, setPick] = useState<string | null>(null);
  const [start, setStart] = useState(() => Date.now());
  const [log, setLog] = useState<{ ok: boolean; sec: number; pick: string }[]>([]);
  const now = useNow(pick === null && n < sc.steps.length, 250);
  const el = Math.max(0, (now - start) / 1000);

  const answer = (o: string) => {
    if (pick !== null) return;
    const st = sc.steps[n];
    const sec = (Date.now() - start) / 1000;
    if (timed && sec >= LIMIT) o = "逾時";
    setPick(o);
    setLog((l) => [...l, { ok: o === st.a, sec, pick: o }]);
  };

  useEffect(() => {
    if (timed && pick === null && n < sc.steps.length && el >= LIMIT) answer("逾時");
  });

  if (n >= sc.steps.length) {
    const ok = log.filter((l) => l.ok).length;
    const avg = log.reduce((a, l) => a + l.sec, 0) / log.length;
    return (
      <Stack gap={12}>
        <H3>{sc.title}：結果</H3>
        <Grid columns="repeat(auto-fit, minmax(130px, 1fr))" gap={12}>
          <Stat value={`${ok} / ${log.length}`} label="正確決策" tone={ok === log.length ? "success" : "info"} />
          <Stat value={`${avg.toFixed(1)} 秒`} label="平均決策時間" />
        </Grid>
        <Table headers={["時間", "情境", "你的選擇", "正確處置"]} rows={sc.steps.map((st, i) => [
          clock(st.at), st.text,
          <span className={log[i].ok ? "ok" : "bad"}>{log[i].pick}（{log[i].sec.toFixed(1)} 秒）</span>,
          log[i].ok ? "—" : `${st.a}。${st.why}`,
        ])} />
        <Row><Button variant="primary" onClick={onExit}>回到模擬列表</Button></Row>
      </Stack>
    );
  }

  const st = sc.steps[n];
  const next = () => {
    const k = n + 1;
    if (k >= sc.steps.length) onScore(Math.round((100 * log.filter((l) => l.ok).length) / log.length));
    else setOpts(shuffle([sc.steps[k].a, ...sc.steps[k].wrong]));
    setN(k);
    setPick(null);
    setStart(Date.now());
  };
  const remain = Math.max(0, LIMIT - el);
  return (
    <Card>
      <CardHeader trailing={<Text size="small" tone="tertiary">{n + 1} / {sc.steps.length}</Text>}>{sc.title}</CardHeader>
      <CardBody>
        <Stack gap={12}>
          <div className="vitals">
            <div><span>劇本時間</span><b>{clock(st.at)}</b></div>
            <div><span>作答耗時</span><b>{clock(pick === null ? el : log[n].sec)}</b></div>
            <div><span>HR</span><b className={st.hr < 60 ? "bad" : st.hr < 100 ? "warn" : "ok"}>{st.hr}</b></div>
            {st.spo2 !== undefined ? <div><span>SpO₂</span><b>{st.spo2}%</b></div> : null}
            {timed ? <div><span>決策倒數</span><b className={remain < 6 ? "bad" : ""}>{pick === null ? Math.ceil(remain) : "–"}</b></div> : null}
          </div>
          {timed && pick === null ? <Bar value={remain} max={LIMIT} /> : null}
          <H3>{st.text}</H3>
          <Stack gap={6}>
            {opts.map((o) => (
              <Option key={o} label={o} onClick={() => answer(o)}
                state={pick === null ? "idle" : o === st.a ? "right" : o === pick ? "wrong" : "dim"} />
            ))}
          </Stack>
          {pick !== null ? (
            <>
              <Callout tone={pick === st.a ? "success" : "danger"} title={pick === st.a ? "正確" : pick === "逾時" ? "逾時未決策" : "處置不正確"}>{st.why}</Callout>
              <Row><Button variant="primary" onClick={next}>{n + 1 === sc.steps.length ? "看結果" : "繼續"}</Button></Row>
            </>
          ) : null}
        </Stack>
      </CardBody>
    </Card>
  );
}

export function Sim() {
  const [id, setId] = useState<string | null>(null);
  const [timed, setTimed] = useStoredState("sim.timed", true);
  const [best, setBest] = useStoredState<Record<string, number>>("sim.best", {}, isNumberRecord);
  const sc = SCENARIOS.find((x) => x.id === id);
  return (
    <Stack gap={16}>
      <H2>Megacode 模擬演練</H2>
      {sc ? (
        <>
          <Text tone="secondary">{sc.intro}</Text>
          <Run key={sc.id} sc={sc} timed={timed} onExit={() => setId(null)} onScore={(p) => setBest((b) => ({ ...b, [sc.id]: Math.max(b[sc.id] ?? 0, p) }))} />
          <Row><Button variant="ghost" onClick={() => setId(null)}>離開模擬</Button></Row>
        </>
      ) : (
        <>
          <Text tone="secondary">依情境時間逐步做決策。限時模式下每一步有 {LIMIT} 秒。</Text>
          <Row><Pill active={timed} onClick={() => setTimed(!timed)}>限時模式：{timed ? "開" : "關"}</Pill></Row>
          <Grid columns="repeat(auto-fit, minmax(260px, 1fr))" gap={12}>
            {SCENARIOS.map((x) => (
              <Card key={x.id}>
                <CardHeader trailing={best[x.id] !== undefined ? <Text size="small" tone="tertiary">最佳 {best[x.id]}%</Text> : null}>{x.title}</CardHeader>
                <CardBody>
                  <Stack gap={10}>
                    <Text size="small" tone="secondary">{x.intro}</Text>
                    <Row><Button variant="primary" onClick={() => setId(x.id)}>開始演練（{x.steps.length} 步）</Button></Row>
                  </Stack>
                </CardBody>
              </Card>
            ))}
          </Grid>
          <Cites keys={["aha", "alg", "tw", "mega", "aap"]} />
        </>
      )}
    </Stack>
  );
}
