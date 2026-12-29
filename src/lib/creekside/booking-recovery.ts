import { MAX_BOOKING_GUESTS, isStay, parseStayDates, type BookingDraft } from "./booking-rules";

const messages = {
  changed: "Your quote has changed. Review the updated price and stay before booking.",
  unavailable: "Your stay is no longer available as selected. Please check your dates and guest count.",
  unconfirmed: "We couldn’t confirm your booking details. Please review the latest availability and price.",
  invalid: "This booking link is incomplete or has expired. Please check your stay and guest count, then choose new dates.",
};

function single(params: URLSearchParams, key: string) {
  const values = params.getAll(key);
  return values.length === 1 ? values[0] : undefined;
}

function guestCount(value?: string) {
  if (!value || !/^[1-9]\d*$/.test(value)) return;
  const count = Number(value);
  return count <= MAX_BOOKING_GUESTS ? count : undefined;
}

export function bookingParameters(params: URLSearchParams) {
  const stay = single(params, "stay");
  return {
    stay: isStay(stay) ? stay : undefined,
    guests: guestCount(single(params, "guests")),
    from: single(params, "from"),
    to: single(params, "to"),
  };
}

export function reviewLocation(params: URLSearchParams, review: keyof typeof messages) {
  const { stay, guests, from, to } = bookingParameters(params);
  const query = new URLSearchParams({ review });
  if (stay) query.set("stay", stay);
  if (guests) query.set("guests", String(guests));
  if (review !== "invalid" && from && to) {
    query.set("from", from);
    query.set("to", to);
  }
  return `/?${query}#reserve`;
}

// A checkout review must stand on its own, even when this tab has another valid booking.
export function recoverBooking(url: URL, draft: BookingDraft): { draft?: BookingDraft; open: boolean; reviewMessage?: string } {
  const params = url.searchParams;
  const requested = bookingParameters(params);
  if (!params.has("review")) {
    const linkedDraft = requested.stay ? { ...draft, stay: requested.stay } : undefined;
    return { draft: linkedDraft, open: url.hash === "#reserve" };
  }

  const review = single(params, "review");
  const selection = parseStayDates(requested);
  const canRestore = review === "changed" || review === "unavailable" || review === "unconfirmed";
  if (selection && canRestore) {
    return { draft: selection, open: true, reviewMessage: messages[review] };
  }
  return {
    draft: { stay: requested.stay ?? "full-house", guests: requested.guests ?? 1 },
    open: true,
    reviewMessage: messages.invalid,
  };
}

export function consumeBookingLink() {
  const url = new URL(location.href);
  const params = url.searchParams;
  if (!params.has("stay") && !params.has("review")) return;
  if (params.has("review")) {
    for (const key of ["review", "from", "to", "guests", "reference"]) params.delete(key);
  }
  params.delete("stay");
  history.replaceState(history.state, "", url.href);
}
