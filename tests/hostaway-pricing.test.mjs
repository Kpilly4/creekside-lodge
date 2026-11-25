import test from "node:test";
import assert from "node:assert/strict";
import { bookingEngineMarkup, bookingNightlyPrice, bookingPriceRequest } from "../src/lib/hostaway/pricing-request.ts";

test("quotes the booking-engine rate rather than the unmarked calendar rate", () => {
  assert.deepEqual(bookingPriceRequest({ from: "2026-12-01", to: "2026-12-12", guests: 12 }, 1.07), {
    startingDate: "2026-12-01", endingDate: "2026-12-12", numberOfGuests: 12, version: 2, markup: 1.07,
  });
});

test("uses each listing's configured markup and does not invent one when absent", () => {
  const dates = { from: "2026-12-01", to: "2026-12-12", guests: 12 };
  assert.equal(bookingPriceRequest(dates, 1.12).markup, 1.12);
  for (const value of [undefined, null, 1]) {
    assert.equal(bookingPriceRequest(dates, value).markup, undefined);
    assert.equal(bookingEngineMarkup(value), 1);
  }
  for (const value of [NaN, Infinity, 0, -1, 0.9]) assert.throws(() => bookingPriceRequest(dates, value), /Invalid booking-engine markup/);
});

test("calendar prices use the same booking-engine markup, rounded to cents", () => {
  assert.equal(bookingNightlyPrice(999, 1.07), 1068.93);
  assert.equal(bookingNightlyPrice(1439.1, 1.07), 1539.84);
  assert.equal(bookingNightlyPrice(999), 999);
});
