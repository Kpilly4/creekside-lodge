"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp, X } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { protoFontVariables } from "@/lib/fonts";
import { bookingCapacityMessage, stayNames, type StayKey } from "@/lib/creekside/booking-rules";
import { useBookingDrawer } from "./BookingProvider";
import { BookingSelectField, guestChoices } from "./BookingControls";
import { useQuote } from "./useAvailability";
import { useBookingCalendar } from "./useBookingCalendar";
import { BookingRangeCalendar } from "./BookingRangeCalendar";
import { bookingMoney as cash } from "./booking-format";

export function BookingDrawer() {
  const { draft, saved, open, update, setOpen, clear, restoreFocus } = useBookingDrawer();
  const range = useBookingCalendar(open);
  const capacity = range.request.data?.candidates[0]?.capacity;
  const tooManyGuests = !!capacity && draft.guests > capacity;
  const complete = !!draft.from && !!draft.to;
  // Quote validation uses a fresh server calendar for the whole stay. Browsing
  // another month must not discard a valid quote outside the visible window.
  const quote = useQuote(open && complete && !tooManyGuests && !range.problem ? draft : undefined);
  const [expandedQuote, setExpandedQuote] = useState<string>();
  const detailsTrigger = useRef<HTMLButtonElement>(null);
  const quoteKey = JSON.stringify([draft, quote.data?.total]);
  const detailsOpen = open && !!quote.data && expandedQuote === quoteKey;
  function closeDetails() {
    setExpandedQuote(undefined);
    requestAnimationFrame(() => detailsTrigger.current?.focus());
  }
  const checkout = draft.from && draft.to ? `/api/booking/checkout?${new URLSearchParams({ stay: draft.stay, from: draft.from, to: draft.to, guests: String(draft.guests) })}` : undefined;
  const previewNights = range.previewRange?.nights;
  return <Drawer open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (!nextOpen) setExpandedQuote(undefined); }} direction="bottom" handleOnly autoFocus shouldScaleBackground={false}>
    <DrawerContent className={`${protoFontVariables} v-classic booking-drawer mx-auto w-full max-w-[54rem] overflow-hidden border-border bg-background text-foreground data-[vaul-drawer-direction=bottom]:h-[min(calc(100dvh-12px),42rem)] data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-12px)] data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:rounded-t-[1rem] max-sm:data-[vaul-drawer-direction=bottom]:h-[calc(81dvh+20px)] max-sm:data-[vaul-drawer-direction=bottom]:max-h-[calc(81dvh+20px)] lg:max-w-[52.5rem]`} onEscapeKeyDown={(event) => { if (detailsOpen) { event.preventDefault(); closeDetails(); } }} onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }} onKeyDown={(event) => { if (event.key.startsWith("Arrow") || /^[1-4]$/.test(event.key)) event.stopPropagation(); }}>
      <Tabs value={draft.stay} onValueChange={(value) => { update({ stay: value as StayKey }); range.setMessage(""); range.setPreview(undefined); }} className="relative min-h-0 flex-1 gap-0">
      {detailsOpen && <button type="button" className="absolute inset-0 z-10 cursor-default" aria-label="Close price details to return to the calendar" onClick={closeDetails} data-vaul-no-drag tabIndex={-1} />}
      <DrawerHeader inert={detailsOpen} className="relative grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0 border-b border-border px-5 pb-0 pt-0 text-left max-sm:mt-2 sm:px-8 md:gap-y-0">
        <div className="contents">
          <DrawerTitle className="col-span-2 col-start-1 row-start-1 min-w-0 pr-10 font-[family-name:var(--display-font)] text-3xl font-normal">Check Availability</DrawerTitle>
          <div className="booking-header-actions contents">
            <BookingSelectField label="Guests" value={String(draft.guests)} options={guestChoices} onChange={(value) => update({ guests: Number(value) })} className="booking-header-guests col-start-2 row-start-2 w-24 [&>label]:sr-only max-sm:[&_[data-slot=select-trigger]]:gap-1 max-sm:[&_[data-slot=select-trigger]]:text-sm sm:w-28" />
            <DrawerClose asChild><Button variant="ghost" size="icon" aria-label="Close availability drawer" className="col-start-2 row-start-1 justify-self-end rounded-sm"><X /></Button></DrawerClose>
          </div>
        </div>
        <DrawerDescription className="sr-only">Select your stay, dates and guest count to see availability and a complete quote.</DrawerDescription>
        <TabsList variant="line" aria-label="Lodging options" className="booking-stay-tabs col-start-1 row-start-2 -mb-px h-12 gap-1 p-0 group-data-[orientation=horizontal]/tabs:h-12 sm:gap-6">
          {Object.entries(stayNames).map(([value, label]) => <TabsTrigger key={value} value={value} className="booking-stay-tab h-12 rounded-none px-1 text-sm after:hidden sm:px-2 sm:text-base"><span className="relative top-0.5">{label}</span></TabsTrigger>)}
        </TabsList>
      </DrawerHeader>
      <div inert={detailsOpen} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2.5 pt-4 [scrollbar-gutter:stable] sm:px-8" data-vaul-no-drag>
          {Object.keys(stayNames).map((stay) => <TabsContent key={stay} value={stay} aria-label={`${stayNames[stay as StayKey]} availability`}>
            {stay === draft.stay && <BookingRangeCalendar controller={range} />}
          </TabsContent>)}
      </div>
      {draft.from && !range.request.error && (
        <p className="min-h-5 shrink-0 px-5 pb-1 text-right text-xs text-muted-foreground sm:px-8">
          {previewNights ? `${previewNights} ${previewNights === 1 ? "night" : "nights"}` : null}
          {previewNights && !draft.to ? " ▪ " : null}
          {!draft.to && "Choose check-out."}
        </p>
      )}
      <Collapsible open={detailsOpen} onOpenChange={(expanded) => setExpandedQuote(expanded ? quoteKey : undefined)} className="booking-drawer-footer relative z-20 shrink-0 border-t border-border bg-secondary px-5 py-2 sm:px-8" data-vaul-no-drag>
        {quote.data && <CollapsibleContent className="booking-price-details absolute inset-x-0 bottom-full max-h-[45dvh] overflow-y-auto overscroll-contain bg-secondary">
          <div className="border-t border-border px-5 pb-4 pt-3 sm:px-8">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h3 className="text-base font-medium">Price Details</h3>
            <Button variant="ghost" size="icon" aria-label="Collapse price details" onClick={closeDetails}><ChevronDown aria-hidden="true" /></Button>
          </div>
          <ul className="space-y-2 border-b border-border pb-4 pr-2.5 text-sm">
            {quote.data.components.map((item, index) => <li key={`${item.title}-${index}`} className="flex justify-between gap-4"><span>{item.title}{!item.included ? " (separate)" : ""}</span><span className="shrink-0 tabular-nums">{cash(item.total, quote.data!.currency)}</span></li>)}
          </ul>
          </div>
        </CollapsibleContent>}
        {tooManyGuests && <p className="mb-3 text-sm text-red-800" role="alert">{bookingCapacityMessage(draft.stay, capacity, draft.guests)}</p>}
        {(range.problem || quote.error) && <p className="mb-2 text-sm text-destructive" role="alert">{range.problem || quote.error}</p>}
        {range.editingCheckIn && !range.request.error && <p className="mb-1 text-right text-xs text-muted-foreground">Change check-in.</p>}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,10rem)_auto]">
        {quote.data && <div className="contents">
          <p className="col-start-1 row-start-1 min-w-0 text-sm text-muted-foreground sm:col-span-3">{draft.guests} guests ▪ {quote.data.nights} nights ▪ includes fees &amp; taxes</p>
          <CollapsibleTrigger asChild>
            <Button aria-hidden={detailsOpen || undefined} tabIndex={detailsOpen ? -1 : undefined} style={{ visibility: detailsOpen ? "hidden" : undefined }} ref={detailsTrigger} variant="outline" className="col-start-2 row-start-1 relative top-0.5 h-8 w-40 shrink-0 self-start justify-self-end gap-1 rounded-sm border-border bg-transparent px-3 py-1 text-sm text-muted-foreground sm:row-start-2 sm:top-0 sm:h-12 sm:w-full sm:self-center">Price Details <ChevronUp aria-hidden="true" className="size-3" /></Button>
          </CollapsibleTrigger>
        </div>}
        <div className="contents">
          <div className="col-start-1 row-start-2 min-w-0 self-center">
            {quote.data ? <p className="text-[1.625rem] leading-none font-[family-name:var(--display-font)]"><span className="whitespace-nowrap">{cash(quote.data.total, quote.data.currency)}</span></p> : !range.problem && !quote.error && <p className="text-sm text-muted-foreground">{quote.loading ? "Confirming availability and price…" : "Select dates to see a quote. Prices in CAD."}</p>}
            {quote.error && <Button variant="link" className="h-8 px-0" onClick={quote.retry}>Retry Quote</Button>}
          </div>
          <div className="col-start-2 row-start-2 grid w-40 shrink-0 grid-cols-2 items-center gap-2 sm:col-start-3 sm:w-52 sm:gap-3">
            <Button variant="outline" className="h-12 rounded-sm border-border bg-transparent px-3 text-foreground sm:px-6" onClick={() => { clear(); range.reset(); }} disabled={!saved}>Clear</Button>
            {quote.data && checkout && !range.editingCheckIn ? <Button asChild className="classic-button h-12 rounded-sm px-3 sm:px-6"><a href={checkout} target="_blank" rel="noopener noreferrer">Book <ArrowUpRight aria-hidden="true" className="size-4" /><span className="sr-only"> (opens in a new tab)</span></a></Button> : <Button disabled className="h-12 rounded-sm px-3 sm:px-6">Book <ArrowUpRight aria-hidden="true" className="size-4" /></Button>}
          </div>
        </div>
        </div>
      </Collapsible>
      </Tabs>
    </DrawerContent>
  </Drawer>;
}
