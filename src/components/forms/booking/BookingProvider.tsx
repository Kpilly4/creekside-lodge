"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_BOOKING_GUESTS, isStay, type BookingDraft, type StayKey } from "@/lib/creekside/booking-rules";
import type { BookingDateStep } from "@/lib/creekside/booking-selection";
import { readSavedDraft, saveBookingDraft } from "@/lib/creekside/booking-storage";
import { consumeBookingLink, recoverBooking } from "@/lib/creekside/booking-recovery";
import { SiteBookingDrawer } from "./BookingDrawer";

const defaults: BookingDraft = { stay: "full-house", guests: 12 };
type Selection = { draft?: BookingDraft; reviewMessage?: string; publish: boolean };
type FixedStay = { stay: StayKey; capacity: number };
type BookingContextValue = {
  reviewMessage?: string;
  storageWarning?: string;
  draft: BookingDraft; saved: boolean; open: boolean; step: BookingDateStep;
  update: (patch: Partial<BookingDraft>) => void;
  onStayNavigate: (href: string) => void;
  openDrawer: (step?: BookingDateStep, stay?: StayKey, returnFocus?: HTMLElement) => void;
  setOpen: (open: boolean) => void; setStep: (step: BookingDateStep) => void;
  clear: () => void; restoreFocus: () => void;
};
const BookingContext = createContext<BookingContextValue | null>(null);
// The same lodging links also appear on pages without a booking form.
export function useStayNavigation() {
  return useContext(BookingContext)?.onStayNavigate;
}

export function useBookingDrawer() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("Booking components require BookingProvider");
  return value;
}

export function BookingProvider({ children, initialStay, fixedStay, renderDrawer = true }: { children: ReactNode; initialStay?: string; fixedStay?: FixedStay; renderDrawer?: boolean }) {
  const fixedKey = fixedStay?.stay;
  const capacity = fixedStay?.capacity ?? MAX_BOOKING_GUESTS;
  const [initial] = useState<BookingDraft>({
    stay: fixedKey ?? (isStay(initialStay) ? initialStay : defaults.stay),
    guests: Math.min(defaults.guests, capacity),
  });
  // Undefined while hydrating. A restored empty tab has no draft.
  const [selection, setSelection] = useState<Selection>();
  const draft = selection?.draft ?? initial;
  const saved = !!selection?.draft;
  const [open, setOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string>();
  const [step, setStep] = useState<BookingDateStep>("arrival");
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const stored = readSavedDraft(fixedKey);
    const recovery = fixedKey ? undefined : recoverBooking(new URL(location.href), stored ?? initial);
    setSelection({
      draft: recovery?.draft ?? stored,
      reviewMessage: recovery?.reviewMessage,
      publish: false,
    });
    setOpen(!!recovery?.open);
  }, [fixedKey, initial]);

  useEffect(() => {
    if (!selection) return;
    const persisted = saveBookingDraft(selection.draft ?? null, fixedKey, selection.publish);
    setStorageWarning(persisted ? undefined : "Your browser may not save this selection. Please check your details if you reload.");
    if (!fixedKey && !selection.publish) consumeBookingLink();
  }, [selection, fixedKey]);

  function update(patch: Partial<BookingDraft>) {
    setSelection((current) => ({ draft: { ...(current?.draft ?? initial), ...patch }, publish: true }));
  }
  function onStayNavigate(href: string) {
    // Next keeps this provider mounted when a guest follows the current property's link.
    if (!fixedKey || href !== `/stays/${fixedKey}` || draft.stay === fixedKey) return;
    setSelection({ draft: { ...draft, stay: fixedKey }, publish: false });
    setStep("arrival");
  }
  function openDrawer(nextStep: BookingDateStep = "arrival", stay?: StayKey, returnFocus?: HTMLElement) {
    opener.current = returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (stay) update({ stay });
    setStep(nextStep);
    setOpen(true);
  }
  function clear() {
    setSelection({ draft: fixedKey ? { stay: draft.stay, guests: draft.guests } : undefined, publish: true });
    setStep("arrival");
  }
  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setStep("arrival");
  }
  function restoreFocus() {
    const target = opener.current;
    if (target?.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
      return;
    }
    // Rotation can replace the mobile opener with the desktop Dates button.
    const fallback = fixedKey ? 'button[aria-controls="available-days"]' : '#reserve button[type="submit"]';
    document.querySelector<HTMLElement>(fallback)?.focus();
  }

  return <BookingContext.Provider value={{
    draft, saved, open, step, reviewMessage: selection?.reviewMessage, storageWarning,
    update, onStayNavigate, openDrawer, setOpen: changeOpen, setStep, clear, restoreFocus,
  }}>
    {children}
    {renderDrawer && <SiteBookingDrawer />}
  </BookingContext.Provider>;
}
