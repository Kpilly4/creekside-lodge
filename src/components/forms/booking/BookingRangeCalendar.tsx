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
  className?: string;
};

const CalendarRates = createContext<ReadonlyMap<string, number> | null>(null);

function PricedCalendarDay(props: ComponentProps<typeof DayButton>) {
  const day = dateKey(props.day.date);
  const price = useContext(CalendarRates)?.get(day);
  const { range_start, range_end, range_middle, selected, editing_check_in, preview_endpoint, preview_night, unavailable } = props.modifiers;
  let action = "";
  if (range_start) action = editing_check_in ? ". Activate to cancel changing check-in." : ". Activate to change check-in.";
  else if (range_end) action = editing_check_in ? ". Check-out is fixed while changing check-in." : ". Activate to remove check-out.";
  else if (selected && !range_middle) action = ". Activate to clear check-in.";
  return <CalendarDayButton {...props}
    data-booking-day={day}
    data-unavailable={unavailable || undefined}
    data-preview-endpoint={preview_endpoint || undefined}
    data-preview-night={preview_night || undefined}
    data-editing-check-in={range_start && editing_check_in || undefined}
    aria-label={`${props["aria-label"] || dateLabel(day)}${price !== undefined ? `, ${bookingMoney(price)} per night` : ""}${action}`}
    className="booking-calendar-day">
    <b data-today={props.modifiers.today || undefined} data-selected={props.modifiers.selected || undefined} className="booking-date-number relative text-sm font-normal">{props.day.date.getDate()}</b>
    <small className="text-[10px] leading-none tabular-nums opacity-75">{price === undefined ? "—" : `$${Math.round(price).toLocaleString("en-CA")}`}</small>
  </CalendarDayButton>;
}

export function BookingRangeCalendar({ controller, className }: BookingRangeCalendarProps) {
  const { draft } = useBookingDrawer();
  const instructionsId = useId();
  const { request, rates, editingCheckIn, previewRange, setPreview } = controller;
  const checkIn = draft.from;
  const instructions = editingCheckIn
    ? "Choose a new check-in date before check-out, or select your original check-in to cancel."
    : controller.problem || controller.message || "Select check-in and check-out. Unavailable dates can be selected, but cannot be booked.";
  return <>
    <p id={instructionsId} aria-live="polite" className="sr-only">{request.loading ? "Loading live availability…" : instructions}</p>
    {request.error ? <div role="alert" className="py-10 text-center"><p>{request.error}</p><Button variant="outline" className="mt-4" onClick={request.retry}>Try Again</Button></div> : <div
      onPointerMove={(event) => {
        if (event.pointerType === "touch" || !checkIn) return;
        const cell = (event.target as Element).closest<HTMLButtonElement>("[data-booking-day]");
        const date = cell?.dataset.bookingDay;
        setPreview((current) => {
          if (!date || cell?.disabled) return current?.source === "pointer" ? undefined : current;
          return current?.date === date && current.source === "pointer" ? current : { date, source: "pointer" };
        });
      }}
      onPointerLeave={() => setPreview((current) => current?.source === "pointer" ? undefined : current)}
      onBlur={(event) => {
        if (!event.relatedTarget?.closest("[data-booking-day]") || !event.currentTarget.contains(event.relatedTarget)) {
          setPreview((current) => current?.source === "keyboard" ? undefined : current);
        }
      }}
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
      startMonth={localDate(controller.today)} endMonth={localDate(controller.last)}
      numberOfMonths={controller.months} showOutsideDays={false} components={{ DayButton: PricedCalendarDay }}
      data-invalid-range={!!controller.problem}
      modifiers={{
        unavailable: controller.unavailable,
        editing_check_in: editingCheckIn,
        preview_endpoint: previewRange ? localDate(previewRange.endpoint) : [],
        preview_night: (date) => {
          if (!previewRange) return false;
          const day = dateKey(date);
          return day > previewRange.from && day < previewRange.to && day !== checkIn;
        },
      }}
      modifiersClassNames={{ unavailable: "booking-date-unavailable", preview_night: "booking-date-preview", preview_endpoint: "booking-date-preview" }}
      className={cn("booking-calendar mx-auto w-full max-w-[22.4rem] bg-transparent p-0 md:max-w-[46.8rem]", className)}
      classNames={{ months: "relative flex w-full flex-col gap-8 md:flex-row", month: "flex min-w-0 flex-1 flex-col gap-0", day: "group/day relative w-full p-0 text-center", disabled: "text-muted-foreground opacity-40", today: "booking-calendar-today", month_caption: "flex h-10 items-center justify-center", caption_label: "text-[0.8rem] font-medium text-muted-foreground", week: "mt-1 flex w-full" }}
    /></CalendarRates.Provider></div>}
  </>;
}
