export const stayNames = { "full-house": "Full House", "suite-a": "Suite A", "suite-b": "Suite B" } as const;
export const MAX_BOOKING_GUESTS = 18;
export type StayKey = keyof typeof stayNames;
export type BookingDraft = { stay: StayKey; from?: string; to?: string; guests: number };
export type BookingDay = { date: string; available: boolean; price?: number; minimumStay: number; maximumStay?: number; closedOnArrival: boolean; closedOnDeparture: boolean };
export type BookingCandidate = { id: string; capacity: number; currency: string; days: BookingDay[] };
export type BookingCalendar = { candidates: BookingCandidate[]; today: string };
export type BookingQuote = { total: number; currency: string; nights: number; components: { title: string; total: number; included: boolean }[] };

export function bookingCapacityMessage(stay: StayKey, capacity: number, guests: number) {
  const name = stayNames[stay].replace(/^Suite /, "Suite-");
  return `${name} accommodates up to ${capacity} guests. Your group has ${guests}.`;
}

export function isStay(value: unknown): value is StayKey {
  return typeof value === "string" && Object.hasOwn(stayNames, value);
}
export function isDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}
export function addDays(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}
export function nightCount(from: string, to: string) {
  return (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;
}
export function propertyToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
export function canArrive(candidate: BookingCandidate, date: string) {
  const day = candidate.days.find((item) => item.date === date);
  return !!day?.available && !day.closedOnArrival;
}
// Checkout is exclusive. A reserved night may still be a valid departure day.
// Each complete stay must fit a single listing, including Full House's seasonal variants.
export function stayProblem(candidate: BookingCandidate, from: string, to: string): string | undefined {
  if (!isDate(from) || !isDate(to) || to <= from) return "Choose a check-out date after check-in.";
  const count = nightCount(from, to);
  if (count > 90) return "Please choose a stay of 90 nights or fewer.";
  const days = new Map(candidate.days.map((day) => [day.date, day]));
  const arrival = days.get(from);
  const departure = days.get(to);
  if (!arrival?.available || arrival.closedOnArrival) return "Check-in is unavailable on this date.";
  if (!departure || departure.closedOnDeparture) return "Check-out is unavailable on this date.";
  for (let i = 0; i < count; i++) {
    const day = days.get(addDays(from, i));
    if (!day?.available) return "Those dates include an unavailable night.";
    if (count < day.minimumStay) return `These dates require at least ${day.minimumStay} nights.`;
    if (day.maximumStay && count > day.maximumStay) return `These dates allow up to ${day.maximumStay} nights.`;
  }
}
export function matchingCandidate(candidates: BookingCandidate[], from: string, to: string) {
  return candidates.find((candidate) => !stayProblem(candidate, from, to));
}

export type BookingDateStep = "arrival" | "departure" | "edit-arrival";
type BookingDateSelection = { from?: string; to?: string; step: BookingDateStep };
type BookingDateChange = BookingDateSelection & { action: "clear" | "reopen" | "finish" | "start" | "keep" | "edit-arrival" | "cancel-edit" };

export function selectBookingDate(selection: BookingDateSelection, date: string): BookingDateChange {
  if (selection.step === "edit-arrival" && selection.to) {
    if (date === selection.from) return { ...selection, step: "arrival", action: "cancel-edit" };
    if (date >= selection.to) return { ...selection, action: "keep" };
    return { from: date, to: selection.to, step: "arrival", action: "finish" };
  }
  if (date === selection.from && selection.to) return { ...selection, step: "edit-arrival", action: "edit-arrival" };
  if (date === selection.from) return { from: undefined, to: undefined, step: "arrival", action: "clear" };
  if (date === selection.to && selection.from) return { from: selection.from, to: undefined, step: "departure", action: "reopen" };
  if (selection.from && date > selection.from) return { from: selection.from, to: date, step: "arrival", action: "finish" };
  return { from: date, to: undefined, step: "departure", action: "start" };
}

export function isBookingDateDisabled(date: string, selection: BookingDateSelection, calendar: { today: string; last: string; candidates?: BookingCandidate[] }) {
  // A selected endpoint must remain removable even if it is checkout-only,
  // availability has changed, or the current calendar request is still loading.
  if (date === selection.from || date === selection.to) return false;
  if (date < calendar.today || date > calendar.last || !calendar.candidates) return true;
  return !calendar.candidates.some((candidate) => candidate.days.some((day) => day.date === date));
}

export function bookingRangeProblem(candidates: BookingCandidate[] | undefined, from?: string, to?: string) {
  if (!from || !to || !candidates?.length || matchingCandidate(candidates, from, to)) return;
  // Browsing another month can move selected dates outside the loaded window.
  // The uncached server quote remains authoritative for that case.
  if (!candidates.some((candidate) => candidate.days[0]?.date <= from && candidate.days.at(-1)!.date >= to)) return;
  const restrictions = candidates.map((candidate) => stayProblem(candidate, from, to));
  return restrictions.find((message) => message && /at least|up to|90 nights/.test(message)) || "Your selection includes unavailable dates. Please choose different dates.";
}

export function parseDraft(value: unknown): BookingDraft | undefined {
  if (!value || typeof value !== "object") return;
  const draft = value as Record<string, unknown>;
  if (!isStay(draft.stay) || !Number.isInteger(draft.guests) || Number(draft.guests) < 1 || Number(draft.guests) > MAX_BOOKING_GUESTS) return;
  if (draft.from !== undefined && !isDate(draft.from)) return;
  if (draft.to !== undefined && (!isDate(draft.to) || !isDate(draft.from) || draft.to <= draft.from)) return;
  return { stay: draft.stay, guests: Number(draft.guests), from: draft.from as string | undefined, to: draft.to as string | undefined };
}

export function restoreBookingDraft(value: unknown, today = propertyToday()): BookingDraft | undefined {
  const draft = parseDraft(value);
  if (draft?.from && draft.from < today) return { stay: draft.stay, guests: draft.guests };
  return draft;
}
