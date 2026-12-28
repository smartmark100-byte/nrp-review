import { useEffect, useState } from "react";
import { H3, Link, Stack, Text, useTheme } from "./ui";
import { SRC, type SrcKey } from "./clinical";

export type Node = Parameters<typeof Stack>[0]["children"];

export const TWO_COL = "repeat(auto-fit, minmax(300px, 1fr))";

export function NewTag({ old }: { old?: string }) {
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

export function U({ children, old }: { children: Node; old: string }) {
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

export function Bullets({ items }: { items: Node[] }) {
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

export function Section({ title, tag, children }: { title: string; tag?: boolean; children: Node }) {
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

export function Option({ label, state, onClick }: { label: string; state: "idle" | "right" | "wrong" | "dim"; onClick: () => void }) {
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

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


export function Cites({ keys }: { keys: SrcKey[] }) {
  return (
    <Text size="small" tone="tertiary">
      來源：
      {keys.map((k, i) => (
        <span key={k}>
          {i ? "、" : ""}
          <Link href={SRC[k][1]}>{SRC[k][0]}</Link>
        </span>
      ))}
    </Text>
  );
}

export function useNow(active = true, ms = 500) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [active, ms]);
  return now;
}

export function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div style={{ width: `${max ? (100 * value) / max : 0}%` }} />
    </div>
  );
}
