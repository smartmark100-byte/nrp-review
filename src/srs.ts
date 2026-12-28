import { useSyncExternalStore } from "react";
import { QS } from "./bank";

export type Item = { box: number; due: number; miss: number };
type Store = Record<string, Item>;

const KEY = "nrp-review:srs";
const MIN = 60_000;
// Same-day spacing: 5 min, 20 min, 1 h, 3 h, then mastered.
export const GAPS = [5, 20, 60, 180];
export const MASTERED = GAPS.length;

function load(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const out: Store = {};
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw as Record<string, Item>)) {
        const i = Number(k);
        if (Number.isInteger(i) && QS[i] && v && [v.box, v.due, v.miss].every((n) => typeof n === "number" && Number.isFinite(n))) out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

let state = load();
const subs = new Set<() => void>();
function save(next: Store) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}

export function useSrs() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
  );
}

export function record(i: number, ok: boolean) {
  const cur = state[i];
  const now = Date.now();
  if (!ok) {
    save({ ...state, [i]: { box: 0, due: now + GAPS[0] * MIN, miss: (cur?.miss ?? 0) + 1 } });
    return;
  }
  if (!cur || cur.box >= MASTERED || now < cur.due) return;
  const box = cur.box + 1;
  save({ ...state, [i]: { ...cur, box, due: box >= MASTERED ? 0 : now + GAPS[box] * MIN } });
}

export function resetSrs() {
  save({});
}

export function srsLists(s: Store, now: number) {
  const active = Object.entries(s).filter(([, v]) => v.box < MASTERED).map(([k, v]) => ({ i: Number(k), ...v }));
  active.sort((a, b) => a.due - b.due);
  return {
    active,
    due: active.filter((x) => x.due <= now),
    mastered: Object.values(s).filter((v) => v.box >= MASTERED).length,
  };
}
