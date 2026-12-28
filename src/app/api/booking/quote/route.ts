import { BookingAvailabilityError, BookingInputError, quoteStay, requireDraft } from "@/lib/creekside/booking";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  if (!origin || origin === url.origin) return true;
  // Next normalizes the loopback IP to localhost in request.url, but browsers
  // send the original host in Origin. Require the same scheme, host and port.
  if (url.hostname !== "localhost") return false;
  url.hostname = "127.0.0.1";
  return request.headers.get("host") === url.host && origin === url.origin;
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return Response.json({ message: "Invalid request." }, { status: 403 });
    const draft = requireDraft(await request.json().catch(() => null));
    const { quote } = await quoteStay(draft, request.signal);
    return Response.json(quote, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof BookingInputError || error instanceof BookingAvailabilityError ? error.message : "We couldn’t confirm a price. Please try again.";
    return Response.json({ message }, { status: error instanceof BookingInputError ? 422 : 502 });
  }
}
