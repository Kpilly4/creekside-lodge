import { isValid, parse } from "date-fns";

export const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const localDate = (date: string) => new Date(`${date}T12:00:00`);
export const bookingMoney = (amount: number, currency = "CAD") => new Intl.NumberFormat("en-CA", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
export const bookingNightsLabel = (nights: number) => `${nights} ${nights === 1 ? "night" : "nights"}`;
export const bookingShortDate = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric" });
export function bookingDateRangeLabel(from?: string, to?: string) {
  if (!from) return "Select dates";
  return `${bookingShortDate.format(localDate(from))} to ${to ? bookingShortDate.format(localDate(to)) : "check-out"}`;
}
export function dateLabel(value?: string) {
  return value ? localDate(value).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" }) : "Choose dates";
}
// Use explicit years and unambiguous numeric dates. Never let Date.parse
// silently roll an impossible date, such as February 30, into another month.
export function parseTypedBookingDate(value: string): string | undefined {
  const text = value.trim();
  for (const pattern of ["yyyy-MM-dd", "MMM d, yyyy", "MMM d yyyy", "MMMM d, yyyy", "MMMM d yyyy"]) {
    const parsed = parse(text, pattern, new Date(2000, 0, 1, 12));
    if (isValid(parsed) && parsed.getFullYear() >= 1000) return dateKey(parsed);
  }
}
