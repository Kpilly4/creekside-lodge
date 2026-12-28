import type { HostawayCalendarDay } from "@/lib/hostaway/calendar";
import { bookingNightlyPrice } from "@/lib/hostaway/pricing-request";
import { isDate, type BookingDay } from "./booking-rules";
import { parseFlag, parseNightLimit, type BookingListing } from "./booking-validation";

function availability(day: HostawayCalendarDay) {
  if (day.isAvailable != null) return parseFlag(day.isAvailable);
  switch (day.status) {
    case "available": return true;
    case "blocked":
    case "reserved":
    case "unavailable": return false;
  }
}

function bookingDay(row: HostawayCalendarDay, listing: BookingListing): BookingDay | undefined {
  const available = availability(row);
  const closedOnArrival = parseFlag(row.closedOnArrival ?? false);
  const closedOnDeparture = parseFlag(row.closedOnDeparture ?? false);
  if (available === undefined || closedOnArrival === undefined || closedOnDeparture === undefined) return;

  // Daily rules override the listing defaults, including an explicit zero maximum.
  const minimumStay = parseNightLimit(row.minimumStay ?? listing.minNights ?? 1);
  const maximumStay = parseNightLimit(row.maximumStay ?? listing.maxNights ?? 0);
  if (!minimumStay || maximumStay === undefined) return;

  const price = typeof row.price === "number" && Number.isFinite(row.price)
    ? bookingNightlyPrice(row.price, listing.bookingEngineMarkup) : undefined;
  return {
    date: row.date, available, closedOnArrival, closedOnDeparture,
    minimumStay, maximumStay: maximumStay || undefined, price,
  };
}

export function bookingDays(rows: HostawayCalendarDay[], listing: BookingListing, from: string, to: string) {
  const dates = new Map<string, BookingDay | undefined>();
  for (const row of rows) {
    const date = row?.date;
    if (!isDate(date) || date < from || date > to) continue;
    // Duplicate rows invalidate that date alone, even when one copy looks valid.
    dates.set(date, dates.has(date) ? undefined : bookingDay(row, listing));
  }
  return [...dates.values()].filter((day): day is BookingDay => !!day)
    .sort((a, b) => a.date.localeCompare(b.date));
}
