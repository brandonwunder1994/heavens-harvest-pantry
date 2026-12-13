import test from "node:test";
import assert from "node:assert/strict";
import { holidayPhase, isChristmasDress, nextPickupsShort, ordersArePaused, pickupDate, pickupDaysFor, pickupOptions } from "@/lib/fulfilment";

// Arizona is UTC-7 all year.
const az = (local) => Date.parse(`${local}-07:00`);
const slots = (t) => pickupOptions(az(t)).map(o => `${o.bake}>${o.date}:${o.period}`);

test("before Tuesday Dec 15, 9 p.m., the usual weekend runs plus both Christmas bakes", () => {
  assert.deepEqual(slots("2026-12-12T10:00:00"), [
    "2026-12-18>2026-12-18:morning", "2026-12-18>2026-12-18:afternoon",
    "2026-12-18>2026-12-19:morning", "2026-12-18>2026-12-19:afternoon",
    "2026-12-22>2026-12-22:morning", "2026-12-22>2026-12-22:afternoon",
    "2026-12-24>2026-12-24:morning",
    "2026-12-24>2026-12-26:morning", "2026-12-24>2026-12-26:afternoon",
  ]);
  assert.equal(pickupDate(az("2026-12-12T10:00:00")), "2026-12-18");
  assert.equal(holidayPhase(az("2026-12-12T10:00:00")), "before");
});

test("after Dec 15 cutoff, Dec 22 is the next bake; no Christmas-Day Friday", () => {
  const s = slots("2026-12-15T21:00:00");
  assert.equal(s[0], "2026-12-22>2026-12-22:morning");
  assert.ok(!s.some(x => x.includes("2026-12-25")));
  assert.equal(pickupDate(az("2026-12-17T10:00:00")), "2026-12-22");
});

test("after Sat Dec 19, 9 p.m., only Christmas Eve morning or Dec 26 remain", () => {
  assert.deepEqual(slots("2026-12-19T21:00:00"), ["2026-12-24>2026-12-24:morning", "2026-12-24>2026-12-26:morning", "2026-12-24>2026-12-26:afternoon"]);
  assert.equal(holidayPhase(az("2026-12-20T09:00:00")), "christmas-eve");
});

test("closed from Wed Dec 23, 9 p.m., until Jan 14", () => {
  for (const t of ["2026-12-23T21:00:00", "2026-12-25T12:00:00", "2027-01-05T12:00:00", "2027-01-13T23:59:00"]) {
    assert.equal(ordersArePaused(az(t)), true, t);
    assert.equal(holidayPhase(az(t)), "break", t);
  }
  assert.equal(pickupDate(az("2026-12-23T22:00:00")), "2026-12-24");
  assert.equal(pickupDate(az("2026-12-28T10:00:00")), "2027-01-19");
});

test("Jan 14 to Sat Jan 16, 9 p.m., orders go to Tuesday Jan 19", () => {
  assert.deepEqual(slots("2027-01-14T00:00:00"), ["2027-01-19>2027-01-19:morning", "2027-01-19>2027-01-19:afternoon"]);
  assert.equal(nextPickupsShort(az("2027-01-15T10:00:00")), "January 19");
  assert.equal(ordersArePaused(az("2027-01-16T21:00:00")), true);
});

test("regular weeks return Wed Jan 20", () => {
  assert.equal(ordersArePaused(az("2027-01-20T00:00:00")), false);
  assert.equal(pickupDate(az("2027-01-20T00:00:00")), "2027-01-29");
  assert.equal(holidayPhase(az("2027-01-20T00:00:00")), "over");
});

test("holiday bakes are picked up on their own days", () => {
  assert.deepEqual(pickupDaysFor("2026-12-24"), ["2026-12-24", "2026-12-26"]);
  assert.deepEqual(pickupDaysFor("2026-12-18"), ["2026-12-18", "2026-12-19"]);
});

test("the Christmas dressing comes down at midnight starting December 26", () => {
  assert.equal(isChristmasDress(az("2026-12-13T12:00:00")), true);
  assert.equal(isChristmasDress(az("2026-12-25T23:59:00")), true);
  assert.equal(isChristmasDress(az("2026-12-26T00:00:00")), false);
});
