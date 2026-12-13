export const ORDER_CUTOFF = "Tuesday at 9 p.m. Arizona time";
export const PICKUP_DAY = "Friday and Saturday";
export const PICKUP_LABEL = "Porch pickup Friday and Saturday";
export const DELIVERY_ENABLED = false;
export const BLESSING_BAGS_ENABLED = true;
export const ORDERS_PAUSED = false;
export const ORDERS_PAUSED_MESSAGE = "Online ordering is temporarily paused. Please check back shortly.";
/** True while nobody can order: the manual switch, or a stretch of the holiday break with no bake open. */
export function ordersArePaused(now = Date.now()): boolean { return ORDERS_PAUSED || pickupOptions(now).length === 0; }
/** What to tell people while ordering is shut. */
export function ordersPausedMessage(now = Date.now()): string {
  if (ORDERS_PAUSED) return ORDERS_PAUSED_MESSAGE;
  if (now < HOLIDAY_BAKES[2].opensAt) return "We’re closed for our holiday break. Ordering reopens January 14 for porch pickup Tuesday, January 19.";
  if (now < HOLIDAY.resumesAt) return "Ordering for January 19 has closed. Regular ordering opens again Wednesday, January 20.";
  return ORDERS_PAUSED_MESSAGE;
}
export const FIRST_PICKUP_DATE = "2026-10-16";
export const CAPACITY_OZ = 768;
export type PickupPeriod = "morning" | "afternoon";
export const ADDRESS_NOTE = "Thanks for keeping our home address between us. It’s just for your pickup. 🙂";
export const storageMessage = (chocolate: boolean) => chocolate ? "Your order will be in the porch fridge." : "Your order will be on the porch table.";

/**
 * Thanksgiving 2026, a one-off. Orders placed after the usual Tuesday cutoff
 * and before Saturday at 9 p.m. pick up Monday or Tuesday (morning or night)
 * instead of Friday or Saturday. She is out of town the weekend after, so that
 * Friday is skipped and later orders roll to December 4. The second pickup day
 * is still "the day after the first", so Monday and Tuesday ride the same rails
 * as Friday and Saturday; only the words change. Every date is Arizona time.
 */
export const THANKSGIVING = {
  first: "2026-11-23",
  second: "2026-11-24",
  opensAt: Date.parse("2026-11-18T04:00:00Z"), // Tue Nov 17, 9 p.m.
  closesAt: Date.parse("2026-11-22T04:00:00Z"), // Sat Nov 21, 9 p.m.
  showUntil: Date.parse("2026-11-25T07:00:00Z"), // end of Tue Nov 24
  skipped: ["2026-11-27"], // no pickups Fri Nov 27 or Sat Nov 28
} as const;
export const thanksgivingNoticeShowing = (now = Date.now()) => now < THANKSGIVING.showUntil;
export const thanksgivingOrdersOpen = (now = Date.now()) => now >= THANKSGIVING.opensAt && now < THANKSGIVING.closesAt;
/** Today's date in Arizona, "2026-11-17". */
export function todayAZ(now = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Phoenix", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
}
/**
 * The days a ready-now extras order can be picked up: today, if today comes
 * before that weekend's Friday, then the Friday and Saturday themselves.
 */
export function extrasPickupDays(weekend: string, now = Date.now()): string[] {
  const today = todayAZ(now), saturday = saturdayDate(weekend);
  return [...(today < weekend ? [today] : []), weekend, saturday].filter(d => d >= today);
}
/** Where the Thanksgiving week stands: still taking its orders, closed and baking, or over. */
export function thanksgivingPhase(now = Date.now()): "ordering" | "closed" | "over" {
  return now < THANKSGIVING.closesAt ? "ordering" : now < THANKSGIVING.showUntil ? "closed" : "over";
}
/** Monday's bake, offered alongside the usual days while it is still open and is not already the next bake. */
export const thanksgivingExtraBake = (now = Date.now()) => now < THANKSGIVING.closesAt && pickupDate(now) !== THANKSGIVING.first ? THANKSGIVING.first : undefined;
export const isThanksgivingPickup =(date: string) => date === THANKSGIVING.first || date === THANKSGIVING.second;
/** "Monday", "Friday": the weekday of a pickup date. */
export const weekdayOf = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long" }).format(new Date(`${date}T12:00:00Z`)) : date;
/** How a half-day reads: "Morning", "Afternoon, from noon", or "Night" for the Thanksgiving pickups. */
export function periodLabel(date: string, period: string | undefined): string {
  if (period !== "afternoon") return "Morning";
  return isThanksgivingPickup(date) ? "Night" : "Afternoon, from noon";
}
/**
 * Christmas 2026 and the holiday break, a one-off. Every time is Arizona time.
 * - The usual weekend runs once more: order by Tue Dec 15, pick up Fri Dec 18 or Sat Dec 19.
 * - Order by Sat Dec 19, 9 p.m.: porch pickup Tue Dec 22.
 * - Order by Wed Dec 23, 9 p.m.: a limited Christmas Eve morning pickup, or Sat Dec 26.
 * - Closed Christmas Day, and from Dec 27 for the holiday break.
 * - Orders reopen Thu Jan 14 and close Sat Jan 16, 9 p.m., for pickup Tue Jan 19.
 * - The regular Tuesday-cutoff week comes back on Wed Jan 20.
 * Each holiday bake lists its own pickup days, since they are not a Friday and Saturday.
 */
type HolidayBake = { bake: string; opensAt: number; closesAt: number; pickups: { date: string; periods: PickupPeriod[] }[] };
const BOTH: PickupPeriod[] = ["morning", "afternoon"];
export const HOLIDAY_BAKES: HolidayBake[] = [
  { bake: "2026-12-22", opensAt: Date.parse("2026-12-01T07:00:00Z"), closesAt: Date.parse("2026-12-20T04:00:00Z"), pickups: [{ date: "2026-12-22", periods: BOTH }] }, // Sat Dec 19, 9 p.m.
  { bake: "2026-12-24", opensAt: Date.parse("2026-12-01T07:00:00Z"), closesAt: Date.parse("2026-12-24T04:00:00Z"), pickups: [{ date: "2026-12-24", periods: ["morning"] }, { date: "2026-12-26", periods: BOTH }] }, // Wed Dec 23, 9 p.m.
  { bake: "2027-01-19", opensAt: Date.parse("2027-01-14T07:00:00Z"), closesAt: Date.parse("2027-01-17T04:00:00Z"), pickups: [{ date: "2027-01-19", periods: BOTH }] }, // Thu Jan 14 to Sat Jan 16, 9 p.m.
];
export const HOLIDAY = {
  regularEndsAt: Date.parse("2026-12-16T04:00:00Z"), // Tue Dec 15, 9 p.m.: the last ordinary weekend closes
  resumesAt: Date.parse("2027-01-20T07:00:00Z"), // Wed Jan 20: ordinary weeks again
} as const;
export type PickupOption = { bake: string; date: string; period: PickupPeriod };
/** Every pickup day and half-day a customer can choose right now, earliest bake first. */
export function pickupOptions(now = Date.now()): PickupOption[] {
  const out: PickupOption[] = [];
  if (now < HOLIDAY.regularEndsAt || now >= HOLIDAY.resumesAt) {
    const bake = regularBake(now);
    for (const date of [bake, saturdayDate(bake)]) for (const period of BOTH) out.push({ bake, date, period });
  }
  for (const h of HOLIDAY_BAKES) if (now >= h.opensAt && now < h.closesAt) for (const p of h.pickups) for (const period of p.periods) out.push({ bake: h.bake, date: p.date, period });
  return out;
}
/** The days a bake is picked up on: its own holiday days, or the bake's Friday and Saturday. */
export function pickupDaysFor(bake: string): string[] {
  const h = HOLIDAY_BAKES.find(b => b.bake === bake);
  return h ? h.pickups.map(p => p.date) : [bake, saturdayDate(bake)];
}
/** The bake now being ordered for; during a closed stretch, the next one coming up. */
export function pickupDate(now = Date.now()): string {
  const open = pickupOptions(now)[0];
  if (open) return open.bake;
  const today = todayAZ(now);
  return HOLIDAY_BAKES.find(h => h.bake >= today)?.bake ?? regularBake(now);
}
/**
 * Where the holiday schedule stands, for the notices: "before" while the usual
 * Dec 18-19 weekend is still open, "christmas" until the Dec 22 list closes,
 * "christmas-eve" until the Dec 24/26 list closes, then the break, the January
 * week, the days after it closes, and "over" once ordinary weeks return.
 */
/** The homepage's Christmas dressing (nativity, snow, bows, Christmas verses) comes down at midnight starting Dec 26 in Arizona. */
export const CHRISTMAS_DRESS_ENDS = Date.parse("2026-12-26T07:00:00Z");
export function isChristmasDress(now = Date.now()): boolean {
  return now < CHRISTMAS_DRESS_ENDS;
}
export function holidayPhase(now = Date.now()): "before" | "christmas" | "christmas-eve" | "break" | "january" | "after-january" | "over" {
  if (now >= HOLIDAY.resumesAt) return "over";
  if (now >= HOLIDAY_BAKES[2].closesAt) return "after-january";
  if (now >= HOLIDAY_BAKES[2].opensAt) return "january";
  if (now >= HOLIDAY_BAKES[1].closesAt) return "break";
  if (now >= HOLIDAY_BAKES[0].closesAt) return "christmas-eve";
  return now < HOLIDAY.regularEndsAt ? "before" : "christmas";
}
function regularBake(now = Date.now()): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Phoenix", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date(now));
  const part = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const date = new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
  const day = date.getUTCDay();
  let days = (5 - day + 7) % 7;
  if ((day === 2 && part("hour") >= 21) || (day >= 3 && day <= 5)) days += 7;
  if (thanksgivingOrdersOpen(now)) return THANKSGIVING.first;
  date.setUTCDate(date.getUTCDate() + days);
  while ((THANKSGIVING.skipped as readonly string[]).includes(date.toISOString().slice(0, 10))) date.setUTCDate(date.getUTCDate() + 7);
  const result = date.toISOString().slice(0, 10);
  return result < FIRST_PICKUP_DATE ? FIRST_PICKUP_DATE : result;
}
export function saturdayDate(friday: string): string {
  const d = new Date(`${friday}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10);
}
export function pickupDateLabel(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }).format(new Date(`${date}T12:00:00Z`));
}
/** "Friday, October 23, and Saturday, October 24" — always the pickup weekend now open for orders. */
export function nextPickups(now = Date.now()): string {
  const dates = [...new Set(pickupOptions(now).map(o => o.date))];
  if (!dates.length) return ordersPausedMessage(now);
  const labels = dates.map(pickupDateLabel);
  return labels.length === 1 ? labels[0] : `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}
/** Short form for tight spots: "October 23 and 24" (handles month changes). */
export function nextPickupsShort(now = Date.now()): string {
  const dates = [...new Set(pickupOptions(now).map(o => o.date))];
  if (!dates.length) return ordersPausedMessage(now);
  const month = (d: string) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long" }).format(new Date(`${d}T12:00:00Z`));
  const day = (d: string) => Number(d.slice(8));
  const parts = dates.map((d, i) => (i > 0 && month(d) === month(dates[i - 1]) ? `${day(d)}` : `${month(d)} ${day(d)}`));
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}
