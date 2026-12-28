"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MAX_BOOKING_GUESTS, MAX_STAY_NIGHTS, lastBookingDate, nightCount, propertyToday, stayNames, type StayKey } from "@/lib/creekside/booking-rules";
import { cn } from "@/lib/utils";
import { useBookingDrawer } from "./BookingProvider";
import { parseTypedBookingDate } from "./booking-format";
import { BookingDateEntry } from "./BookingDateEntry";
export function BookingReserveButton({ children, className, stay, badge = false, variant }: { children: ReactNode; className?: string; stay?: StayKey; badge?: boolean; variant?: "default" | "outline" }) {
  const { draft, openDrawer } = useBookingDrawer();
  return <Button type="button" variant={variant} aria-haspopup="dialog" className={cn("relative rounded-(--control-radius)", className)} onClick={(event) => openDrawer("arrival", stay, event.currentTarget)}>
    {children}
    {badge && draft.from && <><span aria-hidden="true" className="pointer-events-none absolute top-px right-px size-2.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#df853d] ring-2 ring-background" /><span className="sr-only"> — saved booking selections</span></>}
  </Button>;
}
export function BookingSelectField({ label, value, options, onChange, className }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void; className?: string }) {
  const id = useId();
  return <div className={cn("min-w-0", className)}>
    <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full min-w-0 rounded-(--control-radius) border-input bg-background px-3 text-base shadow-none data-[size=default]:h-12"><SelectValue /></SelectTrigger>
      <SelectContent position="popper" className="classic-booking-select z-[60] max-h-[min(18rem,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] rounded-sm">
        {options.map((option) => <SelectItem key={option.value} value={option.value} className="min-h-10 text-base">{option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  </div>;
}
export const guestChoices = Array.from({ length: MAX_BOOKING_GUESTS }, (_, i) => ({ value: String(i + 1), label: `${i + 1} ${i === 0 ? "guest" : "guests"}` }));
export function AvailabilityBar() {
  const { draft, update, openDrawer, open } = useBookingDrawer();
  const dateFieldId = useId();
  const arrivalRef = useRef<HTMLInputElement>(null);
  const departureRef = useRef<HTMLInputElement>(null);
  type Field = "arrival" | "departure";
  const [edits, setEdits] = useState<Partial<Record<Field, string>>>({});
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const text = { arrival: edits.arrival ?? draft.from ?? "", departure: edits.departure ?? draft.to ?? "" };
  useEffect(() => {
    if (open) {
      setEdits({});
      setErrors({});
    }
  }, [open]);
  function dateError(choice: "arrival" | "departure", value: string | undefined) {
    const label = choice === "arrival" ? "check-in" : "check-out";
    if (!value) return `Enter a valid ${label} date, in YYYY-MM-DD format, such as 2026-12-05.`;
    if (value < propertyToday()) return `Your ${label} date cannot be in the past.`;
    if (value > lastBookingDate(propertyToday())) return `Choose a ${label} date within the next two years.`;
  }
  // Keep invalid text visible for correction while removing it from the saved dates.
  function commit() {
    const arrival = text.arrival.trim();
    const departure = text.departure.trim();
    const from = parseTypedBookingDate(arrival);
    const to = parseTypedBookingDate(departure);
    const nextErrors = {
      arrival: arrival ? dateError("arrival", from) : undefined,
      departure: departure ? dateError("departure", to) : undefined,
    };
    if (!nextErrors.departure && !nextErrors.arrival && to) {
      if (!from || to <= from) nextErrors.departure = "Check-out must be after your check-in date.";
      else if (nightCount(from, to) > MAX_STAY_NIGHTS) nextErrors.departure = `Please choose a stay of ${MAX_STAY_NIGHTS} nights or fewer.`;
    }
    const dates = {
      from: nextErrors.arrival ? undefined : from,
      to: nextErrors.arrival || nextErrors.departure ? undefined : to,
    };
    if (dates.from !== draft.from || dates.to !== draft.to) update(dates);
    setErrors(nextErrors);
    setEdits({
      arrival: nextErrors.arrival ? text.arrival : undefined,
      departure: nextErrors.departure || nextErrors.arrival ? text.departure : undefined,
    });
    return { ...dates, errors: nextErrors };
  }
  function showAvailability(field?: Field) {
    const { from, to, errors } = commit();
    if (!field && (errors.arrival || errors.departure)) {
      (errors.arrival ? arrivalRef : departureRef).current?.focus();
      return;
    }
    if (field && from) openDrawer(field === "arrival" ? "edit-arrival" : "edit-departure");
    else openDrawer(from && !to ? "departure" : "arrival");
  }
  return <section id="reserve" aria-label="Plan your stay" className="@container page-gutter bg-muted py-8">
    <form noValidate onSubmit={(event) => { event.preventDefault(); showAvailability(); }}>
    <div className="classic-booking-grid grid items-end gap-4">
      <BookingSelectField label="Stay" value={draft.stay} options={Object.entries(stayNames).map(([value, label]) => ({ value, label }))} onChange={(stay) => update({ stay: stay as StayKey })} />
      {([ ["Check in", "arrival"], ["Check out", "departure"] ] as const).map(([label, choice]) => <BookingDateEntry key={choice} id={`${dateFieldId}-${choice}`} label={label} value={text[choice]} error={errors[choice]} inputRef={choice === "arrival" ? arrivalRef : departureRef} onChange={(value) => { setEdits((current) => ({ ...current, [choice]: value })); setErrors((current) => ({ ...current, [choice]: undefined })); }} onBlur={commit} onOpenCalendar={() => showAvailability(choice)} />)}
      <BookingSelectField label="Guests" value={String(draft.guests)} options={guestChoices} onChange={(value) => update({ guests: Number(value) })} />
      <Button type="submit" className="classic-button h-12 rounded-(--control-radius) px-7 text-base @max-[14rem]:px-2">Check Availability</Button>
    </div>
    {(["arrival", "departure"] as const).map((choice) => errors[choice] && <p key={choice} id={`${dateFieldId}-${choice}-error`} role="alert" className="mt-3 text-sm text-destructive">{errors[choice]}</p>)}
    </form>
  </section>;
}
