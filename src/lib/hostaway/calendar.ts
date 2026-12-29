import "server-only";

import { hostawayRequest } from "./client";
import { createHostawayQuery } from "./query";

/**
 * Hostaway: Calendar / Availability
 *
 * Wraps `GET /listings/{id}/calendar` — the endpoint that returns per-day
 * availability, price, and reservation status. We use it to answer
 * "is this listing available for these dates?" during search.
 *
 * Response shape (Hostaway v1):
 *   {
 *     status: "success",
 *     result: [
 *       {
 *         date: "2026-12-12",
 *         isAvailable: 0 | 1,
 *         status: "available" | "unavailable" | "reserved" | "blocked",
 *         reservationId?: number | null,
 *         price?: number,
 *         minimumStay?: number,
 *         maximumStay?: number,
 *         countAvailableDays?: number,
 *         ...
 *       },
 *       ...
 *     ]
 *   }
 *
 * Hostaway uses `isAvailable` as the source of truth. `status` is a
 * human-friendly label; some fields are optional depending on channel setup.
 */

export type HostawayCalendarDay = {
  date: string;
  isAvailable?: 0 | 1 | boolean | null;
  status?: string | null;
  reservationId?: number | null;
  price?: number | null;
  minimumStay?: number | null;
  maximumStay?: number | null;
  closedOnArrival?: boolean | 0 | 1 | null;
  closedOnDeparture?: boolean | 0 | 1 | null;
};

type ListingCalendarOptions = {
  signal?: AbortSignal;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  /** Seconds to cache for. Kept short — availability changes constantly. */
  revalidate?: number;
};

const DEFAULT_CALENDAR_REVALIDATE_SECONDS = 60;

export async function getHostawayListingCalendar(
  hostawayId: string | number,
  options: ListingCalendarOptions,
): Promise<HostawayCalendarDay[]> {
  const query = createHostawayQuery({
    startDate: options.startDate,
    endDate: options.endDate,
  });

  const { result } = await hostawayRequest<HostawayCalendarDay[]>(
    `/listings/${hostawayId}/calendar`,
    {
      query,
      signal: options.signal,
      revalidate: options.revalidate ?? DEFAULT_CALENDAR_REVALIDATE_SECONDS,
    },
  );

  return Array.isArray(result) ? result : [];
}

/**
 * True when every night in `[checkIn, checkOut)` is bookable.
 *
 * Booking convention: `checkOut` is exclusive — a Fri→Sun stay occupies
 * Friday and Saturday nights, so we only need those two days available.
 */
export function calendarCoversStay(
  days: HostawayCalendarDay[],
  checkIn: string,
  checkOut: string,
): boolean {
  if (days.length === 0) return false;

  const byDate = new Map(days.map((day) => [day.date, day]));
  const nights = enumerateStayNights(checkIn, checkOut);
  if (nights.length === 0) return false;

  return nights.every((date) => {
    const day = byDate.get(date);
    if (!day) return false; // No calendar record = we can't confirm availability.
    return isDayAvailable(day);
  });
}

function isDayAvailable(day: HostawayCalendarDay): boolean {
  // Hostaway sometimes sends `isAvailable: 0` / `1`, sometimes booleans.
  if (day.isAvailable === 1 || day.isAvailable === true) return true;
  if (day.isAvailable === 0 || day.isAvailable === false) return false;
  // If `isAvailable` is missing, fall back to status text.
  const status = (day.status ?? "").toLowerCase();
  return status === "available";
}

function enumerateStayNights(checkIn: string, checkOut: string): string[] {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return [];
  }

  const dates: string[] = [];
  for (let time = start; time < end; time += 86_400_000) {
    dates.push(new Date(time).toISOString().slice(0, 10));
  }
  return dates;
}
