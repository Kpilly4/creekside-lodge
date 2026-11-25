"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_BOOKING_GUESTS, isStay, parseDraft, type BookingDateStep, type BookingDraft, type StayKey } from "@/lib/creekside/booking-rules";
import { BookingDrawer } from "./BookingDrawer";

const storageKey = "creekside-booking-v1";
const defaults: BookingDraft = { stay: "full-house", guests: 12 };
type FixedStay = { stay: StayKey; capacity: number };
type BookingContextValue = {
  draft: BookingDraft; saved: boolean; open: boolean; step: BookingDateStep;
  update: (patch: Partial<BookingDraft>) => void;
  openDrawer: (step?: "arrival" | "departure", stay?: StayKey, returnFocus?: HTMLElement) => void;
  setOpen: (open: boolean) => void; setStep: (step: BookingDateStep) => void;
  clear: () => void; restoreFocus: () => void;
};
const BookingContext = createContext<BookingContextValue | null>(null);
export function useBookingDrawer() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("Booking components require BookingProvider");
  return value;
}
export function BookingProvider({ children, initialStay, fixedStay, renderDrawer = true }: { children: ReactNode; initialStay?: string; fixedStay?: FixedStay; renderDrawer?: boolean }) {
  const fixedKey = fixedStay?.stay;
  const capacity = fixedStay?.capacity ?? MAX_BOOKING_GUESTS;
  const draftKey = fixedKey ? `${storageKey}:${fixedKey}` : storageKey;
  const [draft, setDraft] = useState<BookingDraft>({
    stay: fixedKey ?? (isStay(initialStay) ? initialStay : defaults.stay),
    guests: Math.min(defaults.guests, capacity),
  });
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<BookingDateStep>("arrival");
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    try {
      const storedValue = JSON.parse(localStorage.getItem(draftKey) ?? localStorage.getItem(storageKey) ?? "null");
      // Preserve saved dates and stay choices from before the guest limit changed.
      const stored = parseDraft(
        storedValue?.guests === 17 || storedValue?.guests === 18
          ? { ...storedValue, guests: MAX_BOOKING_GUESTS }
          : storedValue,
      );
      if (stored) {
        setDraft({ ...stored, stay: fixedKey ?? stored.stay, guests: Math.min(stored.guests, capacity) });
        setSaved(true);
      }
    } catch { /* Storage may be unavailable in private browsing. */ }
    const requestedStay = new URLSearchParams(location.search).get("stay");
    if (!fixedKey && isStay(requestedStay)) setDraft((current) => ({ ...current, stay: requestedStay }));
    if (!fixedKey && location.hash === "#reserve") setOpen(true);
    setReady(true);
  }, [draftKey, fixedKey, capacity]);
  useEffect(() => {
    if (!ready) return;
    try { if (saved) localStorage.setItem(draftKey, JSON.stringify(draft)); else localStorage.removeItem(draftKey); } catch { /* In-memory selections still work. */ }
  }, [draft, draftKey, ready, saved]);
  function update(patch: Partial<BookingDraft>) {
    setDraft((current) => ({ ...current, ...patch, stay: fixedKey ?? patch.stay ?? current.stay }));
    setSaved(true);
  }
  function openDrawer(nextStep: "arrival" | "departure" = "arrival", stay?: StayKey, returnFocus?: HTMLElement) {
    opener.current = returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (stay) update({ stay });
    setStep(nextStep === "departure" && draft.from ? "departure" : "arrival");
    setOpen(true);
  }
  function clear() {
    setDraft(fixedKey ? { stay: fixedKey, guests: draft.guests } : { ...defaults });
    setSaved(!!fixedKey);
    setStep("arrival");
  }
  return <BookingContext.Provider value={{ draft, saved, open, step, update, openDrawer, setOpen, setStep, clear, restoreFocus: () => opener.current?.focus({ preventScroll: true }) }}>
    {children}
    {renderDrawer && <BookingDrawer />}
  </BookingContext.Provider>;
}
