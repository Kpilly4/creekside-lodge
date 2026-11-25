import { BookingInputError, bookingDestination, quoteStay, requireDraft } from "@/lib/creekside/booking";

export async function GET(request: Request) {
  try {
    const values = Object.fromEntries(new URL(request.url).searchParams);
    const draft = requireDraft({ ...values, guests: Number(values.guests) });
    const { candidate } = await quoteStay(draft);
    return Response.redirect(bookingDestination(candidate.id, draft), 303);
  } catch (error) {
    return new Response(error instanceof BookingInputError ? error.message : "We couldn’t confirm availability. Please return to Creekside and try again.", { status: error instanceof BookingInputError ? 422 : 502, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
}
