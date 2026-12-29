import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test, before, after } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import { addDays, bookingCapacityMessage, nightCount, propertyToday } from "../../src/lib/creekside/booking-rules.ts";

// Run after npm run build. The browser only talks to the local app and test fixtures.
const port = "3775";
const origin = "http://127.0.0.1:" + port;
const today = propertyToday();
const nextMonth = new Date(today + "T12:00:00Z");
nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1, 3);
const from = nextMonth.toISOString().slice(0, 10);
const to = addDays(from, 3);
const draft = { from, to, stay: "full-house", guests: 12 };
const listings = { "full-house": ["632958", 18], "suite-a": ["630972", 6], "suite-b": ["629965", 12] };
const book = 'a[href^="/api/booking/checkout"]';
const day = (key) => '[data-booking-day="' + key + '"]';
let server, browser;

before(async () => {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], {
    windowsHide: true, stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NODE_ENV: "production",
      HOSTAWAY_BASE_URL: origin + "/fixture-disabled", HOSTAWAY_ACCOUNT_ID: "fixture",
      HOSTAWAY_API_KEY: "fixture", HOSTAWAY_ACCESS_TOKEN: "fixture" },
  });
  for (let i = 0; i < 90; i++) {
    if (server.exitCode !== null) throw Error("Check the production build and port " + port);
    const response = await fetch(origin + "/robots.txt").catch(() => null);
    if (response?.ok) break;
    await delay(150);
  }
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.kill();
});

async function visit(t, { width = 390, height = width === 320 ? 568 : 844, path = "/stays/full-house", saved, state = {} } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, timezoneId: "America/Edmonton",
    reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768,
    storageState: saved ? {
      cookies: [],
      origins: [{ origin, localStorage: [{ name: "creekside-booking-v2", value: JSON.stringify(saved) }] }],
    } : undefined,
  });
  t.after(() => context.close());
  context.setDefaultTimeout(6000);
  if (state.blockStorage) await context.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
  });
  const page = await context.newPage();
  const quotes = [];
  await context.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin || ["image", "media"].includes(req.resourceType())) return route.abort();
    if (url.pathname === "/api/booking/calendar") {
      if (state.timeout) return route.fulfill({ status: 504, contentType: "text/html", body: "<html>Gateway failure</html>" });
      const params = Object.fromEntries(url.searchParams);
      assert.ok(params.from >= addDays(today, -31) && params.to <= addDays(today, 730));
      assert.ok(nightCount(params.from, params.to) <= 100);
      const days = [];
      for (let date = params.from; date <= params.to; date = addDays(date, 1)) {
        if (date === state.gap) continue;
        days.push({ date, available: date !== state.blocked, minimumStay: 3, price: 300,
          closedOnArrival: date === state.noArrival, closedOnDeparture: date === state.noDeparture });
      }
      const [id, capacity] = listings[params.stay];
      const candidates = [{ id, capacity: state.calendarCapacity ?? capacity, currency: state.currency ?? "CAD", days }];
      if (state.calendarGate) await state.calendarGate;
      return route.fulfill({ json: { today, partial: !!state.partial, missingListings: !!state.missingListings, candidates } });
    }
    if (url.pathname === "/api/booking/quote") {
      const q = req.postDataJSON();
      quotes.push(q.stay);
      if (state.quoteError) return route.fulfill({ status: 502, json: { message: "Please retry your quote." } });
      if (state.quoteMinimum && nightCount(q.from, q.to) < state.quoteMinimum) {
        return route.fulfill({ status: 422, json: { message: "These dates require at least " + state.quoteMinimum + " nights." } });
      }
      if (state.quoteBlocked >= q.from && state.quoteBlocked < q.to) {
        return route.fulfill({ status: 422, json: { message: "Those dates include an unavailable night." } });
      }
      const capacity = state.quoteCapacity ?? listings[q.stay][1];
      if (q.guests > capacity) {
        return route.fulfill({ status: 422, json: { message: bookingCapacityMessage(q.stay, capacity, q.guests) } });
      }
      const total = { "full-house": 12189.17, "suite-a": 1200, "suite-b": 1800 }[q.stay];
      return route.fulfill({ json: {
        reference: state.noReference ? undefined : "fixture-" + q.stay,
        total, currency: state.currency ?? "CAD",
        nights: state.nights ?? nightCount(q.from, q.to),
        components: state.components ?? [],
      } });
    }
    if (url.pathname.startsWith("/api/")) return route.abort();
    return route.continue();
  });
  await page.goto(origin + path, { waitUntil: "domcontentloaded" });
  const dialog = page.getByRole("dialog");
  const footer = page.locator("aside:visible").last();
  const dates = footer.locator('button[aria-haspopup="dialog"]');
  return { page, dialog, footer, dates, quotes };
}

test("enlarged text keeps the guest count separate from Suite B", async (t) => {
  const { page, dialog } = await visit(t, { width: 320, path: "/#reserve", saved: draft });
  await dialog.locator(book).waitFor();
  await page.addStyleTag({ content: "html { font-size: 20px }" });
  const bounds = await dialog.locator(book).boundingBox();
  assert.ok(bounds.x + bounds.width <= 320 && bounds.y + bounds.height <= 568, "Book must fit the visible screen");
  const guests = dialog.getByRole("combobox");
  const label = await guests.getByText("12 guests", { exact: true }).boundingBox();
  await page.touchscreen.tap(label.x + 5, label.y + label.height / 2);
  await page.getByRole("option", { name: "10 guests", exact: true }).tap();
  const updated = await selection(dialog);
  assert.equal(updated.get("stay"), "full-house");
  assert.equal(updated.get("guests"), "10");
  await dialog.getByRole("tab", { name: "Suite B" }).tap();
  assert.equal((await selection(dialog)).get("stay"), "suite-b");
});

test("enlarged tablet text keeps the header and date inputs usable across a layout change", async (t) => {
  const { page, dialog } = await visit(t, { path: "/", width: 768, saved: draft });
  await page.addStyleTag({ content: "html { font-size: 24px }" });
  const arrival = page.locator("#reserve input").first();
  await page.waitForFunction((date) => document.querySelector("#reserve input")?.value === date, from);
  assert.ok(await arrival.evaluate((input) => input.scrollWidth <= input.clientWidth + 1));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 768));
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await dialog.waitFor();
  await page.setViewportSize({ width: 1180, height: 820 });
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("navigation", { name: "Main navigation" }).waitFor();
  assert.equal(await arrival.inputValue(), from);
});

test("Escape after tapping the mobile price details keeps the same checkout", async (t) => {
  const { page, footer } = await visit(t, { saved: draft });
  const link = await footer.locator(book).getAttribute("href");
  const details = footer.getByRole("button", { name: "Details", exact: true });
  await details.tap();
  await footer.locator("dl").waitFor();
  await page.keyboard.press("Escape");
  await footer.locator("dl").waitFor({ state: "hidden" });
  assert.ok(await details.evaluate((button) => document.activeElement === button));
  assert.equal(await footer.locator(book).getAttribute("href"), link);
});

test("Tab reaches Clear, Details and Book after previewing a longer stay", async (t) => {
  const { page, dialog } = await visit(t, { path: "/#reserve", width: 1280, saved: draft });
  await dialog.locator(book).waitFor();
  await dialog.locator(day(addDays(to, 1)) + ":enabled").waitFor();
  await dialog.locator(day(to)).press("ArrowRight");
  await dialog.locator("[data-preview-endpoint]").waitFor();
  for (const control of [
    dialog.getByRole("button", { name: "Clear booking selections" }),
    dialog.getByRole("button", { name: "Details", exact: true }),
    dialog.locator(book),
  ]) {
    await page.keyboard.press("Tab");
    assert.ok(await control.evaluate((node) => node === document.activeElement));
  }
  await dialog.locator("[data-preview-endpoint]").waitFor({ state: "hidden" });
});

test("desktop Dates returns to the arrival chosen in the second drawer month", async (t) => {
  const { page, dialog, footer } = await visit(t, { width: 1280 });
  await page.locator("[data-booking-day]:enabled").first().waitFor();
  await page.locator("header button:visible").filter({ hasText: /^Book/i }).first().click();
  await dialog.locator(day(from) + ":enabled").click();
  await dialog.locator(day(to) + ":enabled").click();
  const link = await dialog.locator(book).getAttribute("href");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await footer.getByRole("button", { name: /change dates/i }).click();
  await page.locator(day(from) + ":visible").waitFor();
  assert.equal(await footer.locator(book).getAttribute("href"), link);
});

test("both dates fit the desktop panel across New Year", async (t) => {
  const year = Number(addDays(today, 4).slice(0, 4));
  const saved = { ...draft, from: year + "-12-29", to: (year + 1) + "-01-03" };
  const { footer } = await visit(t, { width: 1024, saved });
  await footer.locator(book).waitFor();
  const dates = footer.getByRole("button", { name: /change dates/i });
  assert.match(await dates.innerText(), /Dec 29.*Jan 3/s);
  assert.deepEqual(await dates.locator("span").evaluateAll((spans) =>
    spans.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent)), []);
});

test("closing after tablet rotation returns focus to the visible Dates control", async (t) => {
  const { page, dialog, footer, dates } = await visit(t, { width: 820, saved: draft });
  const link = await footer.locator(book).getAttribute("href");
  await dates.press("Enter");
  await dialog.locator(book).waitFor();
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await footer.locator('button[aria-controls="available-days"]:focus').waitFor();
  assert.equal(await footer.locator(book).getAttribute("href"), link);
});

test("Suite B keeps the same dates, guests, price and Book link after closing, reopening and reloading", async (t) => {
  const { page, dialog, footer, dates, quotes } = await visit(t);
  await page.locator("[data-booking-day]:enabled").first().waitFor({ state: "attached" });
  await dates.tap();
  await dialog.getByRole("tab", { name: "Suite B" }).tap();
  await dialog.getByRole("button", { name: /next month/i }).tap();
  await dialog.locator(day(from) + ":enabled").tap();
  await dialog.locator(day(to) + ":enabled").tap();
  const link = await dialog.locator(book).getAttribute("href");
  const params = new URL(link, origin).searchParams;
  assert.equal(params.get("stay"), "suite-b");
  assert.equal(params.get("from"), from);
  assert.equal(params.get("to"), to);
  assert.equal(params.get("guests"), "12");
  assert.equal(params.get("reference"), "fixture-suite-b");
  await dialog.getByRole("button", { name: "Close availability drawer" }).tap();
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await footer.locator(book).getAttribute("href"), link);
  assert.match(await footer.innerText(), /Suite B/);
  assert.match(await footer.innerText(), /1,800/);
  assert.deepEqual(quotes, ["suite-b"]);
  await dates.tap();
  await dialog.getByRole("tab", { name: "Suite B", selected: true }).waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.ok(await dates.evaluate((button) => button === document.activeElement));
  await page.reload();
  assert.equal(await footer.locator(book).getAttribute("href"), link);
  await page.goto(origin + "/stays/suite-a");
  await footer.getByText(/up to 6 guests/i).waitFor();
  assert.equal(await footer.locator(book).count(), 0);
});

test("viewing another stay in a second browser tab cannot change the first tab on refresh", async (t) => {
  const { page, dialog, dates, footer } = await visit(t, { saved: draft });
  await footer.locator(book).waitFor();
  await dates.tap();
  await dialog.getByRole("tab", { name: "Suite B" }).tap();
  const selected = await dialog.locator(book).getAttribute("href");
  assert.equal(new URL(selected, origin).searchParams.get("stay"), "suite-b");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });

  const other = await page.context().newPage();
  await other.goto(origin + "/stays/suite-b");
  await other.locator("aside:visible").locator(book).waitFor();
  await page.reload();
  assert.equal(await footer.locator(book).getAttribute("href"), selected);
  assert.match(await footer.innerText(), /Suite B/);
  assert.match(await footer.innerText(), /1,800/);
});

test("a checkout review in another tab preserves the original selection and returning guest preferences", async (t) => {
  const { page, dialog, dates, footer } = await visit(t, { saved: draft });
  await footer.locator(book).waitFor();
  await dates.tap();
  await dialog.getByRole("tab", { name: "Suite B" }).tap();
  const selected = await dialog.locator(book).getAttribute("href");

  const review = await page.context().newPage();
  const params = new URLSearchParams({
    stay: "suite-a", guests: "4", from: addDays(from, 1), to: addDays(to, 1), review: "changed",
  });
  await review.goto(origin + "/?" + params + "#reserve");
  const recovered = review.getByRole("dialog");
  await recovered.getByText(/Your quote has changed/).waitFor();
  const reviewed = new URL(await recovered.locator(book).getAttribute("href"), origin);
  for (const key of ["stay", "guests", "from", "to"]) {
    assert.equal(reviewed.searchParams.get(key), params.get(key));
  }

  const returning = await page.context().newPage();
  await returning.goto(origin + "/#reserve");
  assert.equal(await returning.getByRole("dialog").locator(book).getAttribute("href"), selected);
  await page.reload();
  assert.equal(await footer.locator(book).getAttribute("href"), selected);
});

test("clearing one tab and editing another keeps both choices through reloads", async (t) => {
  const { page, dialog } = await visit(t, { path: "/#reserve", saved: draft });
  await dialog.locator(book).waitFor();
  const other = await page.context().newPage();
  await other.goto(origin + "/#reserve");
  const comparison = other.getByRole("dialog");
  await comparison.locator(book).waitFor();

  await dialog.getByRole("button", { name: "Clear booking selections" }).tap();
  await other.reload();
  await comparison.locator(book).waitFor();
  await comparison.getByRole("tab", { name: "Suite B" }).tap();
  const selected = await comparison.locator(book).getAttribute("href");
  assert.equal(new URL(selected, origin).searchParams.get("stay"), "suite-b");

  await page.reload();
  await dialog.getByText(/Select dates to see a quote/).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  await other.reload();
  assert.equal(await comparison.locator(book).getAttribute("href"), selected);
});

test("a recovered drawer retries a previously refused stay after a cancellation", async (t) => {
  const state = { blocked: from, quoteBlocked: from };
  const { page, dialog, dates, quotes } = await visit(t, { saved: draft, state });
  await page.locator(day(from) + "[data-unavailable]").waitFor({ state: "attached" });
  await page.getByText(/include an unavailable night/).first().waitFor({ state: "attached" });
  Object.assign(state, { blocked: undefined, quoteBlocked: undefined });
  await dates.tap();
  await dialog.locator(book).waitFor();
  assert.deepEqual(quotes, ["full-house", "full-house"]);
});

for (const [restriction, cached] of [
  ["blocked night", { blocked: addDays(from, 1) }],
  ["capacity", { calendarCapacity: 3 }],
  ["arrival restriction", { noArrival: from }],
  ["departure restriction", { noDeparture: to }],
]) {
  test("a cached " + restriction + " cannot veto a fresh quote", async (t) => {
    const { page, footer, quotes } = await visit(t, { width: 1280, saved: draft, state: cached });
    await page.locator(day(from) + ":enabled").waitFor();
    const params = await selection(footer);
    assert.equal(params.get("reference"), "fixture-full-house");
    assert.equal(params.get("guests"), "12");
    assert.deepEqual(quotes, ["full-house"]);
    for (const date of [from, addDays(from, 1), to]) {
      assert.doesNotMatch(await page.locator(day(date)).getAttribute("aria-label"), /unavailable|no check-in|no check-out/i);
    }
  });
}

test("desktop guests can complete a stay above a stale capacity with a blocked arrival", async (t) => {
  const state = { calendarCapacity: 3, blocked: from };
  const saved = { ...draft, to: undefined, guests: 2 };
  const { page, footer, quotes } = await visit(t, { width: 1280, saved, state });
  await page.locator(day(from) + "[data-unavailable]").waitFor();
  await page.getByText("Choose check-out.", { exact: true }).waitFor();
  await footer.getByRole("combobox").click();
  await page.getByRole("option", { name: "4 guests", exact: true }).click();
  assert.deepEqual(quotes, []);
  await page.locator(day(to)).click();
  const params = await selection(footer);
  assert.deepEqual([params.get("from"), params.get("to"), params.get("guests")], [from, to, "4"]);
  assert.equal(await page.locator(day(from)).getAttribute("data-unavailable"), null);
  assert.doesNotMatch(await footer.innerText(), /up to 3/);
});

test("a late cached calendar cannot revoke a successful quote", async (t) => {
  const gate = Promise.withResolvers();
  t.after(() => gate.resolve());
  const blocked = addDays(from, 1);
  const state = { blocked, calendarCapacity: 3, calendarGate: gate.promise };
  const { dialog, quotes } = await visit(t, { path: "/#reserve", saved: draft, state });
  const confirmed = await dialog.locator(book).getAttribute("href");
  gate.resolve();
  await dialog.locator(day(blocked) + '[data-eligibility="limited"]:enabled').waitFor();
  assert.equal(await dialog.locator(day(blocked)).getAttribute("data-unavailable"), null);
  assert.equal(await dialog.locator(book).getAttribute("href"), confirmed);
  assert.equal(await dialog.getByRole("alert").count(), 0);
  assert.deepEqual(quotes, ["full-house"]);
});

test("a fresh refusal overrides an open calendar until a successful retry", async (t) => {
  const state = { quoteBlocked: addDays(from, 1) };
  const { dialog } = await visit(t, { path: "/#reserve", saved: draft, state });
  await dialog.getByRole("alert").filter({ hasText: /include an unavailable night/ }).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  Object.assign(state, { quoteBlocked: undefined, quoteCapacity: 6 });
  await dialog.getByRole("button", { name: "Retry quote" }).click();
  await dialog.getByRole("alert").filter({ hasText: /accommodates up to 6/ }).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  state.quoteCapacity = 18;
  await dialog.getByRole("button", { name: "Retry quote" }).click();
  assert.equal((await selection(dialog)).get("guests"), "12");
});

test("one keyboard retry recovers the calendar and quote without losing the selection", async (t) => {
  const state = { partial: true, missingListings: true, quoteError: true, blocked: from };
  const { dialog } = await visit(t, { width: 320, path: "/#reserve", saved: draft, state });
  await dialog.getByText("Please retry your quote.").waitFor();
  assert.match(await dialog.locator(day(from)).getAttribute("aria-label"), /unconfirmed/);
  Object.assign(state, { partial: false, missingListings: false, quoteError: false, blocked: undefined });
  await dialog.getByRole("button", { name: "Retry availability" }).press("Enter");
  await dialog.locator(book).waitFor();
  assert.equal(await dialog.getByRole("alert").count(), 0);
  const clipped = await dialog.locator(".booking-drawer-footer p, .booking-drawer-footer p span")
    .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent));
  assert.deepEqual(clipped, []);
});

test("desktop announces blocked nights and check-in restrictions without preventing departure", async (t) => {
  const { page } = await visit(t, { width: 1280, saved: draft, state: { blocked: to, quoteBlocked: to, noArrival: addDays(to, 1) } });
  await page.locator(book + ":visible").waitFor();
  const departure = page.locator(day(to));
  assert.match(await departure.getAttribute("aria-label"), /unavailable.*night/i);
  assert.equal(await departure.isEnabled(), true);
  const closed = page.locator(day(addDays(to, 1)));
  assert.match(await closed.getAttribute("aria-label"), /no check-in/i);
  assert.ok(await closed.isEnabled());
  assert.ok(await page.locator(day(addDays(to, 2))).isEnabled());
  await departure.press("Enter");
  await page.locator(day(from) + '[data-selected-single="true"]').waitFor();
  assert.equal(await page.locator(book + ":visible").count(), 0);
  await departure.press("Enter");
  await page.locator(book + ":visible").waitFor();
});

test("a gateway error gives a safe message and usable retry", async (t) => {
  const state = { timeout: true };
  const { page } = await visit(t, { width: 1280, state });
  const retry = page.getByRole("button", { name: "Try Again" });
  await retry.waitFor();
  const message = await page.locator('[role="alert"]:visible').first().innerText();
  assert.doesNotMatch(message, /JSON|token|html/i);
  state.timeout = false;
  await retry.press("Enter");
  await page.locator("[data-booking-day]:enabled").first().waitFor();
});

test("a changed quote brings back the quoted stay for explicit review", async (t) => {
  const params = new URLSearchParams({ ...draft, stay: "suite-b", review: "changed" });
  const { dialog } = await visit(t, { path: "/?" + params + "#reserve", saved: draft });
  await dialog.getByText(/Your quote has changed/).waitFor();
  await dialog.getByRole("tab", { name: "Suite B", selected: true }).waitFor();
  const url = new URL(await dialog.locator(book).getAttribute("href"), origin);
  assert.equal(url.searchParams.get("stay"), "suite-b");
  assert.equal(url.searchParams.get("from"), from);
  assert.equal(url.searchParams.get("to"), to);
  assert.equal(url.searchParams.get("guests"), "12");
  assert.equal(url.searchParams.get("reference"), "fixture-suite-b");
});

test("changing tabs clears the old price and respects guest capacity on desktop", async (t) => {
  const { dialog } = await visit(t, { width: 1280, path: "/#reserve", saved: draft });
  await dialog.locator(book).waitFor();
  await dialog.getByRole("tab", { name: "Suite A" }).click();
  await dialog.getByText(/accommodates up to 6/).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  assert.doesNotMatch(await dialog.innerText(), /12,189/);
  await dialog.getByRole("tab", { name: "Suite B" }).click();
  const target = await dialog.locator(book).getAttribute("href");
  assert.equal(new URL(target, origin).searchParams.get("stay"), "suite-b");
  assert.match(await dialog.innerText(), /1,800/);
});

async function selection(scope) {
  return new URL(await scope.locator(book).getAttribute("href"), origin).searchParams;
}

test("each homepage icon edits only its own date and keeps ordinary keyboard focus", async (t) => {
  const end = addDays(from, 7);
  const { page, dialog } = await visit(t, { path: "/", saved: { ...draft, to: end }, width: 1280 });
  const arrival = page.getByRole("button", { name: /open check in availability/i });
  await page.waitForFunction((from) => document.querySelector("#reserve input")?.value === from, from);
  await arrival.press("Enter");
  await dialog.locator(day(to) + ":enabled").press("Enter");
  const first = await selection(dialog);
  assert.deepEqual([first.get("from"), first.get("to")], [to, end]);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.locator('#reserve button:focus').waitFor();
  assert.ok(await arrival.evaluate((button) => document.activeElement === button));
  await page.getByRole("button", { name: /open check out availability/i }).click();
  await dialog.locator(day(addDays(end, 1)) + ":enabled").waitFor();
  assert.ok(await dialog.locator(day(from)).isDisabled());
  await dialog.locator(day(addDays(end, 1))).click();
  const second = await selection(dialog);
  assert.deepEqual([second.get("from"), second.get("to")], [to, addDays(end, 1)]);
});

test("invalid typed dates cannot resurrect the previous checkout via the calendar", async (t) => {
  const { page, dialog, quotes } = await visit(t, { path: "/", saved: draft, width: 1280 });
  const field = page.getByRole("textbox", { name: "Check in", exact: true });
  await page.waitForFunction((from) => document.querySelector("#reserve input")?.value === from, from);
  await field.fill("2030-02-31");
  await field.press("Enter");
  await page.getByRole("alert").filter({ hasText: /valid check-in/ }).waitFor();
  assert.ok(await field.evaluate((input) => document.activeElement === input));
  await page.getByRole("button", { name: /open check in availability/i }).click();
  await dialog.getByText(/Select dates to see a quote/).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  assert.deepEqual(quotes, []);
});

for (const [width, height] of [[320, 568], [375, 667], [390, 844]]) {
  test(`tapping the same spot cancels check-in editing at ${width}px`, async (t) => {
    const monthEnd = new Date(Date.UTC(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth() + 1, 0));
    const arrival = width === 390 ? addDays(from, 19) : monthEnd.toISOString().slice(0, 10);
    const saved = { ...draft, from: arrival, to: addDays(arrival, 7) };
    const { page, dialog, quotes } = await visit(t, { path: "/#reserve", width, height, saved });
    const link = await dialog.locator(book).getAttribute("href");
    const checkIn = dialog.locator(day(arrival) + ":enabled");
    await checkIn.scrollIntoViewIfNeeded();
    const viewport = dialog.locator(".overflow-y-auto").first();
    const bottom = await viewport.evaluate((node) => node.getBoundingClientRect().bottom);
    const box = await checkIn.boundingBox();
    // A locator tap would follow a moving date and hide an accidental change of week.
    const tapSameSpot = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await tapSameSpot();
    await dialog.locator("[data-editing-check-in]").waitFor();
    assert.equal((await checkIn.boundingBox()).y, box.y);
    if (width === 390) {
      assert.equal(await dialog.locator(day(saved.to)).evaluate((button) => getComputedStyle(button).opacity), "1");
    }
    assert.equal(await viewport.evaluate((node) => node.getBoundingClientRect().bottom), bottom);
    await tapSameSpot();
    assert.equal(await dialog.locator(book).getAttribute("href"), link);
    assert.deepEqual(quotes, ["full-house"]);
  });
}

test("the inline calendar keeps check-in still and returns focus to Available days after clearing", async (t) => {
  const { page, footer } = await visit(t, { width: 1280, saved: draft });
  await footer.locator(book).waitFor();
  const checkIn = page.locator(day(from) + ":enabled");
  await checkIn.scrollIntoViewIfNeeded();
  const before = await checkIn.boundingBox();
  await checkIn.press("Enter");
  await page.locator("[data-editing-check-in]").waitFor();
  assert.equal((await checkIn.boundingBox()).y, before.y);
  await page.getByRole("button", { name: "Clear dates", exact: true }).press("Enter");
  await page.locator("#available-days:focus").waitFor();
  assert.equal(await page.locator("[data-booking-day] b[data-selected]").count(), 0);
});

test("tapping check-in edits it on mobile and closing without a change restores the quote", async (t) => {
  const { dialog, dates, footer } = await visit(t, { saved: draft });
  const link = await footer.locator(book).getAttribute("href");
  await dates.tap();
  await dialog.locator(book).waitFor();
  await dialog.locator(day(from)).tap();
  await dialog.locator("[data-editing-check-in]").waitFor();
  assert.ok(await dialog.locator(day(to)).isDisabled());
  assert.equal(await dialog.locator(book).count(), 0);
  await dialog.getByRole("button", { name: "Close availability drawer" }).tap();
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await footer.locator(book).getAttribute("href"), link);
});

test("keyboard users can edit check-in independently and remove just checkout", async (t) => {
  const { dialog, quotes } = await visit(t, { width: 1440, path: "/#reserve", saved: draft });
  const link = await dialog.locator(book).getAttribute("href");
  const earlier = addDays(from, -1);
  await dialog.locator(day(earlier) + ":enabled").waitFor();
  await dialog.locator(day(from)).press("Enter");
  assert.ok(await dialog.locator(day(to)).isDisabled());
  assert.equal(await dialog.locator(book).count(), 0);
  await dialog.locator(day(from)).press("Enter");
  assert.equal(await dialog.locator(book).getAttribute("href"), link);
  assert.deepEqual(quotes, ["full-house"]);
  await dialog.locator(day(from)).press("Enter");
  await dialog.locator(day(earlier)).press("Enter");
  const changed = await selection(dialog);
  assert.deepEqual([changed.get("from"), changed.get("to")], [earlier, to]);
  await dialog.locator(day(to)).press("Enter");
  await dialog.locator(day(earlier) + '[data-selected-single="true"]').waitFor();
  assert.ok(await dialog.locator(day(addDays(to, 1))).isEnabled());
  assert.equal(await dialog.locator(book).count(), 0);
  assert.deepEqual(quotes, ["full-house", "full-house"]);
});

test("cancelling a check-in edit keeps the dates and guests without a separate editing toolbar", async (t) => {
  const { page, dialog } = await visit(t, { path: "/", saved: { ...draft, guests: 6 } });
  const arrival = page.getByRole("button", { name: /open check in availability/i });
  await page.waitForFunction((date) => document.querySelector("#reserve input")?.value === date, from);
  await arrival.tap();
  await dialog.locator("[data-editing-check-in]").waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  await dialog.getByRole("button", { name: "Close availability drawer" }).tap();
  await dialog.waitFor({ state: "hidden" });
  assert.deepEqual(await page.locator("#reserve input").evaluateAll((els) => els.map(e => e.value)), [from, to]);
  await arrival.tap();
  const later = day(addDays(to, 1));
  await dialog.locator(later + '[data-eligibility="limited"]:disabled').waitFor();
  assert.equal(await dialog.getByRole("button", { name: "Choose new dates" }).count(), 0);
  await dialog.locator(day(from)).tap();
  await dialog.locator(later + ":enabled").waitFor();
  const params = await selection(dialog);
  assert.deepEqual([params.get("from"), params.get("to")], [from, to]);
  assert.equal(await dialog.getByRole("combobox").innerText(), "6 guests");
});

test("expired reviews do not inherit another stay's dates and Escape has a focus target", async (t) => {
  const params = new URLSearchParams({ stay: "suite-a", guests: "2", from: addDays(today, -1), to, review: "changed", source: "test" });
  const { page, dialog, quotes } = await visit(t, { path: "/?" + params + "#reserve", saved: draft });
  await dialog.getByRole("tab", { name: "Suite A", selected: true }).waitFor();
  await dialog.getByText(/has expired/).waitFor();
  await dialog.getByText(/Select dates to see a quote/).waitFor();
  assert.deepEqual(quotes, []);
  assert.equal(await dialog.locator(book).count(), 0);
  assert.equal(page.url(), origin + "/?source=test#reserve");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.locator('#reserve button[type="submit"]:focus').waitFor();
});

test("a stay URL is applied once even when storage runs out of space after opening", async (t) => {
  const { page, dialog } = await visit(t, { path: "/?stay=suite-a&source=test#reserve", saved: { ...draft, guests: 4 } });
  assert.equal((await selection(dialog)).get("stay"), "suite-a");
  assert.equal(page.url(), origin + "/?source=test#reserve");
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
  });
  await dialog.getByRole("tab", { name: "Suite B" }).tap();
  await dialog.getByText(/browser may not save/).waitFor();
  assert.equal((await selection(dialog)).get("stay"), "suite-b");
  await page.reload();
  assert.equal((await selection(dialog)).get("stay"), "suite-b");
});

test("Clear survives a browser that leaves the previous selection readable but read-only", async (t) => {
  const { page, dialog } = await visit(t, { path: "/#reserve", saved: draft });
  await dialog.locator(book).waitFor();
  await page.evaluate(() => {
    for (const method of ["setItem", "removeItem"]) {
      const original = Storage.prototype[method];
      Storage.prototype[method] = function (key, ...args) {
        if (this === sessionStorage && key === "creekside-booking-v2") throw new DOMException("Read only", "SecurityError");
        return original.call(this, key, ...args);
      };
    }
  });
  await dialog.getByRole("button", { name: "Clear booking selections" }).tap();
  await dialog.getByText(/browser may not save/).waitFor();
  await page.reload();
  await dialog.locator("[data-booking-day]:enabled").first().waitFor({ state: "attached" });
  assert.match(await dialog.locator(".booking-drawer-footer").innerText(), /Select dates to see a quote/);
  assert.equal(await dialog.locator(book).count(), 0);
});

async function leavePageWithStorageFallback(t) {
  const { page, dialog, dates, footer } = await visit(t, { saved: draft });
  await footer.locator(book).waitFor();
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === sessionStorage && key === "creekside-booking-v2") throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, key, value);
    };
  });
  await dates.tap();
  await dialog.locator(day(addDays(to, 1)) + ":enabled").tap();
  await dialog.getByText(/browser may not save/).waitFor();
  assert.equal((await selection(dialog)).get("to"), addDays(to, 1));

  await page.goto(origin + "/#reserve");
  await dialog.locator(book).waitFor();
  return { page, dialog, dates, footer };
}

test("Clear wins over an old storage fallback on Back and reload", async (t) => {
  const { page, dialog, dates, footer } = await leavePageWithStorageFallback(t);
  await dialog.getByRole("button", { name: "Clear booking selections" }).tap();
  await dialog.getByText(/Select dates to see a quote/).waitFor();

  await page.goBack();
  await footer.waitFor();
  await page.reload();
  await page.locator("[data-booking-day]:enabled").first().waitFor({ state: "attached" });
  assert.equal(await dates.innerText(), "Select dates");
  assert.equal(await footer.locator(book).count(), 0);

  await page.goForward();
  await dialog.getByText(/Select dates to see a quote/).waitFor();
});

test("a newer edit wins over an old storage fallback on Back and reload", async (t) => {
  const { page, dialog, footer } = await leavePageWithStorageFallback(t);
  const revised = addDays(to, 2);
  await dialog.locator(day(revised) + ":enabled").tap();
  assert.equal((await selection(dialog)).get("to"), revised);

  await page.goBack();
  await footer.waitFor();
  await page.reload();
  assert.equal((await selection(footer)).get("to"), revised);
  await page.goForward();
  assert.equal((await selection(dialog)).get("to"), revised);
});

test("a page marker from shared preferences cannot override the requested stay", async (t) => {
  const { footer } = await visit(t, { saved: { ...draft, stay: "suite-b", pageStay: "full-house" } });
  assert.equal((await selection(footer)).get("stay"), "full-house");
});

test("one missing date keeps confirmed restrictions and capacity on the rest of the calendar", async (t) => {
  const state = { partial: true, gap: addDays(to, 4), blocked: to, noArrival: addDays(to, 1), noDeparture: addDays(to, 2) };
  const { dialog } = await visit(t, { path: "/#reserve", saved: draft, state });
  await dialog.locator(book).waitFor();
  for (const [date, label] of [[state.gap, /unconfirmed/], [to, /unavailable/], [state.noArrival, /no check-in/], [state.noDeparture, /no check-out/]]) {
    assert.match(await dialog.locator(day(date)).getAttribute("aria-label"), label);
  }
  for (const label of ["No check-in", "No check-out"]) {
    assert.ok(await dialog.getByText(label, { exact: true }).isVisible());
  }
  await dialog.getByRole("tab", { name: "Suite A" }).tap();
  await dialog.getByText(/accommodates up to 6/).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
});

test("an explicitly non-refundable deposit is labelled correctly in price details", async (t) => {
  const state = { components: [{ title: "Damage deposit", total: 500, included: false, refundable: false }] };
  const { dialog } = await visit(t, { path: "/#reserve", saved: draft, state });
  await dialog.locator(book).waitFor();
  await dialog.getByRole("button", { name: "Details", exact: true }).click();
  assert.equal(await dialog.locator("dl dt").last().innerText(), "Damage deposit (non-refundable, separate)");
});

for (const [surface, width, query] of [["desktop menu", 1280, "?source=test"], ["mobile menu", 390, ""], ["footer", 390, ""]]) {
  test("the Full House link in the " + surface + " replaces an in-page Suite B choice", async (t) => {
    const path = "/stays/full-house";
    const { page, dialog, footer, dates } = await visit(t, { width, saved: draft, path: path + query });
    const original = await footer.locator(book).getAttribute("href");
    if (width < 768) await dates.tap();
    else await page.locator("header button:visible").filter({ hasText: /^Book/i }).first().click();
    await dialog.getByRole("tab", { name: "Suite B" }).click();
    assert.equal((await selection(dialog)).get("stay"), "suite-b");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal((await selection(footer)).get("stay"), "suite-b");

    const link = 'a[href="/stays/full-house"]';
    if (surface === "mobile menu") {
      await page.getByRole("button", { name: "Open navigation menu" }).tap();
      await page.getByRole("navigation", { name: "Mobile navigation" }).locator(link).tap();
    } else if (surface === "desktop menu") {
      await page.getByRole("button", { name: /Options/i }).first().press("Enter");
      await page.locator("header " + link + ":visible").first().press("Enter");
    } else {
      await page.locator("footer " + link).click();
    }
    await page.waitForURL(origin + path);
    await footer.locator(book + '[href*="stay=full-house"]').waitFor();
    assert.equal(await footer.locator(book).getAttribute("href"), original);
    await page.reload();
    assert.equal(await footer.locator(book).getAttribute("href"), original);
  });
}

test("a new Full House visit in the same tab honours the link while reload and Back keep the switch", async (t) => {
  const { page, dialog, dates, footer } = await visit(t, { saved: { ...draft, guests: 4 } });
  await footer.locator(book).waitFor();
  await dates.tap();
  await dialog.getByRole("tab", { name: "Suite B" }).tap();
  const switched = await dialog.locator(book).getAttribute("href");
  assert.equal(new URL(switched, origin).searchParams.get("stay"), "suite-b");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.reload();
  assert.equal(await footer.locator(book).getAttribute("href"), switched);

  await page.goto("about:blank");
  await page.goto(origin + "/stays/full-house?source=direct");
  const current = await selection(footer);
  assert.deepEqual(["stay", "from", "to", "guests"].map((key) => current.get(key)), ["full-house", from, to, "4"]);
  await page.goBack();
  await page.goBack();
  assert.equal(await footer.locator(book).getAttribute("href"), switched);
  await page.goForward();
  await page.goForward();
  assert.equal((await selection(footer)).get("stay"), "full-house");
});

test("a lone check-in announces its actual action through both date icons", async (t) => {
  const { page, dialog } = await visit(t, { path: "/", width: 1280, saved: { ...draft, to: undefined } });
  await page.waitForFunction((date) => document.querySelector("#reserve input")?.value === date, from);
  const selected = dialog.locator(day(from));
  await page.getByRole("button", { name: /open check in availability/i }).press("Enter");
  assert.match(await selected.getAttribute("aria-label"), /keep check-in/i);
  await selected.press("Enter");
  assert.match(await selected.getAttribute("aria-label"), /clear check-in/i);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: /open check out availability/i }).press("Enter");
  await dialog.locator(day(to) + ":enabled").waitFor();
  assert.equal(await selected.isDisabled(), true);
  assert.match(await selected.getAttribute("aria-label"), /check-in is fixed/i);
});

test("drawer previews keep dates in the footer without an extra row", async (t) => {
  const { dialog } = await visit(t, { path: "/#reserve", width: 1280 });
  await dialog.getByRole("button", { name: /next month/i }).click();
  await dialog.locator(day(from) + ":enabled").click();
  const footer = dialog.locator(".booking-drawer-footer");
  await footer.getByText(/to check-out/).waitFor();
  const top = (await footer.boundingBox()).y;
  await dialog.locator(day(to)).hover();
  await dialog.locator(day(to) + "[data-preview-endpoint]").waitFor();
  await dialog.locator(day(addDays(from, 4))).focus();
  await dialog.locator(day(addDays(from, 4)) + "[data-preview-endpoint]").waitFor();
  assert.equal((await footer.boundingBox()).y, top);
  assert.equal(await dialog.locator(book).count(), 0);
});

for (const [problem, response] of [["missing reference", { noReference: true }], ["wrong duration", { nights: 2 }]]) {
  test("a quote with a " + problem + " cannot enable Book and can be retried", async (t) => {
    const state = { ...response };
    const { dialog } = await visit(t, { path: "/#reserve", saved: draft, state });
    const retry = dialog.getByRole("button", { name: "Retry quote" });
    await retry.or(dialog.locator(book)).first().waitFor();
    assert.equal(await dialog.locator(book).count(), 0);
    Object.assign(state, { noReference: false, nights: 3 });
    await retry.press("Enter");
    assert.equal((await selection(dialog)).get("reference"), "fixture-full-house");
  });
}

test("a same-day arrival expires when the guest returns after Edmonton midnight", async (t) => {
  const saved = { ...draft, from: today, to: addDays(today, 3) };
  const { dialog, footer, page, dates } = await visit(t, { saved });
  await footer.locator(book).waitFor();
  await page.clock.setFixedTime(new Date(addDays(today, 1) + "T12:00:00Z"));
  await dates.tap();
  await dialog.getByText(/check-in date has passed/i).first().waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await footer.locator(book).count(), 0);
});

test("hover previews a blocked stay in red but leaves a valid checkout and quote intact", async (t) => {
  const blocked = addDays(to, 1);
  const { page, dialog, quotes } = await visit(t, { width: 1280, path: "/#reserve", saved: draft, state: { blocked } });
  const link = await dialog.locator(book).getAttribute("href");
  const checkout = dialog.locator(day(blocked));
  await dialog.locator(day(blocked) + ":enabled").waitFor();
  const red = await dialog.evaluate((root) => {
    const sample = document.createElement("span");
    sample.style.color = "var(--destructive)";
    root.append(sample);
    const color = getComputedStyle(sample).color;
    sample.remove();
    return color;
  });
  const color = (cell) => cell.evaluate((element) => getComputedStyle(element).color);
  await checkout.hover();
  await dialog.locator("[data-preview-endpoint]").waitFor();
  await delay(200);
  assert.notEqual(await color(checkout), red);

  for (const date of [addDays(from, 1), addDays(blocked, 1)]) {
    const cell = dialog.locator(day(date));
    assert.ok(await cell.isEnabled());
    const { x, y, width, height } = await cell.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await dialog.locator(day(date) + "[data-invalid-preview]").waitFor();
    await delay(200);
    assert.equal(await color(cell), red);
    if (date > blocked) assert.equal(await color(checkout), red);
    assert.equal(await dialog.locator(book).getAttribute("href"), link);
  }
  await dialog.getByRole("heading").first().hover();
  await dialog.locator("[data-preview-endpoint]").waitFor({ state: "hidden" });
  assert.equal(await dialog.locator("[data-invalid-preview]").count(), 0);
  assert.deepEqual(quotes, ["full-house"]);
});

test("preview keeps the quote and each click moves checkout without changing arrival", async (t) => {
  const { dialog, quotes } = await visit(t, { width: 1280, path: "/#reserve", saved: draft });
  const link = await dialog.locator(book).getAttribute("href");
  const later = addDays(to, 1);
  await dialog.locator(day(later) + ":enabled").hover();
  await dialog.locator("[data-preview-endpoint]").waitFor();
  assert.equal(await dialog.locator(book).getAttribute("href"), link);
  assert.deepEqual(quotes, ["full-house"]);
  for (const end of [later, to]) {
    await dialog.locator(day(end)).click();
    const params = await selection(dialog);
    assert.deepEqual([params.get("from"), params.get("to")], [from, end]);
  }
  assert.equal(quotes.length, 3);
});

for (const width of [390, 820, 1440]) {
  test("a guest can try a short stay, correct it to an occupied morning and see why a longer stay fails at " + width + "px", async (t) => {
    const state = { blocked: to, quoteBlocked: to, quoteMinimum: 3 };
    const { dialog } = await visit(t, { width, path: "/#reserve", state });
    await dialog.getByRole("button", { name: /next month/i }).click();
    const pick = async (date) => {
      const cell = dialog.locator(day(date) + ":enabled");
      if (width < 768) await cell.tap();
      else await cell.press("Enter");
    };
    await dialog.locator(day(to) + "[data-unavailable]").waitFor();
    await pick(from);
    await pick(addDays(from, 1));
    await dialog.getByRole("alert").filter({ hasText: /at least 3 nights/ }).waitFor();
    assert.equal(await dialog.getByRole("button", { name: "Retry quote" }).count(), 0);
    assert.equal(await dialog.locator(book).count(), 0);
    await pick(to);
    assert.equal((await selection(dialog)).get("to"), to);
    const later = addDays(to, 1);
    assert.equal(await dialog.locator(day(later) + " b").evaluate((e) => getComputedStyle(e).textDecorationLine), "none");
    await pick(later);
    await dialog.getByRole("alert").filter({ hasText: /unavailable night/ }).waitFor();
    assert.equal(await dialog.locator(book).count(), 0);
    await pick(to);
    assert.equal((await selection(dialog)).get("from"), from);
  });
}

test("paging two months ahead keeps a blocked intervening night in the checkout calculation", async (t) => {
  const state = { blocked: addDays(from, 18), quoteBlocked: addDays(from, 18) };
  const { dialog } = await visit(t, { path: "/#reserve", saved: { ...draft, to: undefined }, state });
  await dialog.locator(day(to) + ":enabled").waitFor();
  const next = dialog.getByRole("button", { name: /next month/i });
  await next.click();
  await next.click();
  await dialog.locator(day(addDays(from, 65)) + '[data-eligibility="blocked"]:enabled').tap();
  await dialog.getByRole("alert").filter({ hasText: /unavailable night/ }).waitFor();
  assert.equal(await dialog.locator(book).count(), 0);
});

test("the last two-month view loads the visible preceding month", async (t) => {
  const last = addDays(today, 730);
  const start = last.slice(0, 8) + "01";
  const saved = { ...draft, from: start, to: undefined };
  const { dialog } = await visit(t, { width: 1280, path: "/#reserve", saved });
  await dialog.locator(day(addDays(start, -2)) + ":enabled").waitFor();
});

test("stacked warnings keep the calendar and Clear reachable in landscape", async (t) => {
  const path = "/?stay=suite-a&guests=12&review=invalid#reserve";
  const { dialog, page } = await visit(t, { path, width: 568, state: { blockStorage: true } });
  await page.setViewportSize({ width: 568, height: 320 });
  await dialog.getByText(/browser may not save/).waitFor();
  await dialog.getByText(/accommodates up to 6/).waitFor();
  const clear = dialog.getByRole("button", { name: "Clear booking selections" });
  const button = await clear.boundingBox();
  const calendar = await dialog.locator('[data-vaul-no-drag].overflow-y-auto').first().boundingBox();
  assert.ok(calendar.height >= 44);
  assert.ok(button.y + button.height <= 320);
  await clear.tap();
  await dialog.getByText(/Select dates to see a quote/).waitFor();
});

test("landscape guests can scroll to and select the last party size", async (t) => {
  const { page, dialog } = await visit(t, { width: 568, path: "/#reserve", saved: draft });
  await page.setViewportSize({ width: 568, height: 320 });
  await dialog.locator(book).waitFor();
  await dialog.getByRole("combobox").tap();
  const last = page.getByRole("option", { name: "18 guests", exact: true });
  await last.scrollIntoViewIfNeeded();
  const box = await last.boundingBox();
  assert.ok(box.y + box.height <= 320, "The last guest option is below the viewport");
  await last.tap();
  assert.equal((await selection(dialog)).get("guests"), "18");
});

test("a declined quote and stacked notices leave room to change dates in landscape", async (t) => {
  const path = "/?" + new URLSearchParams({ ...draft, review: "changed" }) + "#reserve";
  const state = { blockStorage: true, partial: true, quoteBlocked: from };
  const { page, dialog } = await visit(t, { width: 568, path, state });
  await page.setViewportSize({ width: 568, height: 320 });
  const retry = dialog.getByRole("button", { name: "Retry quote" });
  await retry.waitFor();
  const calendar = await dialog.locator('[data-vaul-no-drag].overflow-y-auto').first().boundingBox();
  assert.ok(calendar.height >= 90, "Keep navigation and a calendar row within reach");
  assert.ok((await retry.boundingBox()).y + 32 <= 320);
  state.quoteBlocked = undefined;
  await retry.tap();
  assert.equal((await selection(dialog)).get("from"), from);
});

test("nightly rates and the quoted total show the same currency", async (t) => {
  const state = { currency: "USD" };
  const { dialog } = await visit(t, { path: "/#reserve", saved: draft, state });
  await dialog.locator(book).waitFor();
  assert.match(await dialog.locator(day(from)).getAttribute("aria-label"), /US\$|USD/);
  assert.match(await dialog.locator(day(from)).innerText(), /US\$|USD/);
  assert.match(await dialog.locator(".booking-drawer-footer").innerText(), /US\$|USD/);
});

test("only the known Creekside damage deposit has default refund terms", async (t) => {
  const state = { components: [
    { title: "Damage deposit", total: 500, included: false },
    { title: "Damage deposit", total: 700, included: false },
  ] };
  const { dialog } = await visit(t, { path: "/#reserve", saved: draft, state });
  await dialog.locator(book).waitFor();
  await dialog.getByRole("button", { name: "Details", exact: true }).click();
  const rows = dialog.locator("dl dt");
  await rows.last().waitFor();
  assert.deepEqual(await rows.allTextContents(), ["Total CAD", "Refundable damage deposit", "Damage deposit (separate)"]);
});
