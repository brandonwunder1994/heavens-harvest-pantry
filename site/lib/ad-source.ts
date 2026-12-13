/**
 * Where a shopper first came from: the `?src=` tag on the link they tapped
 * (fb for the Facebook/Instagram ad, qr for the bag label). It is remembered
 * in this browser for two weeks so an order placed a few days after seeing the
 * ad still counts for the ad. Only short, plain tags are kept.
 */

export const SOURCE_KEY = "hhp-src-v1";
const KEEP_MS = 14 * 86_400_000;
const TAG = /^[a-z0-9-]{1,20}$/;

export function cleanSource(value: unknown): string {
  if (typeof value !== "string") return "";
  const tag = value.trim().toLowerCase();
  return TAG.test(tag) ? tag : "";
}

/** Call once on page load. A new tag replaces an older one. */
export function rememberSource(search: string, now = Date.now()): void {
  try {
    const tag = cleanSource(new URLSearchParams(search).get("src"));
    if (tag) window.localStorage.setItem(SOURCE_KEY, JSON.stringify({ tag, at: now }));
  } catch {
    // Storage blocked: the order still goes through, it just is not counted.
  }
}

export function readSource(now = Date.now()): string {
  try {
    const raw = window.localStorage.getItem(SOURCE_KEY);
    if (!raw) return "";
    const saved = JSON.parse(raw) as { tag?: unknown; at?: unknown };
    if (typeof saved.at !== "number" || now - saved.at > KEEP_MS) return "";
    return cleanSource(saved.tag);
  } catch {
    return "";
  }
}
