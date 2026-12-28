import type { BookingCandidate } from "./booking-rules";

export type BookingDateStep = "arrival" | "departure" | "edit-arrival" | "edit-departure";
type BookingDateSelection = { from?: string; to?: string; step: BookingDateStep };
type BookingDateChange = BookingDateSelection & { action: "clear" | "reopen" | "finish" | "start" | "keep" | "edit-arrival" | "cancel-edit" };

function crossesFixedDate({ step, from, to }: BookingDateSelection, date: string) {
  const tooEarly = step === "edit-departure" && from !== undefined && date <= from;
  const tooLate = step === "edit-arrival" && to !== undefined && date >= to;
  return tooEarly || tooLate;
}

// An explicit edit keeps the opposite endpoint fixed until the guest chooses a date.
function editEndpoint(selection: BookingDateSelection, date: string): BookingDateChange {
  const { from, to, step } = selection;
  const editingArrival = step === "edit-arrival";
  if (crossesFixedDate(selection, date)) return { ...selection, action: "keep" };
  if (date === (editingArrival ? from : to)) return { from, to, step: "arrival", action: "cancel-edit" };

  const dates = editingArrival ? { from: date, to } : { from, to: date };
  return { ...dates, step: "arrival", action: "finish" };
}

export function selectBookingDate(selection: BookingDateSelection, date: string): BookingDateChange {
  const { from, to, step } = selection;
  const editing = (step === "edit-arrival" && !!to) || (step === "edit-departure" && !!from);
  if (editing) return editEndpoint(selection, date);

  // Without a departure, the check-in icon starts a new range even on the same day.
  if (!from || step === "edit-arrival" || date < from) {
    return { from: date, to: undefined, step: "departure", action: "start" };
  }
  switch (date) {
    case from:
      return to
        ? { from, to, step: "edit-arrival", action: "edit-arrival" }
        : { from: undefined, to: undefined, step: "arrival", action: "clear" };
    case to:
      return { from, to: undefined, step: "departure", action: "reopen" };
    default:
      return { from, to: date, step: "arrival", action: "finish" };
  }
}

type CalendarWindow = { today: string; last: string; candidates?: BookingCandidate[] };

export function isBookingDateDisabled(date: string, selection: BookingDateSelection, calendar: CalendarWindow) {
  if (crossesFixedDate(selection, date)) return true;
  // Guests can remove a selected date while the calendar reloads.
  if (date === selection.from || date === selection.to) return false;
  const inWindow = date >= calendar.today && date <= calendar.last;
  return !inWindow || !calendar.candidates?.some(({ days }) => days.some((day) => day.date === date));
}
