"use client";

import { useRef, useState } from "react";
import { CalendarDays, ChevronDown, X } from "lucide-react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { bookingCapacityMessage, stayNames, type StayKey } from "@/lib/creekside/booking-rules";
import { useBookingDrawer } from "./BookingProvider";
import { BookingSelectField, guestChoices } from "./BookingControls";
import { useBookingCalendar } from "./useBookingCalendar";
import { BookingRangeCalendar } from "./BookingRangeCalendar";
import { BookButton, BookingTotal, PriceBreakdown, PriceDetailsButton } from "./BookingPrice";
import { bookingDateRangeLabel, bookingNightsLabel } from "./booking-format";

export function SiteBookingDrawer() {
  const { open } = useBookingDrawer();
  const range = useBookingCalendar(open);
  return <BookingDrawer range={range} />;
}

export function BookingDrawer({ range }: { range: ReturnType<typeof useBookingCalendar> }) {
  const { draft, saved, open, reviewMessage, storageWarning, update, setOpen, clear, restoreFocus } = useBookingDrawer();
  const { capacity, quote, checkout, tooManyGuests, problem } = range;
  const error = problem || quote.error;
  const hasNotices = reviewMessage || storageWarning || tooManyGuests || error;
  const showPrompt = range.departureHint || range.previewRange;
  const showPrice = !error && !tooManyGuests;
  const [expandedQuote, setExpandedQuote] = useState<string>();
  const detailsTrigger = useRef<HTMLButtonElement>(null);
  const drawerTitle = useRef<HTMLHeadingElement>(null);
  const quoteKey = JSON.stringify([draft, quote.data?.total]);
  const detailsOpen = open && !problem && !!quote.data && expandedQuote === quoteKey;
  function closeDetails() {
    setExpandedQuote(undefined);
    requestAnimationFrame(() => detailsTrigger.current?.focus());
  }
  const content = <>
      {detailsOpen && <button type="button" className="absolute inset-0 z-10 cursor-default" aria-label="Close price details to return to the calendar" onClick={closeDetails} data-vaul-no-drag tabIndex={-1} />}
      <DrawerHeader inert={detailsOpen} className="relative grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0 border-b border-border px-5 pb-0 pt-0 text-left max-sm:mt-2 sm:px-8 md:gap-y-0">
        <div className="contents">
          <DrawerTitle ref={drawerTitle} tabIndex={-1} className="col-span-2 col-start-1 row-start-1 min-w-0 pr-10 font-[family-name:var(--display-font)] text-3xl font-normal">Check Availability</DrawerTitle>
          <div className="booking-header-actions contents">
            <BookingSelectField label="Guests" value={String(draft.guests)} options={guestChoices} onChange={(value) => update({ guests: Number(value) })} className="booking-header-guests col-start-2 row-start-2 w-24 [&>label]:sr-only max-sm:[&_[data-slot=select-trigger]]:gap-1 max-sm:[&_[data-slot=select-trigger]]:text-sm sm:w-28" />
            <DrawerClose asChild><Button variant="ghost" size="icon" aria-label="Close availability drawer" className="col-start-2 row-start-1 justify-self-end rounded-(--control-radius)"><X /></Button></DrawerClose>
          </div>
        </div>
        <DrawerDescription className="sr-only">Select your stay, dates and guest count to see availability and a complete quote.</DrawerDescription>
        <TabsList variant="line" aria-label="Lodging options" className="booking-stay-tabs col-start-1 row-start-2 -mb-px h-12 gap-1 p-0 group-data-[orientation=horizontal]/tabs:h-12 sm:gap-6">
          {Object.entries(stayNames).map(([value, label]) => <TabsTrigger key={value} value={value} className="booking-stay-tab h-12 rounded-(--control-radius) px-1 text-sm after:hidden sm:px-2 sm:text-base"><span className="relative top-0.5">{label}</span></TabsTrigger>)}
        </TabsList>
      </DrawerHeader>
      <div inert={detailsOpen} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2.5 pt-4 [scrollbar-gutter:stable] sm:px-8" data-vaul-no-drag>
          {Object.keys(stayNames).map((stay) => <TabsContent key={stay} value={stay} aria-label={`${stayNames[stay as StayKey]} availability`}>
            {stay === draft.stay && <BookingRangeCalendar controller={range} numberOfMonths={range.months} />}
          </TabsContent>)}
      </div>
      {!detailsOpen && showPrompt && (
        <p className="flex shrink-0 flex-wrap items-baseline justify-end gap-x-2 border-t border-border px-4 py-2 text-right text-sm text-muted-foreground max-[380px]:text-xs sm:gap-x-3 sm:px-8">
          {range.departureHint && <span aria-hidden="true">{range.departureHint}</span>}
          {range.previewRange && <>
            {!range.departureHint && <span>Preview</span>}
            <span className="border-l border-border pl-2 font-medium text-foreground tabular-nums sm:pl-3">{bookingNightsLabel(range.previewRange.nights)}</span>
          </>}
        </p>
      )}
      <Collapsible open={detailsOpen} onOpenChange={(expanded) => setExpandedQuote(expanded ? quoteKey : undefined)} className="booking-drawer-footer relative z-20 shrink-0 border-t border-border bg-secondary px-4 pt-3 sm:px-8" data-vaul-no-drag>
        {quote.data && <CollapsibleContent className="booking-price-details absolute inset-x-0 bottom-full max-h-[45dvh] overflow-y-auto overscroll-contain rounded-t-[1rem] border-t border-border bg-secondary">
          <div className="px-4 pt-4 pb-5 sm:px-8">
            <div className="mb-3 flex items-center justify-between gap-4">
              <h3 className="font-[family-name:var(--display-font)] text-2xl">Price Details</h3>
              <Button variant="ghost" size="icon-lg" aria-label="Collapse price details" className="rounded-(--control-radius)" onClick={closeDetails}><ChevronDown aria-hidden="true" /></Button>
            </div>
            <PriceBreakdown quote={quote.data} />
          </div>
        </CollapsibleContent>}
        {hasNotices && <div className="max-h-[max(2.5rem,calc(100dvh-17rem))] overflow-y-auto overscroll-contain text-sm">
          {error && <p className="mb-2 text-destructive" role="alert">{error}</p>}
          {tooManyGuests && <p className="mb-3 text-destructive" role="alert">{bookingCapacityMessage(draft.stay, capacity, draft.guests)}</p>}
          {reviewMessage && <p role="status" className="mb-2">{reviewMessage}</p>}
          {storageWarning && <p role="status" className="mb-2">{storageWarning}</p>}
        </div>}
        <div className="booking-summary grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 min-[380px]:gap-x-3">
          <div className="min-w-0 text-muted-foreground">
            <p aria-live="polite" className={quote.data ? "flex flex-wrap items-baseline text-xs leading-5 sm:text-sm" : "text-sm"}>
              {showPrice && quote.data && <BookingTotal quote={quote.data} />}
              {showPrice && !quote.data && (quote.loading ? "Confirming price…" : range.quotePrompt)}
            </p>
            {draft.from && <p className="flex min-h-8 items-center gap-1.5 text-sm">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              <span>{bookingDateRangeLabel(draft.from, draft.to)}</span>
            </p>}
            {quote.error && <Button variant="link" className="h-8 px-0" onClick={quote.retry}>Retry quote</Button>}
          </div>
          <div className="flex items-center gap-1.5 min-[380px]:gap-2">
            <Button type="button" variant="link" aria-label="Clear booking selections" disabled={!saved} className="h-11 rounded-(--control-radius) px-1.5 text-xs underline underline-offset-4 sm:h-12 sm:px-3 sm:text-sm" onClick={() => {
              setExpandedQuote(undefined);
              clear();
              range.reset();
              requestAnimationFrame(() => drawerTitle.current?.focus({ preventScroll: true }));
            }}>Clear</Button>
            <PriceDetailsButton buttonRef={detailsTrigger} disabled={!quote.data || !!problem} />
            <BookButton stay={draft.stay} checkout={checkout} />
          </div>
        </div>
      </Collapsible>
  </>;
  return <Drawer open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (!nextOpen) setExpandedQuote(undefined); }} direction="bottom" handleOnly autoFocus shouldScaleBackground={false}>
    <DrawerContent className={`booking-drawer mx-auto w-full max-w-[54rem] overflow-hidden border-border bg-background text-foreground data-[vaul-drawer-direction=bottom]:h-[min(calc(100dvh-12px),42rem)] data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-12px)] data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:rounded-t-[1rem] max-sm:data-[vaul-drawer-direction=bottom]:h-[calc(81dvh+20px)] max-sm:data-[vaul-drawer-direction=bottom]:max-h-[calc(81dvh+20px)] lg:max-w-[52.5rem]`} onEscapeKeyDown={(event) => { if (detailsOpen) { event.preventDefault(); closeDetails(); } }} onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }}>
      <Tabs value={draft.stay} onValueChange={(value) => { update({ stay: value as StayKey }); range.setMessage(""); range.setPreview(undefined); }} className="relative min-h-0 flex-1 gap-0" onKeyDown={(event) => { if (event.key.startsWith("Arrow") || /^[1-4]$/.test(event.key)) event.stopPropagation(); }}>{content}</Tabs>
    </DrawerContent>
  </Drawer>;
}
