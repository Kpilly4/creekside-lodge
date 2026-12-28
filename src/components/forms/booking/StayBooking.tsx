"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { bookingCapacityMessage, nightCount, stayNames, type StayKey } from "@/lib/creekside/booking-rules";
import { BookingSelectField, guestChoices } from "./BookingControls";
import { BookingDrawer } from "./BookingDrawer";
import { useBookingDrawer } from "./BookingProvider";
import { BookingRangeCalendar } from "./BookingRangeCalendar";
import { BookButton, BookingTotal, PriceBreakdown, PriceDetailsButton } from "./BookingPrice";
import { bookingDateRangeLabel, bookingNightsLabel, bookingShortDate, dateLabel, localDate } from "./booking-format";
import { useBookingCalendar } from "./useBookingCalendar";

type StayBookingProps = {
  stay: StayKey;
  children: ReactNode;
};

export function StayBooking({ stay: pageStay, children }: StayBookingProps) {
  const { draft, open, openDrawer, clear, update, storageWarning } = useBookingDrawer();
  const range = useBookingCalendar(true);
  const { capacity, quote, checkout, tooManyGuests } = range;
  const stay = draft.stay;
  const switched = stay !== pageStay;
  const calendarTitle = useRef<HTMLHeadingElement>(null);
  const priceTrigger = useRef<HTMLButtonElement>(null);
  const [priceOpen, setPriceOpen] = useState(false);
  const { from, to, guests } = draft;
  const nights = from && to ? nightCount(from, to) : 0;
  const shownNights = range.previewRange?.nights ?? nights;
  const dates = bookingDateRangeLabel(from, to);
  const desktopDates = from && to ? bookingShortDate.formatRange(localDate(from), localDate(to)) : dates;
  const dateControlLabel = from ? `Change dates, check-in ${dateLabel(from)}${to ? `, check-out ${dateLabel(to)}` : ""}` : "Select dates";
  const error = (tooManyGuests && bookingCapacityMessage(stay, capacity, guests)) || range.problem || quote.error;

  useEffect(() => {
    if (!priceOpen) return;
    const desktop = matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) {
        setPriceOpen(false);
      }
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [priceOpen]);

  function showCalendar() {
    const title = calendarTitle.current;
    if (!title) return;
    if (from && from >= range.today) range.setMonth(localDate(from));
    title.focus({ preventScroll: true });
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    title.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
  }

  function closePriceDetails() {
    setPriceOpen(false);
    priceTrigger.current?.focus({ preventScroll: true });
  }

  const message = quote.loading ? "Confirming availability and price…" : range.quotePrompt;
  const dateSummary = [nights ? bookingNightsLabel(nights) : "", range.priceLabel].filter(Boolean).join(" ▪ ");
  return <>
    <div className="grid gap-12 [--booking-panel-top:2rem] [--booking-panel-padding:1.25rem] lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.66fr)] lg:gap-[clamp(2.75rem,6vw,6rem)] xl:[--booking-panel-padding:1.75rem]">
      <div className="min-w-0">
        {children}
        <section aria-labelledby="available-days" className="mt-12 hidden min-h-[calc(100dvh_-_9rem)] border-t border-border pt-9 lg:block">
          <h2 ref={calendarTitle} id="available-days" tabIndex={-1} className="text-3xl [--anchor-offset:calc(var(--booking-panel-top)_+_var(--booking-panel-padding)_+_1px)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">{switched ? `${stayNames[stay]} availability` : "Available days"}</h2>
          <div className="mt-4 max-w-[34rem]">
            {storageWarning && <p role="status" className="mb-2 text-sm">{storageWarning}</p>}
            <BookingRangeCalendar controller={range} className="max-w-none md:max-w-none [&_.booking-date-number]:text-base [&_small]:text-xs" />
            <div className="mt-3 flex min-h-10 items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {shownNights > 0 && bookingNightsLabel(shownNights)}
                {shownNights > 0 && from && !to && " ▪ "}
                {from && !to && (range.departureHint ?? "Choose check-out.")}
                {range.editingCheckIn && `${shownNights > 0 ? " ▪ " : ""}Change check-in.`}
              </p>
              {from && <Button variant="link" className="rounded-(--control-radius) px-0 underline underline-offset-4" onClick={() => { clear(); range.reset(); calendarTitle.current?.focus({ preventScroll: true }); }}>Clear dates</Button>}
            </div>
          </div>
        </section>
      </div>
      <aside aria-label="Book this stay" className="sticky top-(--booking-panel-top) hidden max-h-[calc(100dvh-4rem)] self-start overflow-y-auto border border-border bg-secondary/55 p-(--booking-panel-padding) lg:block">
        <h2 className="text-3xl">Book {stayNames[stay]}</h2>
        {switched && <Button variant="link" className="px-0" onClick={() => update({ stay: pageStay })}>Switch to {stayNames[pageStay]}</Button>}
        <div className="my-6 grid grid-cols-2 items-end gap-3">
          <div className="min-w-0">
            <span className="mb-2 block text-sm font-medium">Dates</span>
            <Button type="button" variant="outline" aria-label={dateControlLabel} aria-controls="available-days" className="h-auto min-h-12 w-full justify-between rounded-(--control-radius) border-input bg-background px-3 py-1 font-normal shadow-none hover:bg-background hover:text-foreground xl:text-base" onClick={showCalendar}>
              <span className="min-w-0 text-left leading-tight text-balance whitespace-normal">{desktopDates}</span><CalendarDays aria-hidden="true" className="size-4 text-muted-foreground" />
            </Button>
          </div>
          <BookingSelectField label="Guests" value={String(guests)} options={guestChoices} onChange={(value) => update({ guests: Number(value) })} />
        </div>
        <div aria-live="polite" className="mb-5">
          {quote.data ? <PriceBreakdown quote={quote.data} /> : <p className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{error || message}</p>}
          {quote.error && <Button variant="link" className="h-8 px-0" onClick={quote.retry}>Retry quote</Button>}
        </div>
        <div className="grid"><BookButton stay={stay} checkout={checkout} /></div>
      </aside>
    </div>
    <aside aria-label="Book this stay" inert={open} className="booking-bar fixed inset-x-0 bottom-0 z-30 border-t border-border bg-secondary pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <Collapsible open={priceOpen && !!quote.data} onOpenChange={(next) => {
        setPriceOpen(next);
        // WebKit leaves focus outside the panel after a tap, so Escape misses it.
        if (next) priceTrigger.current?.focus({ preventScroll: true });
      }} onKeyDown={(event) => {
        if (priceOpen && event.key === "Escape") {
          event.stopPropagation();
          closePriceDetails();
        }
      }}>
        <div className="booking-summary page-gutter mx-auto grid max-w-[100rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 min-[380px]:gap-x-3">
          {error && <p role="alert" className="col-span-full mb-1 text-sm text-destructive">{error}</p>}
          <div className="min-w-0">
            <p className="text-xs font-medium">{stayNames[stay]}</p>
            <p aria-live="polite" className="flex flex-wrap items-baseline text-xs leading-6 text-muted-foreground empty:hidden sm:text-sm">
              {quote.data && <BookingTotal quote={quote.data} />}
              {!error && !quote.data && (quote.loading ? "Confirming price…" : dateSummary)}
            </p>
            <Button type="button" variant="link" aria-label={dateControlLabel} aria-haspopup="dialog" className="relative h-auto min-h-8 max-w-full justify-start gap-1.5 whitespace-normal rounded-(--control-radius) px-0 py-0 text-left before:absolute before:inset-x-0 before:-inset-y-1.5 has-[>svg]:px-0" onClick={(event) => {
              setPriceOpen(false);
              openDrawer(from && !to ? "departure" : "arrival", undefined, event.currentTarget);
            }}>
              <CalendarDays aria-hidden="true" /><span className="underline underline-offset-4">{dates}</span>
            </Button>
          </div>
          <div className="flex items-center gap-1.5 min-[380px]:gap-2">
            <PriceDetailsButton buttonRef={priceTrigger} disabled={!quote.data} />
            <BookButton stay={stay} checkout={checkout} />
          </div>
        </div>
        {quote.data && <CollapsibleContent className="booking-price-details absolute inset-x-0 bottom-full max-h-[65dvh] overflow-y-auto overscroll-contain rounded-t-[1rem] border-t border-border bg-secondary">
          <div className="page-gutter mx-auto max-w-[100rem] pt-4 pb-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-2xl">Price Details</h2>
              <Button variant="ghost" size="icon-lg" aria-label="Collapse price details" className="rounded-(--control-radius)" onClick={closePriceDetails}><ChevronDown aria-hidden="true" /></Button>
            </div>
            <PriceBreakdown quote={quote.data} />
          </div>
        </CollapsibleContent>}
      </Collapsible>
    </aside>
    <BookingDrawer range={range} />
  </>;
}
