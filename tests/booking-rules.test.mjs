import test from "node:test";
import assert from "node:assert/strict";
import { addDays, bookingRangeProblem, canArrive, isDate, matchingCandidate, nightCount, parseDraft, restoreBookingDraft, stayProblem } from "../src/lib/creekside/booking-rules.ts";

import { isBookingDateDisabled, selectBookingDate } from "../src/lib/creekside/booking-selection.ts";

const makeCandidate = (changes = {}) => ({ id: "test", capacity: 6, currency: "CAD", days: Array.from({ length: 8 }, (_, i) => ({ date: addDays("2027-05-01", i), available: true, minimumStay: 3, closedOnArrival: false, closedOnDeparture: false })), ...changes });
test("rejects impossible dates and malformed stored selections", () => {
  assert.equal(isDate("2027-02-30"), false);
  assert.equal(isDate("2028-02-29"), true);
  assert.equal(parseDraft({ stay: "other", guests: 2 }), undefined);
  assert.equal(parseDraft({ stay: "full-house", guests: 18 })?.guests, 18);
  assert.equal(parseDraft({ stay: "full-house", guests: 19 }), undefined);
  assert.equal(parseDraft({ stay: "suite-a", guests: 6, from: "2027-05-03", to: "2027-05-02" }), undefined);
});
test("restores guest and stay preferences while dropping expired check-in dates", () => {
  const today = "2026-12-01";
  const preferences = { stay: "full-house", guests: 12 };
  assert.deepEqual(restoreBookingDraft({ ...preferences, from: "2026-11-26", to: "2026-11-30" }, today), preferences);
  assert.deepEqual(restoreBookingDraft({ ...preferences, from: "2026-11-30" }, today), preferences);
  assert.deepEqual(restoreBookingDraft({ ...preferences, from: "2026-11-30", to: "2026-12-03" }, today), preferences);
  const upcoming = { ...preferences, from: today, to: "2026-12-03" };
  assert.deepEqual(restoreBookingDraft(upcoming, today), upcoming);
});
test("counts civil nights correctly across daylight saving changes", () => {
  assert.equal(nightCount("2027-03-13", "2027-03-16"), 3);
  assert.equal(nightCount("2027-11-06", "2027-11-09"), 3);
});
test("permits checkout on an occupied night, but never staying that night", () => {
  const candidate = makeCandidate(); candidate.days[3].available = false;
  assert.equal(stayProblem(candidate, "2027-05-01", "2027-05-04"), undefined);
  assert.match(stayProblem(candidate, "2027-05-01", "2027-05-05"), /unavailable night/);
});
test("uses the arrival minimum while respecting nightly availability and maximums", () => {
  const candidate = makeCandidate();
  assert.match(stayProblem(candidate, "2027-05-01", "2027-05-03"), /at least 3/);
  candidate.days[1].minimumStay = 4;
  assert.equal(stayProblem(candidate, "2027-05-01", "2027-05-04"), undefined);
  assert.match(stayProblem(candidate, "2027-05-02", "2027-05-05"), /at least 4/);
  candidate.days[1].minimumStay = 3; candidate.days[1].maximumStay = 2;
  assert.match(stayProblem(candidate, "2027-05-01", "2027-05-04"), /up to 2/);
  delete candidate.days[1].maximumStay; candidate.days[0].closedOnArrival = true;
  assert.match(stayProblem(candidate, "2027-05-01", "2027-05-04"), /Check-in/);
  candidate.days[0].closedOnArrival = false; candidate.days[3].closedOnDeparture = true;
  assert.match(stayProblem(candidate, "2027-05-01", "2027-05-04"), /Check-out/);
});
test("Hostaway permits the Full House and Suite A stays crossing a higher minimum", () => {
  for (const [from, to, minimums] of [
    ["2027-01-30", "2027-02-02", [3, 3, 4, 4]],
    ["2027-02-11", "2027-02-13", [2, 3, 3]],
  ]) {
    const candidate = makeCandidate();
    candidate.days = minimums.map((minimumStay, i) => ({ ...candidate.days[i], date: addDays(from, i), minimumStay }));
    assert.equal(bookingRangeProblem([candidate], from, to), undefined);
    assert.match(stayProblem(candidate, from, addDays(to, -1)), /at least/);
    candidate.days[1].available = false;
    assert.match(stayProblem(candidate, from, to), /unavailable/);
  }
});
test("never joins the two seasonal Full House calendars into a false stay", () => {
  const off = makeCandidate({ id: "off" }); const prime = makeCandidate({ id: "prime" });
  off.days.forEach((day, i) => { day.available = i < 2; });
  prime.days.forEach((day, i) => { day.available = i >= 2; });
  assert.equal(matchingCandidate([off, prime], "2027-05-01", "2027-05-05"), undefined);
  assert.equal(matchingCandidate([off, prime], "2027-05-03", "2027-05-06")?.id, "prime");
});
test("missing calendar days remain unavailable", () => {
  const candidate = makeCandidate(); candidate.days.splice(1, 1);
  assert.match(stayProblem(candidate, "2027-05-01", "2027-05-04"), /unavailable/);
});

test("clicking the selected check-in edits it while keeping checkout fixed", () => {
  const selection = { from: "2027-05-02", to: "2027-05-05", step: "arrival" };
  const editing = selectBookingDate(selection, selection.from);
  assert.deepEqual(editing, { ...selection, step: "edit-arrival", action: "edit-arrival" });
  for (const from of ["2027-05-01", "2027-05-04"]) {
    assert.deepEqual(selectBookingDate(editing, from), { ...selection, from, action: "finish" });
  }
  for (const date of ["2027-05-05", "2027-05-06"]) {
    assert.deepEqual(selectBookingDate(editing, date), { ...editing, action: "keep" });
  }
  assert.deepEqual(selectBookingDate(editing, selection.from), { ...selection, action: "cancel-edit" });
});
test("clicking a lone check-in clears it", () => {
  assert.deepEqual(selectBookingDate({ from: "2027-05-01", step: "departure" }, "2027-05-01"), { from: undefined, to: undefined, step: "arrival", action: "clear" });
});
test("clicking selected check-out keeps check-in and allows a replacement checkout", () => {
  const reopened = selectBookingDate({ from: "2027-05-01", to: "2027-05-04", step: "arrival" }, "2027-05-04");
  assert.deepEqual(reopened, { from: "2027-05-01", to: undefined, step: "departure", action: "reopen" });
  assert.deepEqual(selectBookingDate(reopened, "2027-05-05"), { from: "2027-05-01", to: "2027-05-05", step: "arrival", action: "finish" });
});
test("another date after check-in moves checkout in one click", () => {
  const selection = { from: "2027-05-01", to: "2027-05-16", step: "arrival" };
  for (const to of ["2027-05-13", "2027-05-17"]) {
    assert.deepEqual(selectBookingDate(selection, to), { from: "2027-05-01", to, step: "arrival", action: "finish" });
  }
});
test("checkout-only and newly unavailable endpoints remain removable", () => {
  const candidate = makeCandidate(); candidate.days[3].available = false; candidate.days[3].closedOnArrival = true;
  assert.equal(canArrive(candidate, "2027-05-04"), false);
  const selection = { from: "2027-05-01", to: "2027-05-04", step: "arrival" };
  const calendar = { today: "2027-05-01", last: "2027-06-01", candidates: [candidate] };
  assert.equal(isBookingDateDisabled("2027-05-04", selection, calendar), false);
  candidate.days[0].available = false;
  assert.equal(isBookingDateDisabled("2027-05-01", selection, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-04", { ...selection, to: undefined }, calendar), false);
});
test("while loading, only selected endpoints can be activated to remove them", () => {
  const selection = { from: "2027-05-01", to: "2027-05-04", step: "arrival" };
  const calendar = { today: "2027-05-01", last: "2027-06-01" };
  assert.equal(isBookingDateDisabled("2027-05-01", selection, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-04", selection, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-05", selection, calendar), true);
});
test("known unavailable dates remain selectable but unknown dates are disabled", () => {
  const candidate = makeCandidate(); candidate.days[4].available = false;
  const selection = { from: "2027-05-01", step: "departure" };
  const calendar = { today: "2027-05-01", last: "2027-06-01", candidates: [candidate] };
  assert.equal(isBookingDateDisabled("2027-05-02", selection, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-04", selection, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-06", selection, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-05", { from: "2027-05-02", step: "departure" }, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-05", { from: "2027-05-01", step: "arrival" }, calendar), false);
  assert.equal(isBookingDateDisabled("2027-05-20", selection, calendar), true);
});

test("invalid ranges stay selected and return availability or minimum-stay feedback", () => {
  const candidate = makeCandidate(); candidate.days[4].available = false;
  const selection = { from: "2027-05-01", step: "departure" };
  for (const date of ["2027-05-02", "2027-05-06"]) assert.deepEqual(selectBookingDate(selection, date), { from: "2027-05-01", to: date, step: "arrival", action: "finish" });
  assert.match(bookingRangeProblem([candidate], "2027-05-01", "2027-05-02"), /at least 3 nights/);
  assert.match(bookingRangeProblem([candidate], "2027-05-01", "2027-05-06"), /unavailable dates/);
  assert.equal(bookingRangeProblem([candidate], "2027-05-01", "2027-05-05"), undefined);
  assert.equal(bookingRangeProblem([candidate], "2027-06-01", "2027-06-05"), undefined);
});

test("the homepage date icons only change the requested endpoint", () => {
  const from = "2027-05-01", to = "2027-05-07", date = "2027-05-03";
  assert.deepEqual(selectBookingDate({ from, step: "edit-arrival" }, date), { from: date, to: undefined, step: "departure", action: "start" });
  assert.deepEqual(selectBookingDate({ from, to, step: "edit-departure" }, date), { from, to: date, step: "arrival", action: "finish" });
  assert.equal(selectBookingDate({ from, to, step: "edit-departure" }, from).action, "keep");
  assert.equal(selectBookingDate({ from, to, step: "edit-departure" }, to).action, "cancel-edit");
});

test("only gaps in the selected stay defer the decision to a fresh quote", () => {
  const candidate = makeCandidate();
  candidate.days.splice(1, 1);
  assert.equal(bookingRangeProblem([candidate], "2027-05-01", "2027-05-04"), undefined);
  assert.match(bookingRangeProblem([candidate], "2027-05-04", "2027-05-05"), /at least 3/);
});
