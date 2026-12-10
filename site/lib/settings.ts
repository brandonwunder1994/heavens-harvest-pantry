import "server-only";
import { cache } from "react";
import { defaultShop, type Shop, type Verse } from "@/lib/content";
import { databaseReady, sql } from "@/lib/db";
import { checkBlock, mergeShop, mergeVerse, mergeFlavors, publicShop, type EditableKey } from "@/lib/shop-schema";
import { weeklyVerse } from "@/lib/verses";
import { guideSample } from "@/lib/handoff-sample";
import { cleanExtras, liveExtras } from "@/lib/extras";
import { extrasClaimed } from "@/lib/extras-store";
import { smallSize } from "@/lib/products";

export { editableKeys, isEditableKey, type EditableKey } from "@/lib/shop-schema";

/**
 * The owner's saved edits, laid over the defaults in `lib/content.ts`.
 *
 * Every read reports whether it actually reached the database. Customer pages
 * ignore that and render the defaults, because the shop must stay up. Her own
 * pages must NOT ignore it: showing her the sample flavors as though they were
 * hers, and then writing them over her real menu when she presses Save, is the
 * worst thing this file could do.
 */

export type ShopRead = {
  shop: Shop;
  /** True only if her settings genuinely came back from the database. */
  live: boolean;
};

type Row = { key: string; value: unknown };

/** One query per request, however many components ask for it. */
export const readShop = cache(async function readShop(): Promise<ShopRead> {
  // Whatever happens below, the week's verse is worked out from the date. There
  // is no Monday morning task and nothing that can be forgotten.
  const weekly = weeklyVerse();
  if (guideSample) return { shop: { ...defaultShop, verseOfTheWeek: weekly }, live: true };

  if (!databaseReady) return { shop: { ...defaultShop, verseOfTheWeek: weekly }, live: false };

  try {
    const rows = (await sql()`select key, value from settings where key <> 'privatePickup'`) as Row[];
    const saved = new Map(rows.filter(row => row.key !== "privatePickup").map((row) => [row.key, row.value] as const));
    const shop = mergeShop(saved, weekly);
    // This weekend's leftover bags. A failure here only hides them; it never takes the shop down.
    try {
      const setting = cleanExtras(saved.get("extras"));
      const extras = liveExtras(setting, shop.flavors, await extrasClaimed(setting));
      if (extras) { shop.extras = extras.state; shop.extraFlavors = extras.flavors; }
    } catch (error) {
      console.error("[settings] could not work out the extras, leaving them off", error);
    }
    return { shop, live: true };
  } catch (error) {
    console.error("[settings] could not read her settings, showing the built-in defaults", error);
    return { shop: { ...defaultShop, verseOfTheWeek: weekly }, live: false };
  }
});

/** For customer-facing pages, which want a shop whatever happened. */
export async function getShop(): Promise<Shop> {
  return publicShop((await readShop()).shop);
}

/** For the order and review doors: the customer's menu, and whether it truly loaded. */
export async function readPublicShop(): Promise<ShopRead> {
  const { shop, live } = await readShop();
  return { shop: publicShop(shop), live };
}

export type SaveOutcome = { ok: true } | { ok: false; problem: string };

/** Whether she has overridden the week's verse, and what the calendar picked. */
export async function weeklyVerseState(): Promise<{ chosen: Verse; overridden: boolean }> {
  const chosen = weeklyVerse();
  if (!databaseReady) return { chosen, overridden: false };
  try {
    const rows = (await sql()`select 1 from settings where key = 'verseOfTheWeek'`) as unknown[];
    return { chosen, overridden: rows.length > 0 };
  } catch {
    return { chosen, overridden: false };
  }
}

/** Hands the week's verse back to the calendar. */
export async function clearWeeklyVerse(): Promise<void> {
  await sql()`delete from settings where key = 'verseOfTheWeek'`;
}

/**
 * Writes one block, but only after checking it. A refused save changes nothing
 * and says why; it never silently becomes the sample data.
 */
export async function saveSetting(key: EditableKey, value: unknown): Promise<SaveOutcome> {
  const check = checkBlock(key, value);
  if (!check.ok) return check;
  // Persist current product prices once. Legacy aliases are derived on read.
  const saved = key === "flavors" ? mergeFlavors(value).map(f => ({ ...f,
    sizePrices: f.sizePrices ?? { [smallSize(f)]: f.samplerPrice ?? 5, 8: f.category === "almonds" ? 12 : 10, 16: f.bagPrice },
    bagPrice: undefined, jarPrice: undefined, samplerPrice: undefined, addIns: undefined,
  })) : value;

  await sql()`
    insert into settings (key, value, updated_at)
    values (${key}, ${JSON.stringify(saved)}::jsonb, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()
  `;
  return { ok: true };
}

/**
 * Every verse card that has gone out, newest first. She never edits this: it
 * fills itself when she chooses a new verse for the week.
 */
export async function verseArchive(): Promise<Verse[]> {
  if (!databaseReady) return [];
  try {
    const rows = (await sql()`select value from settings where key = 'verseArchive'`) as {
      value: unknown;
    }[];
    const raw = rows[0]?.value;
    if (!Array.isArray(raw)) return [];
    return raw
      .map((entry) => mergeVerse(entry, { text: "", reference: "" }))
      .filter((verse) => verse.text.trim());
  } catch (error) {
    console.error("[settings] could not read the verse archive", error);
    return [];
  }
}

/**
 * Files the verse being replaced, newest first.
 *
 * Done in one statement rather than read-then-write: reading first meant a
 * momentary database blip returned an empty list and the write then replaced
 * every verse she had ever sent with a single entry.
 */
export async function archiveVerse(previous: Verse): Promise<void> {
  if (!previous.text.trim()) return;

  const entry = JSON.stringify([{ text: previous.text, reference: previous.reference }]);
  await sql()`
    insert into settings (key, value, updated_at)
    values ('verseArchive', ${entry}::jsonb, now())
    on conflict (key) do update set
      value = (
        select coalesce(jsonb_agg(kept.verse order by kept.ord), '[]'::jsonb)
        from (
          select verse, ord from (
            select distinct on (e.verse->>'text') e.verse as verse, e.ord as ord
            from jsonb_array_elements(${entry}::jsonb || settings.value)
                   with ordinality as e(verse, ord)
            order by e.verse->>'text', e.ord
          ) as unique_verses
          order by ord
          limit 200
        ) as kept
      ),
      updated_at = now()
  `;
}
