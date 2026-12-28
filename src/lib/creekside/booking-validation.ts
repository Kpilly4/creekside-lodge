import { createHash } from "node:crypto";
import type { HostawayPriceDetails } from "@/lib/hostaway/pricing";
import { bookingEngineMarkup } from "@/lib/hostaway/pricing-request";

export type BookingListing = {
  id: number | string;
  personCapacity: number;
  minNights?: number | null;
  maxNights?: number | null;
  currencyCode: string;
  isBookingEngineActive?: number | boolean;
  bookingEngineMarkup?: number | null;
};

export function parseFlag(value: unknown) {
  if (value === true || value === 1 || value === "1") return true;
  if (value === false || value === 0 || value === "0") return false;
}

export function parseNightLimit(value: unknown) {
  const count = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof count === "number" && Number.isSafeInteger(count) && count >= 0) return count;
}

export function validateListing(listing: BookingListing, id: string) {
  const { personCapacity, currencyCode, isBookingEngineActive, minNights, maxNights } = listing;
  const matches = listing.id === id || listing.id === Number(id);
  const active = isBookingEngineActive == null || parseFlag(isBookingEngineActive) === true;
  const validCapacity = Number.isSafeInteger(personCapacity) && personCapacity > 0;
  const validCurrency = typeof currencyCode === "string" && /^[A-Z]{3}$/.test(currencyCode);
  const validLimits = !!parseNightLimit(minNights ?? 1) && parseNightLimit(maxNights ?? 0) !== undefined;

  if (!matches || !active || !validCapacity || !validCurrency || !validLimits) {
    throw new Error("Invalid booking listing");
  }
  return { capacity: personCapacity, currency: currencyCode, markup: bookingEngineMarkup(listing.bookingEngineMarkup) };
}

function label(value: unknown) {
  if (value == null) return "";
  if (typeof value !== "string") throw new Error("Invalid price component label");
  return value.trim().replace(/\s+/g, " ");
}

export function validatePrice(result: HostawayPriceDetails) {
  if (!Number.isFinite(result.totalPrice) || result.totalPrice < 0
    || (result.components !== undefined && !Array.isArray(result.components))) {
    throw new Error("Invalid price response");
  }
  const separate: string[] = [];
  const components = (result.components ?? []).map((item) => {
    const name = label(item.name);
    const title = label(item.title) || name;
    const type = label(item.type);
    const included = parseFlag(item.isIncludedInTotalPrice);
    const refundable = parseFlag(item.isRefundable);
    if (!title || !Number.isFinite(item.total) || included === undefined
      || (item.isRefundable != null && refundable === undefined)) {
      throw new Error("Invalid price component");
    }
    if (!included && item.total !== 0) {
      separate.push(JSON.stringify([type, name, title, refundable, item.total]));
    }
    return { title, total: item.total, included, refundable };
  }).filter((item) => item.total !== 0);

  // Sorting keeps the reference stable when Hostaway reorders separate charges.
  const feeReference = separate.length
    ? createHash("sha256").update(JSON.stringify(separate.sort())).digest("hex")
    : undefined;
  return { total: result.totalPrice, components, feeReference };
}
