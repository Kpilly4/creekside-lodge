import "server-only";
import { hostawayRequest } from "@/lib/hostaway/client";
import { getHostawayListingCalendar } from "@/lib/hostaway/calendar";
import { getHostawayPriceDetails } from "@/lib/hostaway/pricing";
import { bookingNightlyPrice } from "@/lib/hostaway/pricing-request";
import { MAX_BOOKING_GUESTS, addDays, bookingCapacityMessage, isDate, isStay, matchingCandidate, nightCount, parseDraft, propertyToday, stayProblem, type BookingCandidate, type BookingDay, type BookingDraft, type BookingQuote, type StayKey } from "./booking-rules";

// Only these active Creekside listings can be requested through public routes.
const listingIds: Record<StayKey, readonly string[]> = { "full-house": ["632958", "634226"], "suite-a": ["630972"], "suite-b": ["629965"] };
type Listing = { personCapacity: number; minNights: number; currencyCode: string; bookingEngineMarkup?: number | null };
const flag = (value: unknown) => value === true || value === 1 || value === "1";

export class BookingInputError extends Error {}
export function requireStay(value: unknown): StayKey {
  if (!isStay(value)) throw new BookingInputError("Choose Full House, Suite A or Suite B.");
  return value;
}
export function requireDraft(value: unknown): BookingDraft & { from: string; to: string } {
  const draft = parseDraft(value);
  if (!draft?.from || !draft.to || draft.from < propertyToday() || draft.to > addDays(propertyToday(), 730) || nightCount(draft.from, draft.to) > 90) throw new BookingInputError(`Choose valid dates within the next two years, up to 90 nights, and 1–${MAX_BOOKING_GUESTS} guests.`);
  return draft as BookingDraft & { from: string; to: string };
}
export async function loadCalendar(stay: StayKey, from: string, to: string, fresh = false) {
  if (!isDate(from) || !isDate(to) || to < from || nightCount(from, to) > 100) throw new BookingInputError("Choose a valid calendar window.");
  return Promise.all(listingIds[stay].map(async (id): Promise<BookingCandidate> => {
    const [listing, calendar] = await Promise.all([
      hostawayRequest<Listing>(`/listings/${id}`, { revalidate: 3600 }),
      getHostawayListingCalendar(id, { startDate: from, endDate: to, revalidate: fresh ? 0 : 60 }),
    ]);
    if (!Array.isArray(calendar) || !Number.isFinite(listing.result.personCapacity)) throw new Error("Invalid booking response");
    return { id, capacity: listing.result.personCapacity, currency: listing.result.currencyCode || "CAD", days: calendar.map((day): BookingDay => ({
      date: day.date.slice(0, 10), available: day.isAvailable == null ? day.status === "available" : flag(day.isAvailable),
      price: typeof day.price === "number" && Number.isFinite(day.price) ? bookingNightlyPrice(day.price, listing.result.bookingEngineMarkup) : undefined,
      minimumStay: Math.max(1, Number(day.minimumStay) || Number(listing.result.minNights) || 1),
      maximumStay: Number(day.maximumStay) > 0 ? Number(day.maximumStay) : undefined,
      closedOnArrival: flag(day.closedOnArrival), closedOnDeparture: flag(day.closedOnDeparture),
    })) };
  }));
}
export async function quoteStay(draft: BookingDraft & { from: string; to: string }) {
  const candidates = await loadCalendar(draft.stay, draft.from, draft.to, true);
  const candidate = matchingCandidate(candidates, draft.from, draft.to);
  if (!candidate) throw new BookingInputError(candidates.length === 1 ? stayProblem(candidates[0], draft.from, draft.to) : "These dates are not available as one Full House stay. Please try another range.");
  if (draft.guests > candidate.capacity) throw new BookingInputError(bookingCapacityMessage(draft.stay, candidate.capacity, draft.guests));
  const result = await getHostawayPriceDetails(candidate.id, draft);
  if (!Number.isFinite(result.totalPrice)) throw new Error("Invalid price response");
  const quote: BookingQuote = { total: result.totalPrice, currency: candidate.currency, nights: nightCount(draft.from, draft.to), components: (result.components ?? []).filter((item) => Number.isFinite(item.total) && item.total !== 0).map((item) => ({ title: item.title || item.name || "Fee", total: item.total, included: flag(item.isIncludedInTotalPrice) })) };
  return { quote, candidate };
}
export function bookingDestination(id: string, draft: BookingDraft & { from: string; to: string }) {
  if (!listingIds[draft.stay].includes(id)) throw new Error("Invalid listing");
  const url = new URL(`https://canmoreholidayrental.holidayfuture.com/listings/${id}`);
  url.searchParams.set("start", draft.from);
  url.searchParams.set("end", draft.to);
  url.searchParams.set("numberOfGuests", String(draft.guests));
  return url;
}
export { addDays, propertyToday };
