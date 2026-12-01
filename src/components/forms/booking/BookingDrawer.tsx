"use client";

import { useRef, useState } from "react";
import { CalendarDays, ChevronDown, X } from "lucide-react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { protoFontVariables } from "@/lib/fonts";
import { bookingCapacityMessage, stayNames, type StayKey } from "@/lib/creekside/booking-rules";
import { useBookingDrawer } from "./BookingProvider";
import { BookingSelectField, guestChoices } from "./BookingControls";
import { useSelectionQuote } from "./useAvailability";
import { useBookingCalendar } from "./useBookingCalendar";
import { BookingRangeCalendar } from "./BookingRangeCalendar";
import { BookButton, BookingTotal, PriceBreakdown, PriceDetailsButton } from "./BookingPrice";
import { bookingDateRangeLabel } from "./booking-format";

type BookingDrawerProps = {
  pageQuote?: { stay: StayKey; capacity: number; selection: ReturnType<typeof useSelectionQuote>; problem?: string };
};

export function BookingDrawer({ pageQuote }: BookingDrawerProps) {
  const { draft, saved, open, update, setOpen, clear, restoreFocus } = useBookingDrawer();
  const range = useBookingCalendar(open);
  const matchingPageQuote = pageQuote?.stay === draft.stay ? pageQuote : undefined;
  const capacity = matchingPageQuote?.capacity ?? range.request.data?.candidates[0]?.capacity ?? Infinity;
  const selection = useSelectionQuote(draft, open && !matchingPageQuote, range.problem, capacity);
  const { quote, checkout, tooManyGuests } = matchingPageQuote?.selection ?? selection;
  const problem = range.problem || matchingPageQuote?.problem;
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
            {stay === draft.stay && <BookingRangeCalendar controller={range} />}
          </TabsContent>)}
      </div>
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
        {tooManyGuests && <p className="mb-3 text-sm text-red-800" role="alert">{bookingCapacityMessage(draft.stay, capacity, draft.guests)}</p>}
        {(problem || quote.error) && <p className="mb-2 text-sm text-destructive" role="alert">{problem || quote.error}</p>}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 min-[380px]:gap-x-3">
          <div className="min-w-0 text-muted-foreground">
            <p aria-live="polite" className={quote.data ? "h-6 truncate text-xs leading-6 sm:text-sm" : "text-sm"}>
              {quote.data && !problem ? <BookingTotal quote={quote.data} /> : !problem && !quote.error && !tooManyGuests && (quote.loading ? "Confirming price…" : "Select dates to see a quote. Prices in CAD.")}
            </p>
            {draft.from && <p className="flex h-8 items-center gap-1.5 text-sm">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{bookingDateRangeLabel(draft.from, draft.to)}</span>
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
            <BookButton checkout={quote.data && !problem && !range.editingCheckIn ? checkout : undefined} />
          </div>
        </div>
      </Collapsible>
  </>;
  return <Drawer open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (!nextOpen) setExpandedQuote(undefined); }} direction="bottom" handleOnly autoFocus shouldScaleBackground={false}>
    <DrawerContent className={`${protoFontVariables} v-classic booking-drawer mx-auto w-full max-w-[54rem] overflow-hidden border-border bg-background text-foreground data-[vaul-drawer-direction=bottom]:h-[min(calc(100dvh-12px),42rem)] data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-12px)] data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:rounded-t-[1rem] max-sm:data-[vaul-drawer-direction=bottom]:h-[calc(81dvh+20px)] max-sm:data-[vaul-drawer-direction=bottom]:max-h-[calc(81dvh+20px)] lg:max-w-[52.5rem]`} onEscapeKeyDown={(event) => { if (detailsOpen) { event.preventDefault(); closeDetails(); } }} onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }}>
      <Tabs value={draft.stay} onValueChange={(value) => { update({ stay: value as StayKey }); range.setMessage(""); range.setPreview(undefined); }} className="relative min-h-0 flex-1 gap-0" onKeyDown={(event) => { if (event.key.startsWith("Arrow") || /^[1-4]$/.test(event.key)) event.stopPropagation(); }}>{content}</Tabs>
    </DrawerContent>
  </Drawer>;
}
