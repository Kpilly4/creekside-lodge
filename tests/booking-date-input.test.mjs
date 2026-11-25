import test from "node:test";
import assert from "node:assert/strict";
import { parseTypedBookingDate } from "../src/components/forms/booking/booking-format.ts";

test("accepts explicit ISO dates and the displayed month-name format", () => {
  assert.equal(parseTypedBookingDate("2026-12-05"), "2026-12-05");
  assert.equal(parseTypedBookingDate("Dec 5, 2026"), "2026-12-05");
  assert.equal(parseTypedBookingDate("December 5 2026"), "2026-12-05");
  assert.equal(parseTypedBookingDate("  dec 5 2026  "), "2026-12-05");
});
test("rejects impossible, incomplete, and ambiguous date text", () => {
  for (const value of ["2026-02-30", "Feb 29, 2027", "Dec 5", "12/05/2026", "tomorrow", "2026-13-05", "2026-12-05 garbage"]) assert.equal(parseTypedBookingDate(value), undefined, value);
  assert.equal(parseTypedBookingDate("Feb 29, 2028"), "2028-02-29");
});
