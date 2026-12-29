import { useEffect, useRef } from "react";
import type { TouchList } from "react";
import { Button, Link, Row, Stack, Text, useState } from "./ui";

export const PDF = "https://www.tsn-neonatology.com/retrieve/filedownload/20260724161336.pdf";

const PAGES = [
  { src: "./assets/tsn-nrp-2026-01-1.jpg", label: "第 1 頁：急救流程" },
  { src: "./assets/tsn-nrp-2026-01-2.jpg", label: "第 2 頁：氣管內管與 epinephrine" },
];

const MIN = 1;
const MAX = 4;

function Viewer({ start, onClose }: { start: number; onClose: () => void }) {
  const [page, setPage] = useState(start);
  const [zoom, setZoom] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const pinch = useRef<{ d: number; z: number } | null>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const show = (n: number) => { setPage(n); setZoom(1); if (box.current) box.current.scrollTo(0, 0); };

  return (
    <div className="flow-full" role="dialog" aria-modal="true" aria-label="官方流程圖全螢幕">
      <div className="flow-bar">
        <Row gap={6} wrap>
          <Button onClick={() => show(0)} variant={page === 0 ? "primary" : "secondary"}>流程</Button>
          <Button onClick={() => show(1)} variant={page === 1 ? "primary" : "secondary"}>氣管內管</Button>
        </Row>
        <Row gap={6}>
          <button type="button" className="btn" aria-label="縮小" onClick={() => setZoom((z) => Math.max(MIN, Math.round((z - 0.5) * 10) / 10))}>−</button>
          <span className="flow-zoom">{Math.round(zoom * 100)}%</span>
          <button type="button" className="btn" aria-label="放大" onClick={() => setZoom((z) => Math.min(MAX, Math.round((z + 0.5) * 10) / 10))}>＋</button>
          <Button variant="primary" onClick={onClose}>關閉</Button>
        </Row>
      </div>
      <div
        ref={box}
        className="flow-stage"
        onTouchStart={(e) => { if (e.touches.length === 2) pinch.current = { d: dist(e.touches), z: zoom }; }}
        onTouchMove={(e) => {
          if (e.touches.length !== 2 || !pinch.current) return;
          e.preventDefault();
          const next = pinch.current.z * (dist(e.touches) / pinch.current.d);
          setZoom(Math.min(MAX, Math.max(MIN, next)));
        }}
        onTouchEnd={() => { pinch.current = null; }}
      >
        <img
          src={PAGES[page].src}
          alt={PAGES[page].label}
          draggable={false}
          style={{ width: `${zoom * 100}%` }}
        />
      </div>
      <Text size="small" tone="secondary">可雙指縮放或左右滑動。來源：台灣新生兒科醫學會 2026.01</Text>
    </div>
  );
}

export function Flowchart() {
  const [page, setPage] = useState(0);
  const [full, setFull] = useState<number | null>(null);
  return (
    <Stack gap={10}>
      <Text size="small" tone="secondary">
        台灣新生兒科醫學會新生兒急救流程圖，2026.01。第 1 頁為流程與目標 SpO₂、初始 FiO₂；第 2 頁為氣管內管與 epinephrine。
      </Text>
      <Row gap={6} wrap>
        <Button onClick={() => setPage(0)} variant={page === 0 ? "primary" : "secondary"}>第 1 頁：流程</Button>
        <Button onClick={() => setPage(1)} variant={page === 1 ? "primary" : "secondary"}>第 2 頁：氣管內管</Button>
      </Row>
      <button type="button" className="flow-open" onClick={() => setFull(page)} aria-label={`全螢幕查看${PAGES[page].label}`}>
        <img src={PAGES[page].src} alt={PAGES[page].label} width={1241} height={1749} />
        <span>點一下全螢幕放大</span>
      </button>
      <Row gap={8} wrap>
        <Button variant="primary" onClick={() => setFull(page)}>全螢幕放大</Button>
        <Link href={PDF}>開啟官方 PDF</Link>
      </Row>
      <Text size="small" tone="tertiary">
        流程圖由台灣新生兒科醫學會製作，本站僅供複習，不取代醫院規範。
        <Link href="https://www.tsn-neonatology.com/download_list.aspx?Kind=%E6%96%B0%E7%94%9F%E5%85%92%E9%AB%98%E7%B4%9A%E6%80%A5%E6%95%91%E6%95%91%E5%91%BD%E8%A1%93%20NRP">學會 NRP 專區</Link>
      </Text>
      {full !== null ? <Viewer start={full} onClose={() => setFull(null)} /> : null}
    </Stack>
  );
}
