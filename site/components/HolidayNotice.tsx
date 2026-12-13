import Link from "@/components/ShopLink";
import { CrossWheat } from "@/components/Sprite";
import { holidayPhase } from "@/lib/fulfilment";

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
      <div className="relative overflow-hidden bg-brown text-cream">
        <div className="relative grid gap-10 px-7 py-11 sm:px-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14 lg:px-16 lg:py-14">
          <div className="flex flex-col items-start gap-4">
            <div className="small-caps !text-gold">Holiday ordering schedule</div>
            <h2 id="holiday-schedule" className="display m-0 text-[42px] leading-[1.02] text-cream sm:text-[56px]">
              {christmas ? (
                <>
                  Order for
                  <br />
                  <em className="italic text-gold">Christmas.</em>
                </>
              ) : phase === "january" ? (
                <>
                  Ordering is
                  <br />
                  <em className="italic text-gold">open again.</em>
                </>
              ) : (
                <>
                  Closed for our
                  <br />
                  <em className="italic text-gold">holiday break.</em>
                </>
              )}
            </h2>
            <p className="max-w-[440px] text-[19px] leading-relaxed text-linen sm:text-[20px]">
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

        <div className="relative flex items-center justify-center gap-3 border-t border-cream/15 px-6 py-4 text-center">
          <CrossWheat size={22} color="#c9a06a" />
          <p className="verse m-0 text-[19px] italic text-linen sm:text-[21px]">Thank you for supporting our small business. Merry Christmas!</p>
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
          ? "bg-cream text-ink shadow-[0_14px_30px_rgba(0,0,0,0.22)]"
          : quiet
            ? "border border-dashed border-cream/35"
            : "bg-brown-deep"
      }`}
    >
      <span className={`caps text-[11px] ${highlight ? "text-sage" : "text-gold"}`}>{eyebrow}</span>
      <span className={`display text-[26px] leading-tight sm:text-[30px] ${highlight ? "text-ink" : "text-cream"}`}>{title}</span>
      <span className={`font-ui text-[15px] ${highlight ? "text-bark" : "text-linen"}`}>{note}</span>
    </li>
  );
}
