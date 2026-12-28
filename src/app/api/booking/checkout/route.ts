import { BookingAvailabilityError, BookingInputError, bookingDestination, quoteStay, requireDraft } from "@/lib/creekside/booking";
import { bookingParameters, reviewLocation } from "@/lib/creekside/booking-recovery";

function reviewBooking(params: URLSearchParams, review: "changed" | "unconfirmed" | "unavailable" | "invalid") {
  return new Response(null, {
    status: 303,
    headers: { Location: reviewLocation(params, review), "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  const browser = request.headers.get("accept")?.includes("text/html");
  const params = new URL(request.url).searchParams;
  let draft: ReturnType<typeof requireDraft> | undefined;
  try {
    if (params.getAll("reference").length > 1) throw new BookingInputError("Please review your booking details.");
    draft = requireDraft(bookingParameters(params));
    const { candidate, quote } = await quoteStay(draft, request.signal);
    // Older open tabs have no reference. They still undergo the full fresh check.
    if (params.has("reference") && params.get("reference") !== quote.reference) {
      if (browser) return reviewBooking(params, "changed");
      return new Response("Your quote changed. Please review it before continuing.", {
        status: 409, headers: { "Cache-Control": "no-store" },
      });
    }
    return new Response(null, {
      status: 303, headers: { Location: bookingDestination(candidate.id, draft).href, "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (browser) {
      if (!draft) return reviewBooking(params, "invalid");
      return reviewBooking(params, error instanceof BookingInputError ? "unavailable" : "unconfirmed");
    }
    const message = error instanceof BookingInputError || error instanceof BookingAvailabilityError ? error.message : "We couldn’t confirm availability. Please return to Creekside and try again.";
    return new Response(message, { status: error instanceof BookingInputError ? 422 : 502, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
}
