export type HostawayQuoteDates = { from: string; to: string; guests: number };

export function bookingEngineMarkup(value?: number | null) {
  if (value == null) return 1;
  if (!Number.isFinite(value) || value < 1) throw new Error("Invalid booking-engine markup");
  return value;
}

export function bookingPriceRequest(dates: HostawayQuoteDates, value?: number | null) {
  const markup = bookingEngineMarkup(value);
  return { startingDate: dates.from, endingDate: dates.to, numberOfGuests: dates.guests, version: 2, ...(markup > 1 ? { markup } : {}) };
}

export function bookingNightlyPrice(price: number, markup?: number | null) {
  return Math.round((price * bookingEngineMarkup(markup) + Number.EPSILON) * 100) / 100;
}
