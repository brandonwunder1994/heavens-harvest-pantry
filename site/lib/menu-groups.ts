import type { Flavor } from "@/lib/content";
import { NUT_ORDER, isNut } from "@/lib/products";

/**
 * Flavors that share one menu entry, with a style to pick inside it. Behind the
 * scenes they stay separate flavors, so orders, bag labels, kitchen counts and
 * costs keep working. None are grouped today: the semi-sweet coconut cashew
 * that shared an entry with the dark one is no longer sold.
 */
type Group = { slug: string; name: string; blurb: string; members: { slug: string; label: string }[] };
const GROUPS: Group[] = [];

/** What the customer sees on the menu: variants folded into one entry. */
export function menuFlavors(flavors: Flavor[]): Flavor[] {
  const folded = foldVariants(flavors);
  const rank = (f: Flavor) => { const i = NUT_ORDER.findIndex(slug => slug === f.slug); return i < 0 ? NUT_ORDER.length : i; };
  // Granola first; then the candied nuts in lineup order, whatever order she saved them in.
  return [...folded.filter(f => !isNut(f)), ...folded.filter(isNut).sort((a, b) => rank(a) - rank(b))];
}

function foldVariants(flavors: Flavor[]): Flavor[] {
  const taken = new Set<string>();
  const out: Flavor[] = [];
  for (const flavor of flavors) {
    if (taken.has(flavor.slug)) continue;
    const group = GROUPS.find(g => g.members.some(m => m.slug === flavor.slug));
    if (!group) { out.push(flavor); continue; }
    const variants = group.members.flatMap(m => {
      const found = flavors.find(f => f.slug === m.slug);
      return found ? [{ ...found, variantLabel: m.label }] : [];
    });
    variants.forEach(v => taken.add(v.slug));
    if (variants.length < 2) { out.push(flavor); continue; }
    const first = variants.find(v => !v.soldOut) ?? variants[0];
    out.push({ ...first, slug: group.slug, name: group.name, blurb: group.blurb, soldOut: variants.every(v => v.soldOut), variants });
  }
  return out;
}

/** True if a menu entry (or the old link slug) refers to this flavor slug. */
export function entryHasSlug(entry: Flavor, slug: string): boolean {
  return entry.slug === slug || !!entry.variants?.some(v => v.slug === slug);
}
