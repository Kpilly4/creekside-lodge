import "server-only";
import { hostawayRequest } from "./client";
import { bookingPriceRequest } from "./pricing-request";

type HostawayPriceDetails = {
  totalPrice: number;
  components?: { title?: string; name?: string; total: number; isIncludedInTotalPrice?: boolean | number }[];
};

// This endpoint calculates a price. It does not create a reservation.
export async function getHostawayPriceDetails(id: string, dates: { from: string; to: string; guests: number }) {
  // The public price calculator defaults to unmarked rates. Match the hosted
  // booking website by passing this listing's current channel markup explicitly.
  const listing = await hostawayRequest<{ bookingEngineMarkup?: number | null }>(`/listings/${id}`);
  const { result } = await hostawayRequest<HostawayPriceDetails>(`/listings/${id}/calendar/priceDetails`, {
    method: "POST",
    body: bookingPriceRequest(dates, listing.result.bookingEngineMarkup),
  });
  return result;
}
