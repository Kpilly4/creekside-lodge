import { BookingInputError, loadCalendar, propertyToday, requireStay } from "@/lib/creekside/booking";
import { addDays, isDate, lastBookingDate, nightCount } from "@/lib/creekside/booking-rules";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const stay = requireStay(params.get("stay"));
    const from = params.get("from");
    const to = params.get("to");
    const today = propertyToday();
    const invalidWindow = "Choose a valid calendar window within the next two years.";
    if (!isDate(from) || !isDate(to)) throw new BookingInputError(invalidWindow);
    const span = nightCount(from, to);
    const withinHorizon = from >= addDays(today, -31) && to <= lastBookingDate(today);
    if (!withinHorizon || span < 1 || span > 100) throw new BookingInputError(invalidWindow);
    const calendar = await loadCalendar(stay, from, to, request.signal);
    return Response.json({ ...calendar, today: propertyToday() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ message: error instanceof BookingInputError ? error.message : "We couldn’t load availability. Please try again." }, { status: error instanceof BookingInputError ? 400 : 502 });
  }
}
