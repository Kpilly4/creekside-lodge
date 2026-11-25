"use client";

import { useEffect, useState } from "react";
import type { BookingCalendar, BookingDraft, BookingQuote } from "@/lib/creekside/booking-rules";

type RequestState<T> = { key: string; data?: T; error?: string };
// Key the rendered response as well as cancelling requests: an old quote must
// never appear for the newly selected stay, dates, or guest count.
function useBookingRequest<T>(url: string | undefined, body?: string) {
  const key = url ? `${url}|${body || ""}` : "";
  const [state, setState] = useState<RequestState<T>>({ key: "" });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!url) { setState({ key: "" }); return; }
    const controller = new AbortController();
    setState({ key });
    const timer = setTimeout(() => {
      fetch(url, { signal: controller.signal, ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body } : {}) })
        .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.message || "Please try again."); return data as T; })
        .then((data) => { if (!controller.signal.aborted) setState({ key, data }); })
        .catch((error: unknown) => { if (!controller.signal.aborted) setState({ key, error: error instanceof Error ? error.message : "Please try again." }); });
    }, body ? 300 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [url, body, key, retry]);
  return { ...(state.key === key ? state : { key }), loading: !!key && (state.key !== key || (!state.data && !state.error)), retry: () => setRetry((value) => value + 1) };
}
export function useCalendar(url?: string) { return useBookingRequest<BookingCalendar>(url); }
export function useQuote(draft?: BookingDraft) { return useBookingRequest<BookingQuote>(draft ? "/api/booking/quote" : undefined, draft ? JSON.stringify(draft) : undefined); }

export function useSelectionQuote(draft: BookingDraft, active: boolean, problem?: string, capacity?: number) {
  const tooManyGuests = capacity !== undefined && draft.guests > capacity;
  const quote = useQuote(active && draft.from && draft.to && !tooManyGuests && !problem ? draft : undefined);
  const checkout = draft.from && draft.to
    ? `/api/booking/checkout?${new URLSearchParams({ stay: draft.stay, from: draft.from, to: draft.to, guests: String(draft.guests) })}`
    : undefined;

  return { quote, checkout, tooManyGuests };
}
