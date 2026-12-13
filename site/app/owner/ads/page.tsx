import { OwnerHeading, OwnerShell } from "@/components/owner/Shell";
import { CopyBox } from "@/components/owner/CopyBox";
import { ownerOrders } from "@/lib/owner-data";
import { formatCentsExact, type Order } from "@/lib/orders";
import { ORDER_CUTOFF } from "@/lib/fulfilment";
import { business } from "@/lib/content";

export const dynamic = "force-dynamic";

/** The link she pastes into the ad. `src=fb` is how an order gets counted below. */
const AD_LINK = "https://heavensharvestpantry.com/menu?src=fb";
const DAYS = 30;

const primaryText = `Fresh, small-batch granola baked right here in ${business.kitchen} by your neighbor. 🌾
Wholesome ingredients, shared with love, and a Bible verse in every bag.
Order by ${ORDER_CUTOFF}. Pick it up fresh on Friday or Saturday.`;
const headline = `Fresh granola, baked in ${business.kitchen}`;

const steps: { title: string; body: string }[] = [
  { title: "Open Ads Manager", body: "On a computer, go to adsmanager.facebook.com and sign in with the Facebook account that runs the pantry's Page. Do not use the blue Boost button on a post. Ads Manager lets you pick exactly who sees it." },
  { title: "Tap + Create", body: "It is the green button near the top left." },
  { title: "Choose Traffic", body: "Pick Traffic, then Continue. Name the campaign “Vistancia test”. If Meta asks what to count, choose Link clicks (not Landing page views)." },
  { title: "Set the money", body: "Budget: Daily, $5. Schedule: start today and set an end date 5 days from now, so it stops by itself. Where it says Conversion location, pick Website." },
  { title: "Pick your neighbors", body: "Under Locations, remove “United States”. Tap Drop pin (or type your street address) and put the pin in the middle of Vistancia. Set the circle to 3 miles. Typing just “Vistancia” or “Peoria” will not work for a small circle. Set ages to 25 to 65. Meta may still show it a little outside that age range, which is fine." },
  { title: "Leave placements on automatic", body: "Keep “Advantage+ placements” on. Meta will show it on Facebook and Instagram wherever it is cheapest." },
  { title: "Add your photo", body: "Choose the pantry's Facebook Page (and Instagram, if it shows). Format: Single image. Upload one real photo, like a jar on your counter in good window light. Real beats fancy." },
  { title: "Paste the words and the link", body: "Use the Copy buttons below. Paste the main text into Primary text, the headline into Headline, and the link into Website URL. Call to action: Order now." },
  { title: "Check it and publish", body: "Look at the preview on the right side. If it reads right, tap Publish. Meta checks every new ad, usually within a day." },
];

/** Paid orders in the last 30 days that came in on a link tagged `tag`. */
function tally(orders: Order[], tag: string) {
  const since = Date.now() / 1000 - DAYS * 86_400;
  const mine = orders.filter(o => o.source === tag && o.createdAt >= since);
  return { count: mine.length, cents: mine.reduce((sum, o) => sum + o.amountCents, 0) };
}

export default async function RunAnAdPage() {
  const { result } = await ownerOrders();
  const orders = result.status === "ok" ? result.orders : result.status === "not_configured" ? [] : null;
  const fromAd = orders ? tally(orders, "fb") : null;
  const fromBags = orders ? tally(orders, "qr") : null;

  return (
    <OwnerShell active="/owner/ads">
      <OwnerHeading
        title="Run a Facebook & Instagram ad"
        note="An ad puts the pantry in front of neighbors who have never heard of it. This page walks you through one small test ad for Vistancia, and shows you if it brought in orders."
      />

      <section className="owner-panel max-w-[820px]" aria-labelledby="ad-orders">
        <h2 id="ad-orders">Did the ad bring orders?</h2>
        {fromAd ? (
          <>
            <p className="mt-3 text-[22px] font-semibold tabular-nums">
              {fromAd.count === 0 ? "No orders from the ad yet" : `${fromAd.count} ${fromAd.count === 1 ? "order" : "orders"} · ${formatCentsExact(fromAd.cents)}`}
            </p>
            <p className="owner-muted mt-1">Paid orders in the last {DAYS} days from people who tapped your ad. This is the number that matters most.</p>
            {fromBags && fromBags.count > 0 && (
              <p className="owner-muted mt-3">Bonus: {fromBags.count} {fromBags.count === 1 ? "order" : "orders"} ({formatCentsExact(fromBags.cents)}) came from the QR code on your bags.</p>
            )}
          </>
        ) : (
          <p className="owner-muted mt-3">Orders could not load just now. Refresh to try again.</p>
        )}
        <p className="owner-muted mt-3 text-[12px]">This is the lowest it could be. It only counts people who tapped the ad and paid on the same phone or computer. Some will see the ad and order later another way.</p>
      </section>

      <section className="max-w-[820px]" aria-labelledby="before">
        <h2 id="before" className="owner-section-title">Before you start</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed">
          <li>A Facebook <strong>Page</strong> for the pantry (not your personal profile).</li>
          <li>A card added in Meta. You type it in yourself; it is only charged what the ad spends.</li>
          <li>One good, real photo of your granola.</li>
        </ul>
      </section>

      <section className="max-w-[820px]" aria-labelledby="steps">
        <h2 id="steps" className="owner-section-title">Make the ad, step by step</h2>
        <ol className="owner-steps mt-4">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="owner-step-number" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 leading-relaxed">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="max-w-[820px]" aria-labelledby="words">
        <h2 id="words" className="owner-section-title">Your ad, ready to paste</h2>
        <p className="owner-muted mt-1">Tap Copy, then paste it into Meta. Always use this link, or the orders above cannot be counted.</p>
        <div className="mt-4 grid gap-3">
          <CopyBox label="Main text" text={primaryText} />
          <CopyBox label="Headline" text={headline} />
          <CopyBox label="Website link" text={AD_LINK} />
        </div>
      </section>

      <section className="max-w-[820px]" aria-labelledby="rules">
        <h2 id="rules" className="owner-section-title">Three rules while it runs</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed">
          <li><strong>Hands off for 2 days.</strong> Changing it early makes Meta start learning over.</li>
          <li><strong>Start small.</strong> $5 a day for 5 days is $25. That is enough to learn if Vistancia responds.</li>
          <li><strong>Judge it on orders, not likes.</strong> Likes are nice. Orders pay for flour.</li>
        </ol>
      </section>

      <section className="max-w-[820px]" aria-labelledby="read">
        <h2 id="read" className="owner-section-title">How to read the results</h2>
        <p className="mt-2 leading-relaxed">In Ads Manager (or the free Meta Ads Manager phone app), open your campaign and look at three numbers:</p>
        <dl className="mt-3 grid gap-2 leading-relaxed">
          <div><dt className="inline font-semibold">Reach</dt><dd className="inline"> — how many people saw it.</dd></div>
          <div><dt className="inline font-semibold">Link clicks</dt><dd className="inline"> — how many tapped through to your shop.</dd></div>
          <div><dt className="inline font-semibold">Cost per link click</dt><dd className="inline"> — what each visit cost you.</dd></div>
        </dl>
        <table className="owner-table mt-4">
          <thead><tr><th>Cost per link click</th><th>What to do</th></tr></thead>
          <tbody>
            <tr><td>Under $1</td><td><span className="owner-badge">Great</span> Let it finish. If orders came in, run it again at $10 a day.</td></tr>
            <tr><td>$1 to $2</td><td><span className="owner-badge is-waiting">Okay</span> Let it finish, then try a different photo next time.</td></tr>
            <tr><td>Over $2 after 3 days</td><td><span className="owner-badge is-waiting">Stop</span> Turn it off and try a new photo or new words.</td></tr>
          </tbody>
        </table>
        <p className="owner-muted mt-4">To pause an ad: in Ads Manager, flip the switch next to the campaign to off. You can turn it back on any time.</p>
      </section>
    </OwnerShell>
  );
}
