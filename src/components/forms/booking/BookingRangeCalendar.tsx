"use client";

import { createContext, useContext, useId, type ComponentProps } from "react";
import type { DayButton } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { bookingMoney, dateKey, dateLabel, localDate } from "./booking-format";
import { useBookingDrawer } from "./BookingProvider";
import type { useBookingCalendar } from "./useBookingCalendar";

type BookingRangeCalendarProps = {
  controller: ReturnType<typeof useBookingCalendar>;
  numberOfMonths?: number;
  className?: string;
};

const CalendarRates = createContext<BookingRangeCalendarProps["controller"]["rates"] | null>(null);

const dateActions = {
  checkIn: {
    select: "Activate to change check-in.",
    editArrival: "Activate to cancel changing check-in.",
    editDeparture: "Check-in is fixed while changing check-out.",
  },
  checkOut: {
    select: "Activate to remove check-out.",
    editArrival: "Check-out is fixed while changing check-in.",
    editDeparture: "Activate to cancel changing check-out.",
  },
  checkInOnly: {
    select: "Activate to clear check-in.",
    editArrival: "Activate to keep check-in and choose check-out.",
    editDeparture: "Check-in is fixed while changing check-out.",
  },
};

function dateAction(modifiers: ComponentProps<typeof DayButton>["modifiers"]) {
  const mode = modifiers.editing_check_in ? "editArrival" : modifiers.editing_check_out ? "editDeparture" : "select";
  if (modifiers.range_start) return dateActions.checkIn[mode];
  if (modifiers.range_end) return dateActions.checkOut[mode];
  if (modifiers.selected && !modifiers.range_middle) return dateActions.checkInOnly[mode];
}

function PricedCalendarDay(props: ComponentProps<typeof DayButton>) {
  const day = dateKey(props.day.date);
  const rate = useContext(CalendarRates)?.get(day);
  const { range_start, editing_check_in, preview_endpoint, preview_night, unavailable, unconfirmed } = props.modifiers;
  const details = [
    props["aria-label"] || dateLabel(day),
    unconfirmed && "availability unconfirmed",
    props.modifiers.limited && "stay restrictions apply",
    props.modifiers.blocked && "unavailable for this selection",
    unavailable && "unavailable for an overnight stay",
    props.modifiers.no_arrival && "no check-in",
    props.modifiers.no_departure && "no check-out",
    rate && `${bookingMoney(rate.amount, rate.currency)} per night`,
  ].filter(Boolean).join(", ");
  const action = dateAction(props.modifiers);
  return <CalendarDayButton {...props}
    data-booking-day={day}
    data-eligibility={props.modifiers.blocked ? "blocked" : props.modifiers.limited ? "limited" : props.disabled ? "unknown" : "active"}
    data-unavailable={unavailable || undefined}
    data-preview-endpoint={preview_endpoint || undefined}
    data-invalid-preview={props.modifiers.invalid_preview || undefined}
    data-preview-night={preview_night || undefined}
    data-editing-check-in={range_start && editing_check_in || undefined}
    aria-label={action ? `${details}. ${action}` : details}
    className={cn("booking-calendar-day", props.modifiers.no_arrival && "booking-no-arrival", props.modifiers.no_departure && "booking-no-departure")}>
    <b data-today={props.modifiers.today || undefined} data-selected={props.modifiers.selected || undefined} className="booking-date-number relative text-sm font-normal">{props.day.date.getDate()}</b>
    <small className="text-[10px] leading-none tabular-nums opacity-75">{unconfirmed ? "?" : rate ? bookingMoney(rate.amount, rate.currency, 0) : "—"}</small>
  </CalendarDayButton>;
}

export function BookingRangeCalendar({ controller, numberOfMonths = 1, className }: BookingRangeCalendarProps) {
  const { draft } = useBookingDrawer();
  const instructionsId = useId();
  const { request, rates, editingCheckIn, previewRange, setPreview } = controller;
  const checkIn = draft.from;
  const editInstructions = editingCheckIn
    ? (draft.to ? "Choose a new check-in before check-out, or select your original check-in to cancel." : "Choose a new check-in.")
    : undefined;
  const instructions = editInstructions || controller.departureHint || controller.problem || controller.message
    || "Select check-in and check-out to verify availability, even for dates marked unavailable.";
  return <>
    <p id={instructionsId} aria-live="polite" className="sr-only">{request.loading ? "Loading live availability…" : instructions}</p>
    {editInstructions && <p aria-hidden="true" className="mb-2 text-sm text-muted-foreground">{editInstructions}</p>}
    {request.data?.partial && <div className="mb-2 flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
      <p role="status">Some availability couldn’t be confirmed. A ? marks an unconfirmed night.</p>
      <Button type="button" variant="link" className="h-auto p-0 text-sm" onClick={request.retry}>Retry availability</Button>
    </div>}
    {request.error ? <div role="alert" className="py-10 text-center"><p>{request.error}</p><Button variant="outline" className="mt-4" onClick={request.retry}>Try Again</Button></div> : <div
      onPointerMove={(event) => {
        if (event.pointerType === "touch" || !checkIn) return;
        const cell = (event.target as Element).closest("td")?.querySelector<HTMLButtonElement>("[data-booking-day]");
        const date = cell?.disabled ? undefined : cell?.dataset.bookingDay;
        setPreview((current) => {
          if (!date) return current?.source === "pointer" ? undefined : current;
          return current?.date === date && current.source === "pointer" ? current : { date, source: "pointer" };
        });
      }}
      onPointerLeave={() => setPreview((current) => current?.source === "pointer" ? undefined : current)}
      onBlur={(event) => {
        const calendar = event.currentTarget;
        if (event.relatedTarget?.closest("[data-booking-day]") && calendar.contains(event.relatedTarget)) return;
        // Let Tab land before removing preview content inside the drawer's focus trap.
        requestAnimationFrame(() => {
          if (!calendar.isConnected || calendar.querySelector("[data-booking-day]:focus")) return;
          setPreview((current) => current?.source === "keyboard" ? undefined : current);
        });
      }}
      className="booking-calendar-view"
    ><CalendarRates.Provider value={rates}><Calendar
      mode="range" aria-describedby={instructionsId}
      selected={draft.from ? { from: localDate(draft.from), to: draft.to ? localDate(draft.to) : undefined } : undefined}
      onSelect={(_range, date) => { setPreview(undefined); controller.pick(date); }}
      onDayFocus={(date, modifiers) => {
        if (modifiers.disabled) return;
        const day = dateKey(date);
        setPreview((current) => current?.date === day ? current : { date: day, source: "keyboard" });
      }}
      disabled={controller.disabled}
      month={controller.month} onMonthChange={(month) => { setPreview(undefined); controller.setMonth(month); }}
      today={localDate(controller.today)} startMonth={localDate(controller.today)} endMonth={localDate(controller.last)}
      numberOfMonths={numberOfMonths} showOutsideDays={false} components={{ DayButton: PricedCalendarDay }}
      data-invalid-range={!!controller.problem}
      modifiers={{
        blocked: controller.blocked,
        limited: controller.limited,
        unavailable: controller.unavailable,
        unconfirmed: controller.unconfirmed,
        no_arrival: controller.noArrival,
        no_departure: controller.noDeparture,
        editing_check_in: editingCheckIn,
        editing_check_out: controller.editingCheckOut,
        invalid_preview: previewRange?.invalid ? localDate(previewRange.endpoint) : [],
        preview_endpoint: previewRange ? localDate(previewRange.endpoint) : [],
        preview_night: (date) => {
          if (!previewRange) return false;
          const day = dateKey(date);
          return day > previewRange.from && day < previewRange.to && day !== checkIn;
        },
      }}
      modifiersClassNames={{
        unavailable: "booking-date-unavailable",
        preview_night: "booking-date-preview",
        preview_endpoint: "booking-date-preview",
      }}
      className={cn("booking-calendar mx-auto w-full max-w-[22.4rem] bg-transparent p-0 md:max-w-[46.8rem]", className)}
      classNames={{ months: "relative flex w-full flex-col gap-8 md:flex-row", month: "flex min-w-0 flex-1 flex-col gap-0", day: "group/day relative w-full p-0 text-center", disabled: "booking-date-disabled", today: "booking-calendar-today", month_caption: "flex h-10 items-center justify-center", caption_label: "text-[0.8rem] font-medium text-muted-foreground", week: "mt-1 flex w-full" }}
    /></CalendarRates.Provider>
      <div aria-hidden="true" className="flex flex-wrap justify-center gap-x-5 text-xs text-muted-foreground">
        <span className="booking-arrival-key">No check-in</span>
        <span className="booking-departure-key">No check-out</span>
      </div>
    </div>}
  </>;
}
