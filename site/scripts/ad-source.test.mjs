// The ad link's ?src=fb tag has to survive from the tap to the owner's count.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanSource } from "../lib/ad-source.ts";
import { toOrder } from "../lib/orders.ts";
import { mergePurchasedOrders } from "../lib/owner-order-merge.ts";

test("only short plain tags are kept", () => {
  assert.equal(cleanSource("fb"), "fb");
  assert.equal(cleanSource(" FB "), "fb");
  assert.equal(cleanSource("qr"), "qr");
  assert.equal(cleanSource("<script>"), "");
  assert.equal(cleanSource("x".repeat(21)), "");
  assert.equal(cleanSource(undefined), "");
  assert.equal(cleanSource(7), "");
});

test("a paid Stripe order carries its source to the owner", () => {
  const base = { id: "cs_1", created: 1, amount_total: 1600, metadata: {} };
  assert.equal(toOrder({ ...base, metadata: { source: "fb" } }).source, "fb");
  assert.equal("source" in toOrder(base), false);
});

test("a stored order keeps the source from its saved checkout", () => {
  const row = {
    id: "00000000-0000-4000-8000-000000000009", stripe_session: "cs_2", created_at: "2026-12-01T00:00:00Z", email: "", amount_cents: 1600,
    pickup_done: false, gifts_done: {}, email_status: "sent", email_error: "",
    snapshot: { order: { details: { name: "N", phone: "", note: "", prayer: "", runDate: "2026-12-04" } }, totals: { lines: [], totalCents: 1600 }, sessionParams: { metadata: { source: "fb" } } },
  };
  const [order] = mergePurchasedOrders([], [row]);
  assert.equal(order.source, "fb");
  const [plain] = mergePurchasedOrders([], [{ ...row, snapshot: { ...row.snapshot, sessionParams: {} } }]);
  assert.equal("source" in plain, false);
});
