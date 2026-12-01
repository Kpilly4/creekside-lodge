"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { protoFontVariables } from "@/lib/fonts";
import { MAX_BOOKING_GUESTS, addDays, nightCount, propertyToday, stayNames, type StayKey } from "@/lib/creekside/booking-rules";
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
      <SelectContent position="popper" className={`${protoFontVariables} v-classic classic-booking-select z-[60] max-h-72 w-[var(--radix-select-trigger-width)] rounded-sm font-[family-name:var(--text-font)]`}>
        {options.map((option) => <SelectItem key={option.value} value={option.value} className="min-h-10 text-base">{option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  </div>;
}
export const guestChoices = Array.from({ length: MAX_BOOKING_GUESTS }, (_, i) => ({ value: String(i + 1), label: `${i + 1} ${i === 0 ? "guest" : "guests"}` }));
export function AvailabilityBar() {
  const { draft, update, openDrawer, setStep } = useBookingDrawer();
  const dateFieldId = useId();
  const arrivalRef = useRef<HTMLInputElement>(null);
  const departureRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState({ arrival: draft.from ?? "", departure: draft.to ?? "" });
  const [errors, setErrors] = useState<{ arrival?: string; departure?: string }>({});
  useEffect(() => {
    setText({ arrival: draft.from ?? "", departure: draft.to ?? "" });
    setErrors({});
  }, [draft.from, draft.to]);
  function dateError(choice: "arrival" | "departure", value: string | undefined) {
    const label = choice === "arrival" ? "check-in" : "check-out";
    if (!value) return `Enter a valid ${label} date, in YYYY-MM-DD format, such as 2026-12-05.`;
    if (value < propertyToday()) return `Your ${label} date cannot be in the past.`;
    if (value > addDays(propertyToday(), 730)) return `Choose a ${label} date within the next two years.`;
  }
  function commit(choice: "arrival" | "departure") {
    const raw = text[choice].trim();
    if (!raw) {
      if (choice === "arrival" ? !!draft.from || !!draft.to : !!draft.to) update(choice === "arrival" ? { from: undefined, to: undefined } : { to: undefined });
      setErrors((current) => ({ ...current, [choice]: undefined }));
      return;
    }
    const parsed = parseTypedBookingDate(raw);
    let error = dateError(choice, parsed);
    if (!error && choice === "departure" && (!draft.from || parsed! <= draft.from)) error = "Check-out must be after your check-in date.";
    if (!error && choice === "departure" && draft.from && nightCount(draft.from, parsed!) > 90) error = "Please choose a stay of 90 nights or fewer.";
    setErrors((current) => ({ ...current, [choice]: error }));
    if (error || !parsed) return;
    setText((current) => ({ ...current, [choice]: parsed }));
    if (parsed !== (choice === "arrival" ? draft.from : draft.to)) update(choice === "arrival" ? { from: parsed, to: draft.to && draft.to > parsed ? draft.to : undefined } : { to: parsed });
  }
  function showAvailability() {
    const from = text.arrival.trim() ? parseTypedBookingDate(text.arrival) : undefined;
    const to = text.departure.trim() ? parseTypedBookingDate(text.departure) : undefined;
    const nextErrors = { arrival: text.arrival.trim() ? dateError("arrival", from) : undefined, departure: text.departure.trim() ? dateError("departure", to) : undefined };
    if (!nextErrors.departure && to && (!from || to <= from)) nextErrors.departure = "Check-out must be after your check-in date.";
    if (!nextErrors.departure && from && to && nightCount(from, to) > 90) nextErrors.departure = "Please choose a stay of 90 nights or fewer.";
    setErrors(nextErrors);
    if (nextErrors.arrival || nextErrors.departure) { (nextErrors.arrival ? arrivalRef : departureRef).current?.focus(); return; }
    if (from !== draft.from || to !== draft.to) update({ from, to });
    openDrawer();
    if (from && !to) setStep("departure");
  }
  return <section id="reserve" aria-label="Plan your stay" className="page-gutter bg-muted py-8">
    <form noValidate onSubmit={(event) => { event.preventDefault(); showAvailability(); }}>
    <div className="classic-booking-grid grid items-end gap-4">
      <BookingSelectField label="Stay" value={draft.stay} options={Object.entries(stayNames).map(([value, label]) => ({ value, label }))} onChange={(stay) => update({ stay: stay as StayKey })} />
      {([ ["Check in", "arrival"], ["Check out", "departure"] ] as const).map(([label, choice]) => <BookingDateEntry key={choice} id={`${dateFieldId}-${choice}`} label={label} value={text[choice]} error={errors[choice]} inputRef={choice === "arrival" ? arrivalRef : departureRef} onChange={(value) => { setText((current) => ({ ...current, [choice]: value })); setErrors((current) => ({ ...current, [choice]: undefined })); }} onBlur={() => commit(choice)} onOpenCalendar={() => {
        setText({ arrival: draft.from ?? "", departure: draft.to ?? "" });
        setErrors({}); openDrawer(choice);
      }} />)}
      <BookingSelectField label="Guests" value={String(draft.guests)} options={guestChoices} onChange={(value) => update({ guests: Number(value) })} />
      <Button type="submit" className="classic-button h-12 rounded-(--control-radius) px-7 text-sm">Check Availability</Button>
    </div>
    {(["arrival", "departure"] as const).map((choice) => errors[choice] && <p key={choice} id={`${dateFieldId}-${choice}-error`} role="alert" className="mt-3 text-sm text-destructive">{errors[choice]}</p>)}
    </form>
  </section>;
}
