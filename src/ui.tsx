import { useEffect, useState, useSyncExternalStore } from "react";
import { getSaved, saveValue, storageStatus } from "./storage";
import type { CSSProperties, ReactNode } from "react";

export { useState };
export type { CSSProperties };

const theme = {
  bg: { editor: "var(--bg)" },
  text: {
    primary: "var(--text)",
    secondary: "var(--text-2)",
    tertiary: "var(--text-3)",
    link: "var(--accent)",
    onAccent: "var(--on-accent)",
  },
  stroke: { primary: "var(--stroke)", secondary: "var(--stroke-2)" },
  fill: { tertiary: "var(--fill)" },
  accent: { primary: "var(--accent)", control: "var(--accent-solid)" },
  diff: {
    insertedLine: "var(--ok-bg)",
    removedLine: "var(--bad-bg)",
    stripAdded: "var(--ok)",
    stripRemoved: "var(--bad)",
  },
};

export function useTheme() {
  return theme;
}

export function StorageWarning() {
  const failed = useSyncExternalStore(storageStatus.subscribe, storageStatus.failed, storageStatus.failed);
  return failed ? <div role="alert"><Callout tone="warning">瀏覽器儲存失敗。新變更暫存於本頁，重新整理或關閉可能遺失，重開時請核對舊紀錄。</Callout></div> : null;
}

const PREFIX = "nrp-review:";

export const isNumberArray = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "number" && Number.isFinite(x));
export const isNumberRecord = (v: unknown) =>
  typeof v === "object" && v !== null && !Array.isArray(v) && Object.values(v).every((x) => typeof x === "number" && Number.isFinite(x));

export function useStoredState<T>(key: string, initial: T, valid: (v: unknown) => boolean = (v) => typeof v === typeof initial) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = getSaved(PREFIX + key);
      if (raw === null) return initial;
      const parsed: unknown = JSON.parse(raw);
      return valid(parsed) ? (parsed as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    saveValue(PREFIX + key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

type Box = { children?: ReactNode; style?: CSSProperties };

export function Stack({ children, gap = 8, style }: Box & { gap?: number }) {
  return <div style={{ display: "flex", flexDirection: "column", gap, minWidth: 0, ...style }}>{children}</div>;
}

const ALIGN = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" };

export function Row({
  children,
  gap = 8,
  align = "center",
  wrap,
  style,
}: Box & { gap?: number; align?: keyof typeof ALIGN; wrap?: boolean }) {
  return (
    <div style={{ display: "flex", gap, alignItems: ALIGN[align], flexWrap: wrap ? "wrap" : "nowrap", ...style }}>
      {children}
    </div>
  );
}

export function Grid({
  children,
  columns,
  gap = 12,
  align = "stretch",
  style,
}: Box & { columns: number | string; gap?: number; align?: keyof typeof ALIGN }) {
  const cols =
    typeof columns === "number"
      ? `repeat(${columns}, minmax(0, 1fr))`
      : columns.replace(/minmax\((\d+)px/g, "minmax(min($1px, 100%)");
  return <div style={{ display: "grid", gridTemplateColumns: cols, gap, alignItems: ALIGN[align], ...style }}>{children}</div>;
}

export function Divider() {
  return <hr className="divider" />;
}

export function H1({ children }: Box) {
  return <h1>{children}</h1>;
}
export function H2({ children }: Box) {
  return <h2>{children}</h2>;
}
export function H3({ children }: Box) {
  return <h3>{children}</h3>;
}

const WEIGHT = { normal: 400, medium: 500, semibold: 600, bold: 700 };

export function Text({
  children,
  tone = "primary",
  size = "body",
  as = "p",
  weight = "normal",
  style,
}: Box & {
  tone?: "primary" | "secondary" | "tertiary";
  size?: "body" | "small";
  as?: "p" | "span";
  weight?: keyof typeof WEIGHT;
}) {
  const Tag = as;
  return (
    <Tag className={`text ${size}`} style={{ color: theme.text[tone], fontWeight: WEIGHT[weight], ...style }}>
      {children}
    </Tag>
  );
}

export function Link({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function Table({ headers, rows, stacked }: { headers: ReactNode[]; rows: ReactNode[][]; stacked?: boolean }) {
  return (
    <div className="table-wrap">
      <table className={stacked ? "stacked" : undefined}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} data-label={typeof headers[j] === "string" ? (headers[j] as string) : undefined}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Card({ children }: Box) {
  return <section className="card">{children}</section>;
}
export function CardHeader({ children, trailing }: Box & { trailing?: ReactNode }) {
  return (
    <div className="card-header">
      <span>{children}</span>
      {trailing}
    </div>
  );
}
export function CardBody({ children }: Box) {
  return <div className="card-body">{children}</div>;
}

export function Button({
  children,
  variant = "secondary",
  onClick,
}: {
  children?: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  onClick?: () => void;
}) {
  return (
    <button type="button" className={`btn ${variant}`} onClick={onClick}>
      {children}
    </button>
  );
}

export function Pill({
  children,
  active,
  size = "md",
  onClick,
}: {
  children?: ReactNode;
  active?: boolean;
  size?: "sm" | "md";
  onClick?: () => void;
}) {
  return (
    <button type="button" className={`pill ${size}${active ? " active" : ""}`} aria-pressed={!!active} onClick={onClick}>
      {children}
    </button>
  );
}

export function Stat({ value, label, tone }: { value: ReactNode; label: string; tone?: string }) {
  return (
    <div className={`stat ${tone ?? ""}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function Callout({ children, tone = "info", title }: Box & { tone?: string; title?: ReactNode }) {
  return (
    <div className={`callout ${tone}`} role="status">
      {title ? <div className="callout-title">{title}</div> : null}
      <div>{children}</div>
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  style,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  style?: CSSProperties;
  label?: string;
}) {
  return (
    <input
      className="input"
      type={type}
      inputMode={type === "number" ? "decimal" : undefined}
      step={type === "number" ? "any" : undefined}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      style={style}
    />
  );
}

export function CollapsibleSection({ title, defaultOpen, children }: Box & { title: string; defaultOpen?: boolean }) {
  return (
    <details className="collapsible" open={defaultOpen}>
      <summary>{title}</summary>
      <div className="collapsible-body">{children}</div>
    </details>
  );
}
