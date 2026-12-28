const fallback = new Map<string, string>();
const listeners = new Set<() => void>();
let failed = false;
function warn() {
  if (failed) return;
  failed = true;
  listeners.forEach((fn) => fn());
}
export const storageStatus = {
  failed: () => failed,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  },
};
export function getSaved(key: string) {
  if (fallback.has(key)) return fallback.get(key)!;
  try { return window.localStorage.getItem(key); }
  catch { warn(); return null; }
}
export function saveValue(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
    warn();
  }
}
