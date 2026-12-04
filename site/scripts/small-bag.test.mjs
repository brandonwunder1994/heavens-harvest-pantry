import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultShop } from "../lib/content.ts";
import { flavorSizes, netWeight, sizePrice, smallSize } from "../lib/products.ts";
import { mergeFlavors } from "../lib/shop-schema.ts";
import { priceOrder, sanitizeCart } from "../lib/cart.ts";

const granola = defaultShop.flavors.find(f => f.slug === "maple-pecan");
const almonds = defaultShop.flavors.find(f => f.slug === "c");

test("granola's small bag is 4 oz and the candied nuts' small bag stays 3 oz", () => {
  assert.equal(smallSize(granola), 4);
  assert.equal(smallSize(almonds), 3);
  assert.deepEqual(flavorSizes(granola), [4, 8, 16]);
  assert.deepEqual(flavorSizes(almonds), [3, 8, 16]);
  assert.match(netWeight(4), /4 oz \(113 g\)/);
  assert.match(netWeight(3), /3 oz \(85 g\)/);
});

test("prices saved under 3 before the change still price granola's 4 oz bag", () => {
  const [saved] = mergeFlavors([{ ...granola, sizePrices: { 3: 5.5, 8: 10, 16: 16 } }]);
  assert.equal(sizePrice(saved, 4), 5.5);
  assert.deepEqual(flavorSizes(saved), [4, 8, 16]);
  const [nut] = mergeFlavors([{ ...almonds, sizePrices: { 3: 6.5, 8: 12, 16: 20 } }]);
  assert.equal(sizePrice(nut, 3), 6.5);
});

test("a granola cart saved as 3 oz becomes the 4 oz bag; candied almonds stay 3 oz", () => {
  const line = (f, sizeOz) => ({ slug: f.slug, format: "sampler", sizeOz, qty: 1 });
  assert.equal(sanitizeCart(defaultShop, [line(granola, 3)])[0].sizeOz, 4);
  assert.equal(sanitizeCart(defaultShop, [line(almonds, 3)])[0].sizeOz, 3);
  assert.equal(sanitizeCart(defaultShop, [line(almonds, 4)])[0].sizeOz, 3);
  const none = { jarsReturned: 0, blessingBags: 0 };
  assert.equal(priceOrder(defaultShop, [line(granola, 4)], none).totalCents, 500);
  assert.equal(priceOrder(defaultShop, [line(almonds, 3)], none).totalCents, 600);
});
