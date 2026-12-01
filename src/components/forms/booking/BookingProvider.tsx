"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_BOOKING_GUESTS, isStay, restoreBookingDraft, stayNames, type BookingDateStep, type BookingDraft, type StayKey } from "@/lib/creekside/booking-rules";
import { BookingDrawer } from "./BookingDrawer";

const storageKey = "creekside-booking-v2";
const legacyKey = "creekside-booking-v1";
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

function readDraft(key: string) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    return restoreBookingDraft(value?.guests === 17 || value?.guests === 18 ? { ...value, guests: MAX_BOOKING_GUESTS } : value);
  } catch {
    return undefined;
  }
}

function readSavedDraft(preferredStay?: StayKey) {
  if (localStorage.getItem(storageKey) !== null) return readDraft(storageKey);
  const legacyKeys = [
    ...(preferredStay ? [`${legacyKey}:${preferredStay}`] : []),
    legacyKey,
    ...Object.keys(stayNames).filter((stay) => stay !== preferredStay).map((stay) => `${legacyKey}:${stay}`),
  ];
  const legacyDrafts = legacyKeys.map(readDraft);
  return legacyDrafts.find((draft) => draft?.from) ?? legacyDrafts.find(Boolean);
}

export function BookingProvider({ children, initialStay, fixedStay, renderDrawer = true }: { children: ReactNode; initialStay?: string; fixedStay?: FixedStay; renderDrawer?: boolean }) {
  const fixedKey = fixedStay?.stay;
  const capacity = fixedStay?.capacity ?? MAX_BOOKING_GUESTS;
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
      const stored = readSavedDraft(fixedKey);
      if (stored) {
        setDraft(stored);
        setSaved(true);
      }
    } catch { /* Storage may be unavailable in private browsing. */ }
    const requestedStay = new URLSearchParams(location.search).get("stay");
    if (!fixedKey && isStay(requestedStay)) setDraft((current) => ({ ...current, stay: requestedStay }));
    if (!fixedKey && location.hash === "#reserve") setOpen(true);
    setReady(true);
  }, [fixedKey]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify(saved ? draft : null)); } catch { /* In-memory selections still work. */ }
  }, [draft, ready, saved]);
  function update(patch: Partial<BookingDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setSaved(true);
  }
  function openDrawer(nextStep: "arrival" | "departure" = "arrival", stay?: StayKey, returnFocus?: HTMLElement) {
    opener.current = returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const selectedStay = stay ?? fixedKey;
    if (selectedStay) update({ stay: selectedStay });
    setStep(nextStep === "departure" && draft.from ? "departure" : "arrival");
    setOpen(true);
  }
  function clear() {
    setDraft(fixedKey ? { stay: draft.stay, guests: draft.guests } : { ...defaults });
    setSaved(!!fixedKey);
    setStep("arrival");
  }
  return <BookingContext.Provider value={{ draft, saved, open, step, update, openDrawer, setOpen, setStep, clear, restoreFocus: () => opener.current?.focus({ preventScroll: true }) }}>
    {children}
    {renderDrawer && <BookingDrawer />}
  </BookingContext.Provider>;
}
