"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { stayNames } from "@/lib/creekside/booking-rules";
import { BookingSelectField, guestChoices } from "./BookingControls";
import { useBookingDrawer } from "./BookingProvider";
import { BookingRangeCalendar } from "./BookingRangeCalendar";
import type { useBookingCalendar } from "./useBookingCalendar";

type StayAvailabilityDrawerProps = {
  container: HTMLElement;
  range: ReturnType<typeof useBookingCalendar>;
  capacity: number;
  quoteError?: string;
  retryQuote: () => void;
};

export function StayAvailabilityDrawer({ container, range, capacity, quoteError, retryQuote }: StayAvailabilityDrawerProps) {
  const { draft, open, setOpen, update, clear, restoreFocus } = useBookingDrawer();
  const previewNights = range.previewRange?.nights;
  const message = range.problem || quoteError;
  return <Drawer open={open} onOpenChange={setOpen} container={container} handleOnly autoFocus>
    <DrawerContent
      className="booking-drawer pointer-events-auto absolute w-full overflow-hidden border-border data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:h-[min(calc(100%_-_0.5rem),42rem)] data-[vaul-drawer-direction=bottom]:max-h-full data-[vaul-drawer-direction=bottom]:rounded-t-[1rem]"
      overlayClassName="pointer-events-auto absolute"
      onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }}
    >
      <DrawerHeader className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border-b border-border px-3 py-2.5 sm:gap-3 sm:px-6">
        <DrawerTitle className="min-w-0 font-[family-name:var(--display-font)] text-[clamp(1.15rem,5vw,2rem)] leading-tight font-normal">{stayNames[draft.stay]} Availability</DrawerTitle>
        <DrawerDescription className="sr-only">Choose your dates and guest count to see a quote.</DrawerDescription>
        <BookingSelectField label="Guests" value={String(draft.guests)} options={guestChoices.slice(0, capacity)} onChange={(value) => update({ guests: Number(value) })}
          className="w-24 [&>label]:sr-only sm:w-28 [&_[data-slot=select-trigger]]:h-11 [&_[data-slot=select-trigger]]:gap-1 [&_[data-slot=select-trigger]]:px-2 [&_[data-slot=select-trigger]]:text-sm sm:[&_[data-slot=select-trigger]]:px-3 sm:[&_[data-slot=select-trigger]]:text-base" />
        <DrawerClose asChild><Button variant="ghost" size="icon-lg" aria-label="Close availability drawer" className="rounded-sm"><X /></Button></DrawerClose>
      </DrawerHeader>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-4 sm:px-6" data-vaul-no-drag>
        <BookingRangeCalendar controller={range} className="md:max-w-[34rem]" />
        <div className="mx-auto mt-2 flex min-h-10 max-w-[34rem] items-center justify-between gap-3 text-sm text-muted-foreground">
          <p>
            {previewNights && `${previewNights} ${previewNights === 1 ? "night" : "nights"}`}
            {previewNights && !draft.to && " ▪ "}
            {draft.from && !draft.to && "Choose check-out."}
            {range.editingCheckIn && "Change check-in."}
          </p>
          {draft.from && <Button variant="link" className="px-0 underline underline-offset-4" onClick={() => { clear(); range.reset(); }}>Clear dates</Button>}
        </div>
        {message && <div className="mx-auto max-w-[34rem]">
          <p role="alert" className="text-sm text-destructive">{message}</p>
          {quoteError && <Button variant="link" className="px-0" onClick={retryQuote}>Retry quote</Button>}
        </div>}
      </div>
    </DrawerContent>
  </Drawer>;
}
