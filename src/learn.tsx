import { useEffect } from "react";
import { QS, type Topic } from "./bank";
import type { SrcKey } from "./clinical";
import { Bar, Bullets, Cites, NewTag, Option, Section, shuffle, useNow } from "./common";
import { GAPS, record, resetSrs, srsLists, useSrs } from "./srs";
import { Button, Callout, Card, CardBody, CardHeader, Grid, H2, H3, Pill, Row, Stack, Stat, Text, isNumberRecord, useState, useStoredState } from "./ui";

type Mod = { id: string; block: string; title: string; min: number; topic?: Topic; points?: string[]; src?: SrcKey[]; go?: [string, string] };

const MODS: Mod[] = [
  { id: "prep", block: "第一段：出生前後", title: "產前準備與裝備", min: 15, topic: "prep", src: ["aha", "equip", "mega"], points: [
    "產前四問：週數、羊水是否清澈、其他危險因子、臍帶處置計畫。",
    "每次生產至少 1 位專責照顧新生兒的人員；高風險生產先做團隊簡報。",
    "裝備：保溫台、抽吸 80–100 mmHg、流量 10 L/min、T-piece 加自充氣甦醒球備援、SpO₂、ECG、插管與 UVC 用品。",
  ] },
  { id: "cord", block: "第一段：出生前後", title: "臍帶處置", min: 10, topic: "cord", src: ["aha", "aap"], points: [
    "不需立即急救者延遲夾臍至少 60 秒。",
    "35–42 週刺激後仍無活力：可考慮 intact cord milking。",
    "28–34 週無活力者不建議常規使用；<28 週不可做。",
  ] },
  { id: "init", block: "第一段：出生前後", title: "快速評估與初始步驟", min: 15, topic: "init", src: ["alg", "aha", "mega"], points: [
    "足月？張力好？呼吸或哭泣？皆是則肌膚接觸與常規照護。",
    "否則保暖、擦乾、擺位，必要時刺激並清理氣道。",
    "體溫 36.5–37.5 °C；不常規抽吸，需要時先口後鼻。",
  ] },
  { id: "vent", block: "第二段：換氣與氧氣", title: "正壓換氣與 MR SOPA", min: 30, topic: "vent", src: ["aha", "aap", "psbc"], points: [
    "Apnea、gasping 或 HR <100，出生 60 秒內開始換氣。",
    "30–60 次/分，吸氣 0.5–1 秒；PIP 25（≥32 週 25–30，<32 週 20–25），PEEP 5。",
    "15–30 秒內 HR 未升且胸部無起伏：做 MR SOPA，順序可依情況調整。",
    "胸部起伏後持續有效換氣 30 秒再評估。",
  ] },
  { id: "o2", block: "第二段：換氣與氧氣", title: "氧氣與目標 SpO₂", min: 20, topic: "o2", src: ["aha", "aap", "tw"], points: [
    "初始 FiO₂：≥35 週 21%，32–34 週 21–30%，<32 週 ≥30%。",
    "右手 SpO₂ 目標：2 分 65–70、3 分 70–75、4 分 75–80、5 分 80–85、10 分 85–95%。",
    "有自主呼吸但費力或持續發紺：SpO₂、必要時給氧、考慮 CPAP。",
  ] },
  { id: "airway", block: "第二段：換氣與氧氣", title: "插管與喉罩", min: 25, topic: "airway", src: ["aap", "tw", "aha", "mega"], points: [
    "ETT：≤1,200 g 2.5（<800 g 可選 2.0），1,201–2,200 g 3.0，>2,200 g 3.5。",
    "深度對齊上牙齦前緣中線；也可用 NTL + 1 cm。",
    "≥34 週可用喉罩作為初始或替代氣道。插管後突然惡化想 DOPE。",
  ] },
  { id: "cc", block: "第三段：進階急救", title: "胸外按壓", min: 20, topic: "cc", src: ["aha", "alg"], points: [
    "有效換氣 30 秒後 HR 仍 <60 才開始。",
    "3:1（90 次按壓 + 30 次換氣／分），100% O₂，ECG 監測。",
    "雙拇指環抱、胸骨下 1/3、深度 1/3 前後徑；60 秒後評估，HR ≥60 停止。",
  ] },
  { id: "meds", block: "第三段：進階急救", title: "藥物、輸液與血管通路", min: 25, topic: "meds", src: ["aha", "tw", "psbc"], points: [
    "Epinephrine 0.1 mg/mL：IV/IO 0.2 mL/kg，3 mL NS 沖管，每 3–5 分鐘。",
    "建立通路期間可用 ETT 1 mL/kg，不沖管；無效時一有通路立即給 IV。",
    "UVC 優先，IO 為替代。低血容積給 10 mL/kg，5–10 分鐘。",
  ] },
  { id: "preterm", block: "第四段：特殊族群與後續", title: "早產兒", min: 15, topic: "preterm", src: ["aha", "psbc", "mega"], points: [
    "<32 週身體不擦乾放入塑膠袋，戴帽並加保溫墊。",
    "<32 週 FiO₂ ≥30%，PIP 20–25；<28 週不常規使用 sustained inflation。",
    "有自主呼吸的早產兒可優先使用 CPAP。",
  ] },
  { id: "special", block: "第四段：特殊族群與後續", title: "特殊情況", min: 15, topic: "special", src: ["aha", "cps", "cdh", "ilcor"], points: [
    "胎便染色不常規插管抽吸；有阻塞證據才插管抽吸。",
    "鴉片類藥物暴露造成呼吸抑制：以 PPV 支持，不給 naloxone。",
    "已知嚴重 CDH：避免面罩換氣，儘早插管並放胃管減壓。",
    "ECG 有心跳但聽不到或摸不到：考慮 PEA。",
  ] },
  { id: "post", block: "第四段：特殊族群與後續", title: "急救後照護與倫理", min: 15, topic: "post", src: ["aha"], points: [
    "密切監測並及早測血糖；意外低體溫需回溫。",
    "≥36 週中重度 HIE 評估低溫治療（6 小時內開始，33.5–34.5 °C，72 小時）。",
    "所有步驟完成後約 20 分鐘仍無心跳，可討論停止急救。",
  ] },
  { id: "updates", block: "第五段：整合演練", title: "複習第 9 版更新", min: 15, go: ["updates", "前往最新更新"] },
  { id: "calc", block: "第五段：整合演練", title: "練習劑量計算器", min: 10, go: ["calc", "前往計算器"] },
  { id: "sim", block: "第五段：整合演練", title: "完成 Megacode 模擬", min: 30, go: ["sim", "前往模擬演練"] },
  { id: "final", block: "第五段：整合演練", title: "總測驗 30 題", min: 30 },
];

const idxOf = (t: Topic) => QS.map((q, i) => (q.topic === t ? i : -1)).filter((i) => i >= 0);

function Drill({ ids, onDone, label }: { ids: number[]; onDone: (score: number, total: number) => void; label: string }) {
  const [order] = useState(() => shuffle(ids));
  const [n, setN] = useState(0);
  const [opts, setOpts] = useState(() => shuffle(QS[order[0]].opts));
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const i = order[n];
  const q = QS[i];
  const next = () => {
    if (n + 1 >= order.length) return onDone(score, order.length);
    setN(n + 1);
    setPick(null);
    setOpts(shuffle(QS[order[n + 1]].opts));
  };
  return (
    <Stack gap={10}>
      <Text size="small" tone="secondary">{label}：第 {n + 1} / {order.length} 題，答對 {score}</Text>
      <H3>{q.q}{q.upd ? <NewTag /> : null}</H3>
      <Stack gap={6}>
        {opts.map((o) => (
          <Option key={o} label={o} state={pick === null ? "idle" : o === q.a ? "right" : o === pick ? "wrong" : "dim"}
            onClick={() => { setPick(o); record(i, o === q.a); if (o === q.a) setScore(score + 1); }} />
        ))}
      </Stack>
      {pick !== null ? (
        <>
          <Callout tone={pick === q.a ? "success" : "danger"} title={pick === q.a ? "正確" : `正確答案：${q.a}`}>
            {q.why}{pick === q.a ? "" : `（已加入錯題複習，${GAPS[0]} 分鐘後再出現）`}
          </Callout>
          <Row><Button variant="primary" onClick={next}>{n + 1 === order.length ? "完成" : "下一題"}</Button></Row>
        </>
      ) : null}
    </Stack>
  );
}

function Review() {
  const srs = useSrs();
  const now = useNow(true, 15000);
  const { active, due, mastered } = srsLists(srs, now);
  const [run, setRun] = useState<number[] | null>(null);
  const [msg, setMsg] = useState("");
  const nextIn = active.length ? Math.max(1, Math.ceil((active[0].due - now) / 60000)) : 0;
  return (
    <Card>
      <CardHeader trailing={<Text size="small" tone="tertiary">已掌握 {mastered}</Text>}>錯題間隔複習</CardHeader>
      <CardBody>
        {run ? (
          <Drill ids={run} label="錯題複習" onDone={(s, t) => { setRun(null); setMsg(`本次複習答對 ${s} / ${t}`); }} />
        ) : (
          <Stack gap={8}>
            {msg ? <Callout tone="info">{msg}</Callout> : null}
            <Text size="small" tone="secondary">
              答錯的題目會在 {GAPS.join("、")} 分鐘的間隔後再次出現；到期後答對才會進入下一階段。
            </Text>
            {active.length ? (
              <Row gap={8} wrap>
                <Text weight="semibold">到期 {due.length} 題／待複習 {active.length} 題</Text>
                {due.length ? (
                  <Button variant="primary" onClick={() => setRun(due.map((d) => d.i))}>開始複習</Button>
                ) : (
                  <>
                    <Text size="small" tone="tertiary">下一題約 {nextIn} 分鐘後到期</Text>
                    <Button onClick={() => setRun(active.map((d) => d.i))}>先練習一次</Button>
                  </>
                )}
                <Button variant="ghost" onClick={resetSrs}>清除錯題</Button>
              </Row>
            ) : (
              <Text size="small" tone="tertiary">目前沒有待複習的錯題。</Text>
            )}
          </Stack>
        )}
      </CardBody>
    </Card>
  );
}

export function Learn({ go }: { go: (tab: string) => void }) {
  const [done, setDone] = useStoredState<Record<string, number>>("learn.done", {}, isNumberRecord);
  const [open, setOpen] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<number[] | null>(null);
  const [result, setResult] = useState<string>("");
  const count = MODS.filter((m) => done[m.id] !== undefined).length;
  const total = MODS.reduce((a, m) => a + m.min, 0);
  const left = MODS.filter((m) => done[m.id] === undefined).reduce((a, m) => a + m.min, 0);
  const nextMod = MODS.find((m) => done[m.id] === undefined);
  const mod = MODS.find((m) => m.id === open);

  useEffect(() => { window.scrollTo(0, 0); }, [open]);

  const enter = (id: string | null) => { setOpen(id); setQuiz(null); setResult(""); };
  const finish = (id: string, pct: number) => setDone((d) => ({ ...d, [id]: Math.max(d[id] ?? 0, pct) }));

  if (mod) {
    const k = MODS.indexOf(mod);
    const following = MODS[k + 1];
    const ids = mod.topic ? idxOf(mod.topic) : QS.map((_, i) => i);
    const start = () => { setResult(""); setQuiz(shuffle(ids).slice(0, mod.topic ? 8 : 30)); };
    return (
      <Stack gap={14}>
        <Row><Button variant="ghost" onClick={() => enter(null)}>← 回到學習路徑</Button></Row>
        <Text size="small" tone="tertiary">{mod.block}・第 {k + 1} / {MODS.length} 單元・約 {mod.min} 分鐘</Text>
        <H2>{mod.title}</H2>
        {mod.points ? <Bullets items={mod.points} /> : null}
        {mod.src ? <Cites keys={mod.src} /> : null}
        {mod.go ? (
          <Row gap={8} wrap>
            <Button variant="primary" onClick={() => go(mod.go![0])}>{mod.go[1]}</Button>
            <Button onClick={() => { finish(mod.id, 100); enter(following?.id ?? null); }}>標記完成</Button>
          </Row>
        ) : quiz ? (
          <Card><CardBody>
            <Drill ids={quiz} label={mod.title} onDone={(s, t) => {
              const pct = Math.round((100 * s) / t);
              setQuiz(null);
              if (pct >= 80) finish(mod.id, pct);
              setResult(pct >= 80 ? `通過：${s} / ${t}（${pct}%）` : `${s} / ${t}（${pct}%），達 80% 才算通過。錯題已加入複習。`);
            }} />
          </CardBody></Card>
        ) : (
          <Stack gap={10}>
            {result ? <Callout tone={result.startsWith("通過") ? "success" : "warning"}>{result}</Callout> : null}
            <Row gap={8} wrap>
              <Button variant={done[mod.id] !== undefined ? "secondary" : "primary"} onClick={start}>
                {done[mod.id] !== undefined || result ? "再測一次" : `開始小考（${mod.topic ? Math.min(8, ids.length) : 30} 題）`}
              </Button>
              {done[mod.id] !== undefined && following ? <Button variant="primary" onClick={() => enter(following.id)}>下一單元：{following.title}</Button> : null}
            </Row>
          </Stack>
        )}
      </Stack>
    );
  }

  const blocks = [...new Set(MODS.map((m) => m.block))];
  return (
    <Stack gap={18}>
      <H2>一日學習路徑</H2>
      <Text tone="secondary">
        依序完成 {MODS.length} 個單元，總計約 {Math.round(total / 60 * 10) / 10} 小時。每個知識單元先讀重點再做小考，答對 80% 即通過。題庫共 {QS.length} 題。
      </Text>
      <Grid columns="repeat(auto-fit, minmax(130px, 1fr))" gap={12}>
        <Stat value={`${count} / ${MODS.length}`} label="已完成單元" tone="info" />
        <Stat value={`${left} 分`} label="剩餘預估時間" />
      </Grid>
      <Bar value={count} max={MODS.length} />
      {nextMod ? (
        <Row><Button variant="primary" onClick={() => enter(nextMod.id)}>{count ? "繼續" : "開始"}：{nextMod.title}</Button></Row>
      ) : (
        <Callout tone="success">一日路徑已全部完成。之後可持續做錯題複習與模擬演練。</Callout>
      )}
      <Review />
      {blocks.map((b) => (
        <Section key={b} title={b}>
          <Stack gap={6}>
            {MODS.filter((m) => m.block === b).map((m) => (
              <button key={m.id} type="button" className={`mod${done[m.id] !== undefined ? " done" : ""}`} onClick={() => enter(m.id)}>
                <span className="mod-n">{done[m.id] !== undefined ? "✓" : MODS.indexOf(m) + 1}</span>
                <span className="mod-t">{m.title}</span>
                <span className="mod-m">{done[m.id] !== undefined ? (m.go ? "完成" : `${done[m.id]}%`) : `${m.min} 分`}</span>
              </button>
            ))}
          </Stack>
        </Section>
      ))}
      {count ? <Row><Pill size="sm" onClick={() => { if (confirm("確定清除學習進度？")) setDone({}); }}>清除學習進度</Pill></Row> : null}
    </Stack>
  );
}
