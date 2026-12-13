import Link from "@/components/ShopLink";
import { CrossWheat } from "@/components/Sprite";
import { holidayPhase } from "@/lib/fulfilment";
import { Holly, Nativity, StarField } from "@/components/Nativity";

/**
 * Lauren's Christmas and holiday-break schedule, built on the Thanksgiving
 * notice. Each card drops away once its order-by time passes, and the whole
 * notice takes itself down when ordinary weeks return on January 20.
 */
export function HolidayNotice() {
  const phase = holidayPhase();
  if (phase === "over") return null;
  const christmas = phase === "before" || phase === "christmas" || phase === "christmas-eve";
  const open = christmas || phase === "january";

  return (
    <section aria-labelledby="holiday-schedule" className="mx-6 mt-10 sm:mx-10 lg:mx-18">
      <div className="relative overflow-hidden bg-[linear-gradient(180deg,#0b1430_0%,#14204a_55%,#1f2b55_100%)] text-cream shadow-[0_24px_60px_rgba(11,20,48,0.35)]">
        <div aria-hidden="true" className="h-2 bg-[repeating-linear-gradient(135deg,#b3262b_0_14px,#f4eee2_14px_28px,#2f5a34_28px_42px,#f4eee2_42px_56px)]" />
        <StarField />
        <Holly className="pointer-events-none absolute left-1 top-3 w-16 -rotate-12 sm:left-2 sm:top-4 sm:w-32" />
        <Holly className="pointer-events-none absolute right-1 top-3 w-16 rotate-12 sm:right-2 sm:top-4 sm:w-32" />

        <div className="relative flex flex-col items-center px-7 pt-16 text-center sm:px-12 sm:pt-10 lg:px-16 lg:pt-12">
          <div className="small-caps !text-gold">Holiday ordering schedule</div>
          <Nativity className="mt-2 w-full max-w-[620px]" />
          <p className="verse m-0 mt-1 max-w-[620px] text-[19px] italic leading-snug text-[#fff1c2] sm:text-[22px]">
            “For unto you is born this day in the city of David a Saviour, which is Christ the Lord.”
            <span className="mt-1 block font-ui text-[12px] not-italic tracking-[0.18em] text-gold">LUKE 2:11</span>
          </p>
        </div>

        <div className="relative grid gap-10 px-7 pb-11 pt-8 sm:px-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14 lg:px-16 lg:pb-14">
          <div className="flex flex-col items-start gap-4">
            <h2 id="holiday-schedule" className="display m-0 text-[42px] leading-[1.02] text-cream sm:text-[56px]">
              {christmas ? (
                <>
                  Order for
                  <br />
                  <em className="italic text-[#f2c66d] [text-shadow:0_0_24px_rgba(242,198,109,0.55)]">Christmas.</em>
                </>
              ) : phase === "january" ? (
                <>
                  Ordering is
                  <br />
                  <em className="italic text-[#f2c66d]">open again.</em>
                </>
              ) : (
                <>
                  Closed for our
                  <br />
                  <em className="italic text-[#f2c66d]">holiday break.</em>
                </>
              )}
            </h2>
            <p className="max-w-[440px] text-[19px] leading-relaxed text-[#e6e2f0] sm:text-[20px]">
              {christmas
                ? "Here’s how ordering works around Christmas, so you can stock up for the holidays and for gifts."
                : phase === "january"
                  ? "Welcome back! Order by Saturday, January 16, at 9 p.m. for porch pickup on Tuesday, January 19."
                  : phase === "break"
                    ? "Merry Christmas, and thank you for a wonderful year. Ordering reopens January 14 for pickup on January 19."
                    : "Ordering for January 19 has closed. Regular weekly ordering opens again on Wednesday, January 20."}
            </p>
            {open ? (
              <Link href="/menu" className="stamp stamp-gold mt-2">
                {phase === "january" ? "Order for January 19" : "Order for Christmas"}
              </Link>
            ) : null}
          </div>

          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {phase === "before" ? (
              <Card eyebrow="This week, as usual" title="Friday, Dec 18 & Saturday, Dec 19" note="Order by Tuesday, December 15, at 9 p.m." />
            ) : null}
            {phase === "before" || phase === "christmas" ? (
              <Card eyebrow="Order by Saturday, Dec 19 · 9 p.m." title="Tuesday, December 22" note="Porch pickup." highlight />
            ) : null}
            {christmas ? (
              <Card
                eyebrow="Order by Wednesday, Dec 23 · 9 p.m."
                title="Christmas Eve morning or Saturday, Dec 26"
                note="Christmas Eve pickup is limited, mornings only. Local delivery is available too: leave your address in the order note."
                highlight
              />
            ) : null}
            {christmas || phase === "break" ? (
              <Card eyebrow="Closed" title="Christmas Day, and Dec 27 to Jan 13" note="Our holiday break. No orders or pickups." quiet />
            ) : null}
            <Card
              eyebrow={phase === "january" ? "Order by Saturday, Jan 16 · 9 p.m." : "Orders reopen Thursday, January 14"}
              title="Tuesday, January 19"
              note={phase === "january" ? "Porch pickup." : "Order January 14 to 16, by 9 p.m. on the 16th, for porch pickup."}
              highlight={phase === "january" || phase === "break"}
            />
          </ol>
        </div>

        <div className="relative flex items-center justify-center gap-3 border-t border-[#f2c66d]/25 bg-[#b3262b] px-6 py-4 text-center">
          <CrossWheat size={22} color="#fff1c2" />
          <p className="verse m-0 text-[19px] italic text-cream sm:text-[21px]">Thank you for supporting our small business. Merry Christmas!</p>
        </div>
      </div>
    </section>
  );
}

function Card({ eyebrow, title, note, highlight, quiet }: { eyebrow: string; title: string; note: string; highlight?: boolean; quiet?: boolean }) {
  return (
    <li
      className={`flex flex-col gap-1 px-6 py-5 ${
        highlight
          ? "border-l-4 border-[#b3262b] bg-cream text-ink shadow-[0_14px_30px_rgba(0,0,0,0.35)]"
          : quiet
            ? "border border-dashed border-[#e6e2f0]/35"
            : "bg-[#0b1430]/70 ring-1 ring-[#f2c66d]/30"
      }`}
    >
      <span className={`caps text-[11px] ${highlight ? "text-[#b3262b]" : "text-[#f2c66d]"}`}>{eyebrow}</span>
      <span className={`display text-[26px] leading-tight sm:text-[30px] ${highlight ? "text-ink" : "text-cream"}`}>{title}</span>
      <span className={`font-ui text-[15px] ${highlight ? "text-bark" : "text-[#e6e2f0]"}`}>{note}</span>
    </li>
  );
}
