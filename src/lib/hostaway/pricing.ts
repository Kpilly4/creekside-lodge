import "server-only";
import { hostawayRequest } from "./client";
import { bookingPriceRequest } from "./pricing-request";

export type HostawayPriceDetails = {
  totalPrice: number;
  components?: {
    title?: string;
    name?: string;
    type?: string;
    total: number;
    isIncludedInTotalPrice?: boolean | number;
    isRefundable?: boolean | number;
  }[];
};

// This endpoint calculates a price. It does not create a reservation.
export async function getHostawayPriceDetails(
  id: string, dates: { from: string; to: string; guests: number }, markup: number | null | undefined, signal: AbortSignal,
) {
  // Use the same fresh listing snapshot that verified capacity for this stay.
  const { result } = await hostawayRequest<HostawayPriceDetails>(`/listings/${id}/calendar/priceDetails`, {
    method: "POST",
    signal,
    body: bookingPriceRequest(dates, markup),
  });
  return result;
}
