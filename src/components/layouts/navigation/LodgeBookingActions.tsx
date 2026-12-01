"use client";

import { BookingReserveButton } from "@/components/forms/booking/BookingControls";
import { useBookingDrawer } from "@/components/forms/booking/BookingProvider";
import { MobileNavigation } from "./MobileNavigation";
import { lodgeNavLinks, lodgingLinks } from "./lodge-links";

export function LodgeBookingActions() {
  const { openDrawer } = useBookingDrawer();

  return (
    <div className="flex items-center gap-2">
      <BookingReserveButton badge className="classic-button h-12 px-7 tracking-wide max-sm:px-4">Book</BookingReserveButton>
      <MobileNavigation links={lodgeNavLinks} lodgingLinks={lodgingLinks} onAvailability={(trigger) => openDrawer("arrival", undefined, trigger)} />
    </div>
  );
}
