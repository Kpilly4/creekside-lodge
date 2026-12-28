import "server-only";
import { hostawayRequest } from "@/lib/hostaway/client";
import { getHostawayListingCalendar } from "@/lib/hostaway/calendar";
import { HostawayApiError } from "@/lib/hostaway/errors";
import { getHostawayPriceDetails } from "@/lib/hostaway/pricing";
import { bookingDays } from "./booking-calendar";
import { validateListing, validatePrice, type BookingListing } from "./booking-validation";
import { listingIds } from "./listings";
import {
  MAX_BOOKING_GUESTS, MAX_STAY_NIGHTS, addDays, bookingCapacityMessage, isDate, isStay,
  nightCount, parseStayDates, propertyToday, stayProblem,
  type BookingCandidate, type BookingQuote, type SelectedStay, type StayKey,
} from "./booking-rules";

export class BookingInputError extends Error {}
export class BookingAvailabilityError extends Error {
  constructor() {
    super("We couldn’t confirm availability for those dates. Please try again or choose another range.");
  }
}
export function requireStay(value: unknown): StayKey {
  if (!isStay(value)) throw new BookingInputError("Choose Full House, Suite A or Suite B.");
  return value;
}
export function requireDraft(value: unknown): SelectedStay {
  const draft = parseStayDates(value);
  if (!draft) throw new BookingInputError(`Choose valid dates within the next two years, up to ${MAX_STAY_NIGHTS} nights, and 1–${MAX_BOOKING_GUESTS} guests.`);
  return draft;
}

type ListingAvailability = { candidate: BookingCandidate; markup?: number | null };

function logFailure(stay: StayKey, listingId: string, operation: "availability" | "pricing", error: unknown) {
  const request = error instanceof HostawayApiError ? error.request : undefined;
  console.warn("Could not verify Hostaway booking", {
    stay, listingId, operation, path: request?.path, status: request?.status,
    errorType: error instanceof Error ? error.name : "UnknownError",
  });
}

async function loadAvailability(stay: StayKey, from: string, to: string, fresh: boolean, signal: AbortSignal) {
  if (!isDate(from) || !isDate(to) || to < from || nightCount(from, to) > 100) throw new BookingInputError("Choose a valid calendar window.");
  const ids = listingIds[stay];
  const results = await Promise.allSettled(ids.map(async (id): Promise<ListingAvailability> => {
    const [listing, calendar] = await Promise.all([
      hostawayRequest<BookingListing>(`/listings/${id}`, { signal, revalidate: fresh ? 0 : 3600 }),
      getHostawayListingCalendar(id, { signal, startDate: from, endDate: to, revalidate: fresh ? 0 : 60 }),
    ]);
    const { capacity, currency, markup } = validateListing(listing.result, id);
    const days = bookingDays(calendar, listing.result, from, to);
    if (!days.length) throw new Error("Invalid booking calendar");
    return { candidate: { id, capacity, currency, days }, markup };
  }));

  const listings: ListingAvailability[] = [];
  for (const [index, result] of results.entries()) {
    if (result.status === "fulfilled") {
      listings.push(result.value);
    } else {
      if (result.reason?.name !== "AbortError") logFailure(stay, ids[index], "availability", result.reason);
    }
  }
  if (!listings.length) throw new BookingAvailabilityError();
  const expectedDays = nightCount(from, to) + 1; // Include departure restrictions.
  const incomplete = listings.filter(({ candidate }) => candidate.days.length < expectedDays);
  for (const { candidate: { id, days } } of incomplete) {
    console.warn("Incomplete Hostaway calendar", { stay, listingId: id, expectedDays, receivedDays: days.length });
  }
  const missingListings = listings.length < ids.length;
  return { listings, missingListings, partial: missingListings || incomplete.length > 0 };
}

export async function loadCalendar(stay: StayKey, from: string, to: string, client: AbortSignal) {
  const signal = AbortSignal.any([client, AbortSignal.timeout(12_000)]);
  const { listings, partial, missingListings } = await loadAvailability(stay, from, to, false, signal);
  return { candidates: listings.map(({ candidate }) => candidate), partial, missingListings };
}

async function priceListing({ candidate, markup }: ListingAvailability, draft: SelectedStay, signal: AbortSignal): Promise<BookingQuote> {
  const result = await getHostawayPriceDetails(candidate.id, draft, markup, signal);
  const { components, total, feeReference } = validatePrice(result);
  // A reference only detects changes. It never selects a listing or sets a price.
  const fields = [candidate.id, draft.from, draft.to, draft.guests, candidate.currency, total];
  if (feeReference) fields.push(feeReference);
  return {
    reference: fields.join("_"),
    total,
    currency: candidate.currency,
    nights: nightCount(draft.from, draft.to),
    components,
  };
}

// Each candidate must cover the entire stay and party on its own.
function eligibleListings(listings: ListingAvailability[], partial: boolean, draft: SelectedStay) {
  const matches = listings.filter(({ candidate }) => !stayProblem(candidate, draft.from, draft.to));
  const eligible = matches.filter(({ candidate }) => candidate.capacity >= draft.guests);
  if (eligible.length) return eligible;
  if (partial) throw new BookingAvailabilityError();
  if (matches.length) {
    const capacity = Math.max(...matches.map(({ candidate }) => candidate.capacity));
    throw new BookingInputError(bookingCapacityMessage(draft.stay, capacity, draft.guests));
  }
  const reason = listings.length === 1
    ? stayProblem(listings[0].candidate, draft.from, draft.to)
    : "These dates are not available as one Full House stay. Please try another range.";
  throw new BookingInputError(reason);
}

export async function quoteStay(draft: SelectedStay, client: AbortSignal) {
  // Leave time for pricing a healthy option when another calendar times out.
  const budget = 18_000;
  const deadline = performance.now() + budget;
  const signal = AbortSignal.any([client, AbortSignal.timeout(budget)]);
  const calendars = AbortSignal.any([signal, AbortSignal.timeout(12_000)]);
  const { listings, partial } = await loadAvailability(draft.stay, draft.from, draft.to, true, calendars);
  const eligible = eligibleListings(listings, partial, draft);
  for (const [index, listing] of eligible.entries()) {
    // Share the remaining time so a stalled price cannot starve the next listing.
    const remaining = eligible.length - index;
    const attempt = remaining === 1 ? signal : AbortSignal.any([
      signal, AbortSignal.timeout(Math.max(1, Math.floor((deadline - performance.now()) / remaining))),
    ]);
    try {
      const quote = await priceListing(listing, draft, attempt);
      return { quote, candidate: listing.candidate };
    } catch (error) {
      if (client.aborted) throw error;
      logFailure(draft.stay, listing.candidate.id, "pricing", error);
      if (signal.aborted) break;
    }
  }
  throw new Error("Could not verify a price");
}
export function bookingDestination(id: string, draft: SelectedStay) {
  if (!listingIds[draft.stay].includes(id)) throw new Error("Invalid listing");
  const url = new URL(`https://canmoreholidayrental.holidayfuture.com/checkout/${id}`);
  url.searchParams.set("start", draft.from);
  url.searchParams.set("end", draft.to);
  url.searchParams.set("numberOfGuests", String(draft.guests));
  return url;
}
export { addDays, propertyToday };
