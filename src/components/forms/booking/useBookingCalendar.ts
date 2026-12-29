"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  MAX_BOOKING_GUESTS, MAX_STAY_NIGHTS, addDays, bookingRangeProblem, calendarChoices, lastBookingDate,
  nightCount, parseStayDates, propertyToday, type BookingDay,
} from "@/lib/creekside/booking-rules";
import { bookingDateState, crossesFixedDate, selectBookingDate } from "@/lib/creekside/booking-selection";
import { useBookingDrawer } from "./BookingProvider";
import { useCalendar, useSelectionQuote } from "./useAvailability";
import { dateKey, localDate } from "./booking-format";

// Edmonton midnight falls on a UTC hour boundary, including during daylight saving time.
function watchPropertyDay(refresh: () => void) {
  const hour = 3_600_000;
  let timer: number;
  function schedule() {
    timer = window.setTimeout(() => {
      refresh();
      schedule();
    }, hour - Date.now() % hour);
  }
  schedule();
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}

function calendarWindow(month: Date, months: number, today: string, last: string, fixedDate?: string) {
  // DayPicker shifts the final pair back one month to keep both months visible.
  const atEnd = months === 2 && dateKey(month).slice(0, 7) === last.slice(0, 7);
  const firstMonth = month.getMonth() - (atEnd ? 1 : 0);
  const start = dateKey(new Date(month.getFullYear(), firstMonth, 1, 12));
  // Include the preceding week for checkout-only dates, within the API's 31-day lookback.
  const lookback = start <= today ? start : addDays(start, -7);
  // When paging a long stay, keep the fixed endpoint and all 90 possible nights together.
  const end = addDays(lookback, 100);
  if (fixedDate && fixedDate >= today && fixedDate < lookback && nightCount(fixedDate, start) <= MAX_STAY_NIGHTS) {
    return { from: fixedDate, to: [addDays(fixedDate, 100), last].sort()[0] };
  }
  if (fixedDate && fixedDate <= last && fixedDate > end && nightCount(start, fixedDate) <= MAX_STAY_NIGHTS + months * 31) {
    return { from: addDays(fixedDate, -100), to: fixedDate };
  }
  return { from: lookback, to: end < last ? end : last };
}

export function useBookingCalendar(active: boolean) {
  const { draft, step, update, setStep, open } = useBookingDrawer();
  const editingCheckIn = step === "edit-arrival";
  const editingCheckOut = step === "edit-departure";
  const today = useSyncExternalStore(watchPropertyDay, propertyToday, propertyToday);
  const [month, setMonth] = useState(() => localDate(draft.from && draft.from >= today ? draft.from : today));
  const [months, setMonths] = useState(1);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<{ date: string; source: "pointer" | "keyboard" }>();
  const monthInitialized = useRef(!!draft.from);
  useEffect(() => {
    const media = matchMedia("(min-width: 768px)");
    const sync = () => setMonths(media.matches ? 2 : 1);
    sync(); media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (draft.from && !monthInitialized.current) {
      monthInitialized.current = true;
      if (!open) setMonth(localDate(draft.from >= today ? draft.from : today));
    }
  }, [draft.from, open, today]);
  const last = lastBookingDate(today);
  const visibleMonths = open ? months : 1;
  const fixedDate = editingCheckIn ? draft.to : draft.from;
  const { from, to } = calendarWindow(month, visibleMonths, today, last, fixedDate);
  const request = useCalendar(active ? `/api/booking/calendar?${new URLSearchParams({ stay: draft.stay, from, to })}` : undefined);
  const candidates = request.data?.candidates;
  const partial = request.data?.partial;
  // Older APIs reported "partial" even when only an alternative listing was missing.
  const missingListings = request.data?.missingListings ?? (partial && candidates?.every(
    (candidate) => candidate.days.length === nightCount(from, to) + 1,
  ));
  const { rates, byDate, priceLabel } = useMemo(() => {
    const rates = new Map<string, { amount: number; currency: string }>();
    const byDate = new Map<string, BookingDay[]>();
    const currencyCode = candidates?.[0]?.currency;
    const singleCurrency = currencyCode && candidates?.every(({ currency }) => currency === currencyCode);
    const priceLabel = singleCurrency ? `Prices in ${currencyCode}` : "";
    for (const { days, currency } of candidates ?? []) {
      for (const day of days) {
        byDate.set(day.date, [...(byDate.get(day.date) ?? []), day]);
        if (day.available && day.price !== undefined && !rates.has(day.date)) {
          rates.set(day.date, { amount: day.price, currency });
        }
      }
    }
    return { rates, byDate, priceLabel };
  }, [candidates]);
  const { from: checkIn, to: checkOut } = draft;
  const selection = useMemo(() => ({ from: checkIn, to: checkOut, step }), [checkIn, checkOut, step]);
  const choices = useMemo(() => calendarChoices(candidates ?? [], today, last), [candidates, today, last]);
  const states = useMemo(() => {
    const dates = new Set(byDate.keys());
    if (selection.from) dates.add(selection.from);
    if (selection.to) dates.add(selection.to);
    return new Map(Array.from(dates, (date) => [date, bookingDateState(date, selection, choices)]));
  }, [byDate, choices, selection]);
  // Guests can try a known date and get a reason if the live stay check fails.
  function disabled(date: Date) {
    const key = dateKey(date);
    if (crossesFixedDate(selection, key)) return true;
    if (key === checkIn || key === checkOut) return false;
    return !choices.known(key);
  }
  const blocked = (date: Date) => states.get(dateKey(date)) === "blocked";
  const limited = (date: Date) => states.get(dateKey(date)) === "limited";
  function departurePrompt() {
    if (!checkIn || editingCheckIn || (checkOut && !editingCheckOut) || !request.data) return;
    const arrivals = byDate.get(checkIn)?.filter((day) => day.available && !day.closedOnArrival);
    if (!arrivals?.length || uncertain(checkIn)) return "Choose check-out to verify this stay.";
    const minimum = Math.min(...arrivals.map((day) => day.minimumStay));
    return `Choose check-out · ${minimum}-night minimum`;
  }
  // A known date can be previewed even when the stay cannot be selected.
  function previewSelection(endpoint?: string) {
    if (!endpoint || !choices.known(endpoint)) return;
    const next = selectBookingDate(selection, endpoint);
    if (next.action !== "finish" || !next.from || !next.to) return;
    const invalid = states.get(endpoint) !== "active";
    return { from: next.from, to: next.to, endpoint, invalid, nights: nightCount(next.from, next.to) };
  }
  const previewRange = previewSelection(preview?.date);

  function pick(date: Date) {
    if (disabled(date)) return;
    const next = selectBookingDate(selection, dateKey(date));
    if (next.action === "keep") return;
    setStep(next.step);
    if (next.from !== checkIn || next.to !== checkOut) {
      update({ from: next.from, to: next.to });
    }
    const messages = {
      start: "",
      "edit-arrival": "",
      "cancel-edit": editingCheckIn ? "Check-in unchanged." : "Check-out unchanged.",
      clear: "Dates cleared. Choose your check-in date.",
      reopen: "Check-out cleared. Choose a new check-out date.",
      finish: editingCheckIn ? "Check-in changed. Check-out unchanged." : "Dates selected. Choose another available date after check-in to move check-out.",
    };
    setMessage(messages[next.action]);
  }
  function reset() { setMonth(localDate(today)); setMessage("Dates cleared."); setPreview(undefined); }
  // Only the fresh quote can confirm or decline a complete stay.
  const selected = parseStayDates(draft, today);
  const { quote, checkout } = useSelectionQuote(active ? selected : undefined);
  const capacity = candidates?.length && !missingListings
    ? Math.max(...candidates.map((candidate) => candidate.capacity))
    : MAX_BOOKING_GUESTS;
  const tooManyGuests = !checkOut && draft.guests > capacity;
  function rangeProblem() {
    if (checkIn && checkIn < today) return "Your check-in date has passed. Please choose new dates.";
    if (checkIn && checkOut && nightCount(checkIn, checkOut) > MAX_STAY_NIGHTS) {
      return `Please choose a stay of ${MAX_STAY_NIGHTS} nights or fewer.`;
    }
    // Highlight a restricted range only after the server has declined the selection.
    if (quote.status === 422 && !missingListings && bookingRangeProblem(candidates, checkIn, checkOut)) return quote.error;
  }
  const problem = rangeProblem();
  function retry() {
    request.retry();
    if (quote.error) quote.retry();
  }
  useEffect(() => {
    setPreview(undefined);
    setMessage("");
    // A stay chosen in the second drawer month must fit the single inline calendar.
    const target = open && editingCheckOut && draft.to ? draft.to : draft.from;
    if (open || target) setMonth(localDate(target && target >= today ? target : today));
    // On stay pages the calendar is already mounted when the drawer opens.
    if (open && (request.data || request.error)) retry();
  }, [open]); // Preserve manual month navigation while the guest browses.
  function uncertain(key: string) {
    return !!missingListings || (byDate.get(key)?.length ?? 0) < (candidates?.length ?? 0);
  }
  function confirmedNight(key: string) {
    return !!quote.data && !!selected && key >= selected.from && key < selected.to;
  }
  function unavailable(date: Date) {
    const key = dateKey(date);
    return !confirmedNight(key) && !uncertain(key) && !!byDate.get(key)?.every((day) => !day.available);
  }
  function unconfirmed(date: Date) {
    const key = dateKey(date);
    return !!partial && !confirmedNight(key) && uncertain(key) && key >= today && key <= last && !byDate.get(key)?.some((day) => day.available);
  }
  function noArrival(date: Date) {
    const key = dateKey(date);
    if (quote.data && key === checkIn) return false;
    const days = byDate.get(key);
    return !uncertain(key) && !!days?.some((day) => day.available) && !days.some((day) => day.available && !day.closedOnArrival);
  }
  function noDeparture(date: Date) {
    const key = dateKey(date);
    if (quote.data && key === checkOut) return false;
    return !uncertain(key) && !!byDate.get(key)?.every((day) => day.closedOnDeparture);
  }
  const quotePrompt = priceLabel ? `Select dates to see a quote. ${priceLabel}.` : "Select dates to see a quote.";
  return {
    request: { ...request, retry }, rates, priceLabel, quotePrompt, month, setMonth, months: visibleMonths,
    today, last, message, setMessage, pick, disabled, blocked, limited, reset, problem, unavailable, unconfirmed, noArrival, noDeparture,
    departureHint: departurePrompt(), editingCheckIn, editingCheckOut, previewRange, setPreview, capacity, quote, tooManyGuests,
    checkout: quote.data && !editingCheckIn && !editingCheckOut ? checkout : undefined,
  };
}
