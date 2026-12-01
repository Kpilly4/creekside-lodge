"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, bookingRangeProblem, isBookingDateDisabled, nightCount, propertyToday, selectBookingDate, type StayKey } from "@/lib/creekside/booking-rules";
import { useBookingDrawer } from "./BookingProvider";
import { useCalendar } from "./useAvailability";
import { dateKey, localDate } from "./booking-format";

// Calendar selections and typed bar dates share the same saved draft.
export function useBookingCalendar(active: boolean, singleMonth = false, stay?: StayKey) {
  const { draft, step, update, setStep } = useBookingDrawer();
  const editingCheckIn = step === "edit-arrival";
  const today = propertyToday();
  const [month, setMonth] = useState(() => localDate(draft.from && draft.from >= today ? draft.from : today));
  const [months, setMonths] = useState(1);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<{ date: string; source: "pointer" | "keyboard" }>();
  const monthInitialized = useRef(!!draft.from);
  useEffect(() => {
    if (singleMonth) return;
    const media = matchMedia("(min-width: 768px)");
    const sync = () => setMonths(media.matches ? 2 : 1);
    sync(); media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [singleMonth]);
  useEffect(() => {
    if (active) { setMonth(localDate(draft.from && draft.from >= today ? draft.from : today)); setMessage(""); setPreview(undefined); }
  }, [active]); // Opening resets navigation; selecting dates does not.
  useEffect(() => {
    if (singleMonth && draft.from && !monthInitialized.current) {
      monthInitialized.current = true;
      setMonth(localDate(draft.from >= today ? draft.from : today));
    }
  }, [draft.from, singleMonth, today]);
  const monthStart = dateKey(new Date(month.getFullYear(), month.getMonth(), 1, 12));
  const from = draft.from && draft.from < monthStart && nightCount(draft.from, monthStart) < 30 ? draft.from : monthStart;
  const last = addDays(today, 730);
  const to = [addDays(monthStart, 95), addDays(from, 100), last].sort()[0];
  const request = useCalendar(active ? `/api/booking/calendar?${new URLSearchParams({ stay: stay ?? draft.stay, from, to })}` : undefined);
  const candidates = request.data?.candidates;
  const rates = useMemo(() => {
    const map = new Map<string, number>();
    for (const candidate of candidates ?? []) for (const day of candidate.days) if (day.available && day.price !== undefined && !map.has(day.date)) map.set(day.date, day.price);
    return map;
  }, [candidates]);
  function disabled(date: Date) {
    return isBookingDateDisabled(dateKey(date), { from: draft.from, to: draft.to, step }, { today, last, candidates });
  }
  const { from: checkIn, to: checkOut } = draft;
  const previewDate = preview?.date;
  const canPreview = checkIn && previewDate && (editingCheckIn
    ? checkOut && previewDate < checkOut && previewDate !== checkIn
    : previewDate > checkIn && previewDate !== checkOut);
  const endpoint = canPreview && previewDate && !disabled(localDate(previewDate)) ? previewDate : undefined;
  const previewFrom = editingCheckIn ? endpoint : checkIn;
  const previewTo = editingCheckIn ? checkOut : endpoint;
  const previewRange = endpoint && previewFrom && previewTo
    ? { from: previewFrom, to: previewTo, endpoint, nights: nightCount(previewFrom, previewTo) }
    : undefined;
  function pick(date: Date) {
    if (disabled(date)) return;
    const key = dateKey(date);
    const next = selectBookingDate({ from: draft.from, to: draft.to, step }, key);
    if (next.action === "keep") return;
    setStep(next.step);
    if (next.action === "edit-arrival") return;
    if (next.action === "cancel-edit") {
      setMessage("Check-in unchanged.");
      return;
    }
    update({ stay: stay ?? draft.stay, from: next.from, to: next.to });
    if (next.action === "clear") {
      setMessage("Dates cleared. Choose your check-in date.");
    } else if (next.action === "reopen") {
      setMessage("Check-out cleared. Choose a new check-out date.");
    } else if (next.action === "finish") {
      setMessage(editingCheckIn ? "Check-in changed. Check-out unchanged." : "Dates selected. Choose another date after check-in to move check-out.");
    } else {
      const minimum = Math.min(...(candidates ?? []).map((candidate) => candidate.days.find((day) => day.date === key)?.minimumStay ?? Infinity));
      setMessage(`Choose check-out. ${Number.isFinite(minimum) ? `A minimum of ${minimum} nights applies.` : ""}`);
    }
  }
  function reset() { setMonth(localDate(today)); setMessage("Dates cleared."); setPreview(undefined); }
  const problem = bookingRangeProblem(candidates, draft.from, draft.to);
  function unavailable(date: Date) {
    const key = dateKey(date);
    const days = candidates?.flatMap((candidate) => candidate.days.filter((day) => day.date === key));
    return !!days?.length && days.every((day) => !day.available);
  }
  return { request, rates, month, setMonth, months, today, last, message, setMessage, pick, disabled, reset, problem, unavailable, editingCheckIn, previewRange, setPreview };
}
