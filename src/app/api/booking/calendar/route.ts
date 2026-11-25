import { BookingInputError, loadCalendar, propertyToday, requireStay } from "@/lib/creekside/booking";
import { addDays, isDate, nightCount } from "@/lib/creekside/booking-rules";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const stay = requireStay(params.get("stay"));
    const from = params.get("from");
    const to = params.get("to");
    if (!isDate(from) || !isDate(to) || nightCount(from, to) < 1 || nightCount(from, to) > 100 || from < addDays(propertyToday(), -31) || to > addDays(propertyToday(), 730)) throw new BookingInputError("Choose a valid calendar window within the next two years.");
    return Response.json({ candidates: await loadCalendar(stay, from, to), today: propertyToday() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ message: error instanceof BookingInputError ? error.message : "We couldn’t load availability. Please try again." }, { status: error instanceof BookingInputError ? 400 : 502 });
  }
}
