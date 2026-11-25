import { BookingInputError, quoteStay, requireDraft } from "@/lib/creekside/booking";

export async function POST(request: Request) {
  try {
    if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ message: "Invalid request." }, { status: 403 });
    const draft = requireDraft(await request.json());
    const { quote } = await quoteStay(draft);
    return Response.json(quote, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ message: error instanceof BookingInputError ? error.message : "We couldn’t confirm a price. Please try again." }, { status: error instanceof BookingInputError ? 422 : 502 });
  }
}
