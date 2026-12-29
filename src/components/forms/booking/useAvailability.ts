"use client";

import { useCallback, useEffect, useState } from "react";
import { nightCount, type BookingCalendar, type BookingQuote, type SelectedStay } from "@/lib/creekside/booking-rules";

function isCurrency(value: unknown): value is string {
  return typeof value === "string" && /^[A-Z]{3}$/.test(value);
}

function isQuoteComponent(item: BookingQuote["components"][number]) {
  return typeof item?.title === "string" && !!item.title.trim() && Number.isFinite(item.total)
    && typeof item.included === "boolean" && (item.refundable === undefined || typeof item.refundable === "boolean");
}

function isQuote(data: unknown, expectedNights: number): data is BookingQuote {
  const quote = data as Partial<BookingQuote> | null;
  if (!quote || quote.nights !== expectedNights || expectedNights < 1) return false;
  const hasReference = typeof quote.reference === "string" && !!quote.reference.trim();
  const hasTotal = typeof quote.total === "number" && Number.isFinite(quote.total) && quote.total >= 0;
  const hasComponents = Array.isArray(quote.components) && quote.components.every(isQuoteComponent);
  return hasReference && hasTotal && hasComponents && isCurrency(quote.currency);
}

function isCalendar(data: unknown): data is BookingCalendar {
  const calendar = data as Partial<BookingCalendar> | null;
  return Array.isArray(calendar?.candidates) && calendar.candidates.length > 0
    && calendar.candidates.every((candidate) => Array.isArray(candidate?.days) && isCurrency(candidate.currency) && Number.isInteger(candidate.capacity)
      && candidate.capacity > 0 && candidate.days.every((day) => typeof day?.date === "string" && typeof day.available === "boolean"));
}

type RequestState<T> = { key: string; data?: T; error?: string; status?: number };
// Hide the previous stay's quote immediately, even before its request can be cancelled.
function useBookingRequest<T>(url: string | undefined, validate: (data: unknown) => data is T, body?: string) {
  const key = url ? `${url}|${body || ""}` : "";
  const [state, setState] = useState<RequestState<T>>({ key: "" });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!url) { setState({ key: "" }); return; }
    const controller = new AbortController();
    setState({ key });
    const fallback = body ? "We couldn’t confirm a price. Please try again." : "We couldn’t load availability. Please try again.";
    const timeout = setTimeout(() => {
      controller.abort();
      setState({ key, error: fallback });
    }, 20_000);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body } : {}),
        });
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) {
          setState({ key, status: response.status, error: typeof data?.message === "string" && data.message ? data.message : fallback });
        } else if (validate(data)) {
          setState({ key, data });
        } else {
          setState({ key, error: fallback });
        }
      } catch {
        if (!controller.signal.aborted) setState({ key, error: fallback });
      } finally {
        clearTimeout(timeout);
      }
    }, body ? 300 : 0);
    return () => { clearTimeout(timer); clearTimeout(timeout); controller.abort(); };
  }, [url, body, key, retry, validate]);
  return { ...(state.key === key ? state : { key }), loading: !!key && (state.key !== key || (!state.data && !state.error)), retry: () => setRetry((value) => value + 1) };
}
export function useCalendar(url?: string) { return useBookingRequest(url, isCalendar); }

export function useSelectionQuote(draft?: SelectedStay) {
  const nights = draft ? nightCount(draft.from, draft.to) : 0;
  const validate = useCallback((data: unknown): data is BookingQuote => isQuote(data, nights), [nights]);
  const quote = useBookingRequest(draft ? "/api/booking/quote" : undefined, validate, JSON.stringify(draft));
  const checkout = quote.data && draft
    ? `/api/booking/checkout?${new URLSearchParams({ stay: draft.stay, from: draft.from, to: draft.to, guests: String(draft.guests), reference: quote.data.reference })}`
    : undefined;

  return { quote, checkout };
}
