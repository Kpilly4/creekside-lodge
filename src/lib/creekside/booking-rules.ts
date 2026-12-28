export const stayNames = { "full-house": "Full House", "suite-a": "Suite A", "suite-b": "Suite B" } as const;
export const MAX_BOOKING_GUESTS = 18;
export const MAX_STAY_NIGHTS = 90;
export type StayKey = keyof typeof stayNames;
export type BookingDraft = { stay: StayKey; from?: string; to?: string; guests: number };
export type BookingDay = { date: string; available: boolean; price?: number; minimumStay: number; maximumStay?: number; closedOnArrival: boolean; closedOnDeparture: boolean };
export type BookingCandidate = { id: string; capacity: number; currency: string; days: BookingDay[] };
export type BookingCalendar = { candidates: BookingCandidate[]; today: string; partial: boolean; missingListings?: boolean };
export type BookingQuote = {
  reference: string;
  total: number;
  currency: string;
  nights: number;
  components: { title: string; total: number; included: boolean; refundable?: boolean }[];
};

export function bookingCapacityMessage(stay: StayKey, capacity: number, guests: number) {
  return `${stayNames[stay]} accommodates up to ${capacity} guests. Your group has ${guests}.`;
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
export function lastBookingDate(today: string) {
  return addDays(today, 730);
}
export function canArrive(candidate: BookingCandidate, date: string) {
  const day = candidate.days.find((item) => item.date === date);
  return !!day?.available && !day.closedOnArrival;
}
// A reserved night can be a valid departure date because the guest leaves that morning.
export function stayProblem(candidate: BookingCandidate, from: string, to: string): string | undefined {
  if (!isDate(from) || !isDate(to) || to <= from) return "Choose a check-out date after check-in.";
  const count = nightCount(from, to);
  if (count > MAX_STAY_NIGHTS) return `Please choose a stay of ${MAX_STAY_NIGHTS} nights or fewer.`;
  const days = new Map(candidate.days.map((day) => [day.date, day]));
  const arrival = days.get(from);
  const departure = days.get(to);
  if (!arrival?.available || arrival.closedOnArrival) return "Check-in is unavailable on this date.";
  if (!departure || departure.closedOnDeparture) return "Check-out is unavailable on this date.";
  // Hostaway applies the minimum for the day guests arrive, even across a rate change.
  if (count < arrival.minimumStay) return `These dates require at least ${arrival.minimumStay} nights.`;
  for (let i = 0; i < count; i++) {
    const day = days.get(addDays(from, i));
    if (!day?.available) return "Those dates include an unavailable night.";
    if (day.maximumStay && count > day.maximumStay) return `These dates allow up to ${day.maximumStay} nights.`;
  }
}
export function matchingCandidate(candidates: BookingCandidate[], from: string, to: string) {
  return candidates.find((candidate) => !stayProblem(candidate, from, to));
}

export function bookingRangeProblem(candidates: BookingCandidate[] | undefined, from?: string, to?: string) {
  if (!from || !to || !candidates?.length || matchingCandidate(candidates, from, to)) return;
  // An incomplete span (including check-out) needs a fresh server check.
  const expected = nightCount(from, to) + 1;
  if (candidates.some(({ days }) => days.filter(({ date }) => date >= from && date <= to).length !== expected)) return;
  const restrictions = candidates.map((candidate) => stayProblem(candidate, from, to));
  return restrictions.find((message) => message && /at least|up to|nights or fewer/.test(message)) || "Your selection includes unavailable dates. Please choose different dates.";
}

export function parseDraft(value: unknown): BookingDraft | undefined {
  if (!value || typeof value !== "object") return;
  const draft = value as Record<string, unknown>;
  if (!isStay(draft.stay) || !Number.isInteger(draft.guests) || Number(draft.guests) < 1 || Number(draft.guests) > MAX_BOOKING_GUESTS) return;
  if (draft.from !== undefined && !isDate(draft.from)) return;
  if (draft.to !== undefined && (!isDate(draft.to) || !isDate(draft.from) || draft.to <= draft.from)) return;
  return { stay: draft.stay, guests: Number(draft.guests), from: draft.from as string | undefined, to: draft.to as string | undefined };
}

export type SelectedStay = BookingDraft & { from: string; to: string };

export function parseStayDates(value: unknown, today = propertyToday()): SelectedStay | undefined {
  const draft = parseDraft(value);
  if (!draft?.from || !draft.to || draft.from < today || draft.to > lastBookingDate(today)) return;
  if (nightCount(draft.from, draft.to) > MAX_STAY_NIGHTS) return;
  return { ...draft, from: draft.from, to: draft.to };
}

export function restoreBookingDraft(value: unknown, today = propertyToday()): BookingDraft | undefined {
  const draft = parseDraft(value);
  if (!draft?.from) return draft;
  const inWindow = draft.from >= today && draft.from <= lastBookingDate(today);
  if (inWindow && (!draft.to || parseStayDates(draft, today))) return draft;
  return { stay: draft.stay, guests: draft.guests };
}
