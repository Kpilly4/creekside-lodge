import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { addDays, propertyToday } from "../src/lib/creekside/booking-rules.ts";

// Run the actual Next handlers. Only the outgoing Hostaway requests are simulated.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return nextResolve("data:text/javascript,export {};", context);
    if (specifier.startsWith("@/")) return nextResolve(new URL("../src/" + specifier.slice(2) + ".ts", import.meta.url).href, context);
    if (context.parentURL?.endsWith(".ts") && specifier.startsWith(".")) return nextResolve(specifier + ".ts", context);
    return nextResolve(specifier, context);
  },
});
const { getCancellationSections } = await import("../src/lib/creekside/cancellation-policy.ts");
const { getStayDetails } = await import("../src/lib/creekside/stay-details.ts");
const { stayOptions } = await import("../src/lib/content/stays.ts");
const { listingIds } = await import("../src/lib/creekside/listings.ts");
const { GET: calendar } = await import("../src/app/api/booking/calendar/route.ts");
const { POST: quote } = await import("../src/app/api/booking/quote/route.ts");
const { GET: checkout } = await import("../src/app/api/booking/checkout/route.ts");
hooks.deregister();

const origin = "https://creekside.test";
const from = addDays(propertyToday(), 7);
const draft = { stay: "full-house", from, to: addDays(from, 3), guests: 4 };
const request = (endpoint, values) => new Request(origin + "/api/booking/" + endpoint + "?" + new URLSearchParams(values));
const browse = (values = draft) => calendar(request("calendar", values));
const book = (values = draft) => checkout(request("checkout", values));
const price = (values = draft) => quote(new Request(origin + "/api/booking/quote", {
  method: "POST", headers: { Origin: origin }, body: JSON.stringify(values),
}));

function fixture(t, { seasonal = false } = {}) {
  const env = { HOSTAWAY_ACCOUNT_ID: "fixture", HOSTAWAY_API_KEY: "fixture", HOSTAWAY_ACCESS_TOKEN: "fixture", HOSTAWAY_BASE_URL: "https://hostaway.test/v1" };
  const previous = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
  Object.assign(process.env, env);
  const original = listingIds["full-house"];
  if (seasonal) listingIds["full-house"] = ["720001", "720002"];
  t.after(() => {
    listingIds["full-house"] = original;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const calls = [];
  const warnings = t.mock.method(console, "warn", () => {});
  const policyData = { id: 42, refundAmount: 100, timeDelta: -86400 };
  const listings = Object.values(listingIds).flat().map((id) => ({
    id, capacity: 18, total: 250,
    days: [1, 1, 1, 0].map((isAvailable, i) => ({
      date: addDays(from, i), isAvailable, minimumStay: 3, price: 100, reservationId: "PRIVATE",
    })),
  }));
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const url = new URL(String(input));
    assert.equal(url.origin, "https://hostaway.test");
    const policy = url.pathname.match(/^\/v1\/cancellationPolicies\/(\d+)$/);
    if (policy) {
      if (policy[1] === "99") return Response.json({ status: "fail" }, { status: 403 });
      return Response.json({ status: "success", result: {
        id: policy[1] === "42" ? policyData.id : policy[1], name: "Flexible", cancellationPolicyItem: [
          { refundAmount: policyData.refundAmount, refundType: "percentage", refundField: "totalPrice", timeDelta: policyData.timeDelta, event: "arrival" },
        ],
      } });
    }
    const [, id, resource] = url.pathname.match(/^\/v1\/listings\/(\d+)(?:\/(.*))?$/);
    const listing = listings.find((item) => item.id === id);
    init.signal?.throwIfAborted();
    calls.push({ id, resource, ttl: init.next?.revalidate });
    if (listing.offline || listing.failure === (resource ?? "listing")) {
      return Response.json({ status: "fail", result: "PRIVATE" }, { status: 403 });
    }
    if (resource === "calendar/priceDetails") {
      assert.equal(init.method, "POST");
      if (listing.stalledPrice) {
        return new Promise((_, reject) => {
          const watchdog = setTimeout(() => reject(new Error("Fixture deadline exceeded")), 1500);
          init.signal.addEventListener("abort", () => {
            clearTimeout(watchdog);
            reject(init.signal.reason);
          }, { once: true });
        });
      }
      return Response.json({ status: "success", result: { totalPrice: listing.total, components: listing.components } });
    }
    if (resource === "calendar") return Response.json({ status: "success", result: listing.days });
    const personCapacity = init.next?.revalidate > 0 ? listing.capacity : listing.freshCapacity ?? listing.capacity;
    return Response.json({ status: "success", result: { id, personCapacity, currencyCode: "CAD", minNights: 3, cancellationPolicyId: 42, ...listing.metadata } });
  });
  return { listings, calls, warnings, policyData };
}

for (const [stay, id] of Object.entries({ "full-house": "632958", "suite-a": "630972", "suite-b": "629965" })) {
  test(stay + " uses only its active listing and checks out on an occupied night", async (t) => {
    const { calls, listings } = fixture(t);
    const values = { ...draft, stay };
    listings.find((listing) => listing.id === id).days[2].minimumStay = 4;
    const response = await browse(values);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data.candidates.map((candidate) => candidate.id), [id]);
    assert.equal(data.partial, false);
    assert.doesNotMatch(JSON.stringify(data), /PRIVATE|reservationId|bookingEngineMarkup/);
    assert.equal((await price(values)).status, 200);
    const redirect = await book(values);
    assert.equal(redirect.status, 303);
    const url = new URL(redirect.headers.get("Location"));
    assert.equal(url.origin + url.pathname, "https://canmoreholidayrental.holidayfuture.com/checkout/" + id);
    assert.deepEqual(Object.fromEntries(url.searchParams), { start: from, end: draft.to, numberOfGuests: "4" });
    assert.ok(calls.every((call) => call.id === id));
    assert.deepEqual(calls.filter((c) => c.resource === "calendar").map((c) => c.ttl), [60, 0, 0]);
  });
}

test("one seasonal listing can serve a complete stay during a 403 on the other", async (t) => {
  const { listings: [off, prime], warnings } = fixture(t, { seasonal: true });
  prime.offline = true;
  const response = await browse();
  assert.equal(response.status, 200);
  const { candidates, partial, missingListings } = await response.json();
  assert.deepEqual(candidates.map(({ id }) => id), [off.id]);
  assert.equal(partial, true);
  assert.equal(missingListings, true);
  assert.ok(warnings.mock.calls.some(({ arguments: [, context] }) => context.listingId === prime.id && context.status === 403));
  assert.equal((await price()).status, 200);
  assert.equal(new URL((await book()).headers.get("Location")).pathname, "/checkout/" + off.id);
});

test("a failed alternative does not make an incomplete stay bookable", async (t) => {
  const { listings: [off, prime], calls } = fixture(t, { seasonal: true });
  prime.offline = true;
  off.days[1].isAvailable = 0;
  const response = await price();
  assert.equal(response.status, 502);
  assert.match((await response.json()).message, /confirm availability/);
  assert.equal((await book()).status, 502);
  assert.ok(!calls.some((call) => call.resource === "calendar/priceDetails"));
});

test("never stitches two healthy calendars into one stay", async (t) => {
  const { listings: [off, prime] } = fixture(t, { seasonal: true });
  off.days[1].isAvailable = 0;
  prime.days[0].isAvailable = 0;
  assert.equal((await (await browse()).json()).partial, false);
  assert.equal((await price()).status, 422);
  assert.equal((await book()).status, 422);
});

test("complete outage is retryable and does not leak provider details", async (t) => {
  const { listings, warnings } = fixture(t);
  listings[0].offline = true;
  for (const endpoint of [browse, price, book]) {
    const response = await endpoint();
    assert.equal(response.status, 502);
    assert.equal(response.headers.get("Location"), null);
    assert.doesNotMatch(await response.text(), /PRIVATE/);
  }
  assert.doesNotMatch(JSON.stringify(warnings.mock.calls.map((call) => call.arguments)), /PRIVATE/);
});

test("checkout rechecks a previously quoted stay", async (t) => {
  const { listings } = fixture(t);
  assert.equal((await price()).status, 200);
  listings[0].days[1].isAvailable = 0;
  assert.equal((await book()).status, 422);
});

test("invalid stays, guest counts and dates never reach Hostaway", async (t) => {
  const { calls } = fixture(t);
  for (const patch of [{ stay: "634226" }, { guests: 19 }, { to: from }, { to: addDays(from, 91) }]) {
    assert.equal((await price({ ...draft, ...patch })).status, 422);
    assert.equal((await book({ ...draft, ...patch })).status, 422);
  }
  assert.deepEqual(calls, []);
});

for (const [problem, corrupt] of [
  ["missing night", (days) => days.splice(1, 1)],
  ["missing departure", (days) => days.pop()],
  ["conflicting rows", (days) => days.unshift({ ...days[1], isAvailable: 0 })],
  ["reversed conflicting rows", (days) => days.push({ ...days[1], isAvailable: 0 })],
  ["boolean minimum", (days) => { days[0].minimumStay = true; }],
  ["array minimum", (days) => { days[0].minimumStay = [1]; }],
  ["negative maximum", (days) => { days[2].maximumStay = -1; }],
  ["invalid availability", (days) => { days[1].isAvailable = "unknown"; }],
  ["invalid departure flag", (days) => { days[3].closedOnDeparture = "unknown"; }],
]) {
  test(problem + " leaves valid dates visible and the stay unconfirmed", async (t) => {
    const { listings, calls } = fixture(t);
    corrupt(listings[0].days);
    const data = await (await browse()).json();
    assert.equal(data.partial, true);
    assert.equal(data.missingListings, false);
    assert.equal(data.candidates[0].days.length, 3);
    assert.equal((await price()).status, 502);
    assert.equal((await book()).status, 502);
    assert.ok(!calls.some((call) => call.resource === "calendar/priceDetails"));
  });
}

test("a reduced capacity prevents pricing and handoff even with older browsing metadata", async (t) => {
  const { listings, calls } = fixture(t);
  listings[0].freshCapacity = 2;
  assert.equal((await (await browse()).json()).candidates[0].capacity, 18);
  const response = await price();
  assert.equal(response.status, 422);
  assert.match((await response.json()).message, /up to 2 guests/);
  assert.equal((await book()).status, 422);
  assert.ok(!calls.some((call) => call.resource === "calendar/priceDetails"));
});

test("a pricing failure is logged with its listing and no sensitive details", async (t) => {
  const { listings, warnings } = fixture(t);
  listings[0].failure = "calendar/priceDetails";
  const response = await price();
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /PRIVATE/);
  assert.ok(warnings.mock.calls.some(({ arguments: [, context] }) =>
    context.listingId === "632958" && context.status === 403 && context.path.endsWith("/priceDetails")));
  assert.doesNotMatch(JSON.stringify(warnings.mock.calls.map((call) => call.arguments)), /PRIVATE/);
});

test("pricing can fall back to a second eligible listing for the entire stay", async (t) => {
  const { listings: [off, prime] } = fixture(t, { seasonal: true });
  off.failure = "calendar/priceDetails";
  prime.total = 300;
  const response = await price();
  assert.equal(response.status, 200);
  assert.equal((await response.json()).total, 300);
  assert.equal(new URL((await book()).headers.get("Location")).pathname, "/checkout/" + prime.id);
});

test("a changed price or listing requires review instead of a silent redirect", async (t) => {
  const { listings: [off, prime] } = fixture(t, { seasonal: true });
  off.offline = true;
  const { reference } = await (await price()).json();
  assert.ok(reference);
  const reviewed = { ...draft, reference };
  assert.equal((await book(reviewed)).status, 303);
  prime.total += 10;
  assert.equal((await book(reviewed)).status, 409);
  prime.total -= 10;
  off.offline = false;
  const response = await book(reviewed);
  assert.equal(response.status, 409);
  assert.equal(response.headers.get("Location"), null);
});

test("browser recovery returns to the selected dates and stay if checkout changes", async (t) => {
  const { listings } = fixture(t);
  const { reference } = await (await price()).json();
  const input = request("checkout", { ...draft, reference });
  input.headers.set("Accept", "text/html");
  listings[0].total = 499;
  const response = await checkout(input);
  const url = new URL(response.headers.get("Location"), origin);
  assert.equal(url.origin, origin);
  assert.equal(url.hash, "#reserve");
  assert.equal(url.searchParams.get("review"), "changed");
  assert.equal(url.searchParams.get("stay"), draft.stay);
  assert.equal(url.searchParams.get("from"), draft.from);
  assert.equal(url.searchParams.get("to"), draft.to);
  assert.equal(url.searchParams.get("guests"), "4");
  listings[0].offline = true;
  const failed = await checkout(input);
  assert.equal(new URL(failed.headers.get("Location"), origin).searchParams.get("review"), "unconfirmed");
});

test("same-origin local preview accepts Next's normalized loopback URL and rejects other origins", async (t) => {
  const { calls } = fixture(t);
  const preview = (origin) => quote(new Request("http://localhost:3775/api/booking/quote", {
    method: "POST", headers: { host: "127.0.0.1:3775", origin }, body: JSON.stringify(draft),
  }));
  assert.equal((await preview("https://other.example")).status, 403);
  assert.equal((await preview("http://127.0.0.1:3776")).status, 403);
  assert.equal(calls.length, 0);
  assert.equal((await preview("http://127.0.0.1:3775")).status, 200);
});

test("an abandoned calendar request stops waiting for Hostaway", async (t) => {
  fixture(t);
  const controller = new AbortController();
  const input = new Request(request("calendar", draft), { signal: controller.signal });
  const pending = calendar(input);
  controller.abort();
  assert.equal((await pending).status, 502);
});

test("valid nightly limits can be digits and isAvailable takes precedence over status", async (t) => {
  const { listings: [listing] } = fixture(t);
  listing.metadata = { id: Number(listing.id) };
  Object.assign(listing.days[0], { minimumStay: "3", maximumStay: "7", status: "reserved" });
  assert.equal((await price()).status, 200);
  assert.equal((await book()).status, 303);
});

test("a missing daily maximum uses the listing limit and a daily override takes precedence", async (t) => {
  const { listings: [house] } = fixture(t);
  house.metadata = { minNights: 1, maxNights: 2 };
  for (const day of house.days) day.minimumStay = 1;
  assert.equal((await price()).status, 422);
  assert.equal((await book()).status, 422);

  for (const day of house.days) day.maximumStay = 3;
  assert.equal((await price()).status, 200);
  assert.equal((await book()).status, 303);
});

test("unverifiable listing metadata cannot price or redirect a booking", async (t) => {
  const { listings: [listing], calls } = fixture(t);
  for (const metadata of [
    { id: 629965 }, { id: [listing.id] }, { isBookingEngineActive: 0 }, { personCapacity: 0 },
    { currencyCode: ["CAD"] }, { bookingEngineMarkup: -1 }, { minNights: true }, { maxNights: -1 },
  ]) {
    listing.metadata = metadata;
    assert.equal((await price()).status, 502);
    assert.equal((await book()).status, 502);
  }
  assert.ok(!calls.some((call) => call.resource === "calendar/priceDetails"));
});

const deposit = { title: "Damage deposit", total: 500, isIncludedInTotalPrice: 0 };
test("invalid fees never disappear from an otherwise valid price", async (t) => {
  const { listings: [listing] } = fixture(t);
  for (const patch of [
    { total: "invalid" }, { title: {} }, { title: "" }, { name: [] },
    { isIncludedInTotalPrice: "unknown" }, { isRefundable: "unknown" },
  ]) {
    listing.components = [{ ...deposit, ...patch }];
    assert.equal((await price()).status, 502);
    assert.equal((await book()).status, 502);
  }
});

test("separate charges must match by identity, amount and count regardless of order", async (t) => {
  const { listings: [listing] } = fixture(t);
  const fee = { title: "Service fee", total: 50, isIncludedInTotalPrice: false };
  listing.components = [deposit, fee];
  const { reference } = await (await price()).json();
  listing.components.reverse();
  assert.equal((await book({ ...draft, reference })).status, 303);
  for (const change of [{ title: "Cleaning fee" }, { isRefundable: false }, { total: 600 }, { isIncludedInTotalPrice: 1 }]) {
    listing.components = [{ ...deposit, ...change }, fee];
    assert.equal((await book({ ...draft, reference })).status, 409);
  }
  listing.components = [deposit, fee, fee];
  assert.equal((await book({ ...draft, reference })).status, 409);
});

test("expired and ambiguous checkouts return browsers to a safe selection without old dates", async (t) => {
  const { calls } = fixture(t);
  for (const data of [{ ...draft, from: addDays(propertyToday(), -1) }, { ...draft, guests: "1e1" }, { ...draft, to: addDays(from, 91) }]) {
    assert.equal((await book(data)).status, 422);
    const req = request("checkout", data);
    req.headers.set("Accept", "text/html");
    const response = await checkout(req);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    const url = new URL(response.headers.get("Location"), origin);
    assert.equal(url.origin, origin);
    assert.equal(url.hash, "#reserve");
    assert.equal(url.searchParams.get("review"), "invalid");
    assert.equal(url.searchParams.get("stay"), draft.stay);
    assert.ok(!url.searchParams.has("from") && !url.searchParams.has("to"));
  }
  const duplicate = new Request(request("checkout", draft).url + "&stay=suite-a");
  assert.equal((await checkout(duplicate)).status, 422);
  assert.deepEqual(calls, []);
});

test("explicit refundability survives normalization for the guest breakdown", async (t) => {
  const { listings: [listing] } = fixture(t);
  for (const flag of [0, 1]) {
    listing.components = [{ ...deposit, isRefundable: flag }];
    const data = await (await price()).json();
    assert.equal(data.components[0].refundable, !!flag);
  }
});

test("a stalled price leaves time to verify another whole stay at quote and checkout", async (t) => {
  const { listings: [slow, healthy], warnings } = fixture(t, { seasonal: true });
  slow.stalledPrice = true;
  // Compress real deadlines together, keeping the same relative time budgets.
  const timeout = AbortSignal.timeout.bind(AbortSignal);
  t.mock.method(AbortSignal, "timeout", (ms) => timeout(Math.max(1, Math.ceil(ms / 50))));
  const response = await price();
  assert.equal(response.status, 200);
  const { reference } = await response.json();
  const redirect = await book({ ...draft, reference });
  assert.equal(redirect.status, 303);
  assert.equal(new URL(redirect.headers.get("Location")).pathname, "/checkout/" + healthy.id);
  assert.equal(warnings.mock.calls.filter(({ arguments: [, info] }) => info.operation === "pricing" && info.listingId === slow.id).length, 2);
});

test("cancellation terms remain specific for every fully verified stay", async (t) => {
  const { listings: [, alternate, suiteA] } = fixture(t, { seasonal: true });
  const shared = await getCancellationSections();
  assert.equal(shared.length, 1);
  assert.match(shared[0].body, /full refund/);
  alternate.offline = true;
  suiteA.metadata = { cancellationPolicyId: 99 };
  const sections = await getCancellationSections();
  assert.deepEqual(sections.map(({ heading }) => heading), ["Full House", "Suite A", "Suite B"]);
  for (const section of sections.slice(0, 2)) {
    assert.match(section.body, /checkout/);
    assert.doesNotMatch(section.body, /full refund/);
  }
  assert.match(sections[2].body, /full refund/);
});

test("missing or malformed refund rules defer to checkout while an explicit zero is valid", async (t) => {
  const { policyData } = fixture(t);
  for (const value of [null, "", "  ", false, [], "invalid"]) {
    Object.assign(policyData, { timeDelta: value, refundAmount: 100 });
    assert.match((await getCancellationSections())[0].body, /checkout/);
    Object.assign(policyData, { timeDelta: -86400, refundAmount: value });
    assert.match((await getCancellationSections())[0].body, /checkout/);
  }
  Object.assign(policyData, { timeDelta: "0", refundAmount: "100" });
  assert.equal((await getCancellationSections())[0].body, "Cancel before arrival for a full refund.");
});

test("terms for a different listing or policy cannot promise a refund", async (t) => {
  const { listings: [house, suiteA], policyData } = fixture(t);
  house.metadata = { id: suiteA.id };
  const sections = await getCancellationSections();
  assert.match(sections[0].body, /checkout/);
  assert.match(sections[1].body, /full refund/);

  house.metadata = {};
  suiteA.metadata = { cancellationPolicyId: 44 };
  policyData.id = 43;
  const mismatched = await getCancellationSections();
  assert.match(mismatched[0].body, /checkout/);
  assert.match(mismatched[1].body, /full refund/);
});

test("Full House keeps live property content from a healthy alternative and local copy on total outage", async (t) => {
  const { listings: [first, second] } = fixture(t, { seasonal: true });
  const house = stayOptions.find((option) => option.value === "full-house");
  first.metadata = { description: "Verified Full House details" };
  second.offline = true;
  assert.equal((await getStayDetails(house)).overview, "Verified Full House details");
  first.offline = true;
  assert.equal((await getStayDetails(house)).overview, house.description);
});
