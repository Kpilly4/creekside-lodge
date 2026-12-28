import "server-only";

import type { StayOption } from "@/lib/content/stays";
import { hostawayRequest } from "@/lib/hostaway/client";
import { addHostawayResources } from "@/lib/hostaway/query";
import { MAX_BOOKING_GUESTS } from "./booking-rules";
import { listingIds } from "./listings";

export type StayPhoto = { src: string; alt: string };

type Listing = {
  id: number | string;
  description?: string | null;
  airbnbSpace?: string | null;
  airbnbAccess?: string | null;
  airbnbNeighborhoodOverview?: string | null;
  airbnbTransit?: string | null;
  airbnbNotes?: string | null;
  houseRules?: string | null;
  personCapacity?: number;
  bedroomsNumber?: number;
  bedsNumber?: number;
  bathroomsNumber?: number;
  squareMeters?: number;
  checkInTimeStart?: number | null;
  checkInTimeEnd?: number | null;
  checkOutTime?: number | null;
  city?: string | null;
  state?: string | null;
  publicAddress?: string | null;
  lat?: number | string | null;
  lng?: number | string | null;
  listingImages?: { url?: string; sortOrder?: number; caption?: string; airbnbCaption?: string; bookingEngineCaption?: string }[];
  listingAmenities?: { name?: string; amenityName?: string; isPresent?: boolean | number | string }[];
  listingBedTypes?: { bedroomNumber?: number; bedTypeId?: number; quantity?: number }[];
};

const bedNames: Record<number, string> = {
  1: "Single bed", 2: "Double bed", 3: "Queen bunk bed", 4: "Twin bunk bed",
  5: "Twin XL bunk bed", 6: "Crib", 7: "Full daybed", 8: "King daybed",
  9: "Queen daybed", 10: "Twin daybed", 11: "Twin XL daybed", 12: "Full bed",
  13: "Full futon", 14: "King futon", 15: "Queen futon", 16: "Twin futon",
  17: "Twin XL futon", 18: "King bed", 19: "Full Murphy bed", 20: "King Murphy bed",
  21: "Queen Murphy bed", 22: "Twin Murphy bed", 23: "Twin XL Murphy bed",
  24: "Queen bed", 25: "Full rollaway bed", 26: "King rollaway bed",
  27: "Queen rollaway bed", 28: "Twin rollaway bed", 29: "Twin XL rollaway bed",
  30: "Full sofa bed", 31: "King sofa bed", 32: "Queen sofa bed", 33: "Twin sofa bed",
  34: "Twin XL sofa bed", 35: "Full trundle bed", 36: "King trundle bed",
  37: "Queen trundle bed", 38: "Twin trundle bed", 39: "Twin XL trundle bed",
  40: "Twin bed", 41: "Twin XL bed", 42: "Full water bed", 43: "King water bed",
  44: "Queen water bed", 45: "Twin water bed", 46: "Twin XL water bed",
  47: "Full bunk bed", 48: "King bunk bed", 49: "Air mattress", 50: "Floor mattress",
  51: "Toddler bed", 52: "Hammock", 53: "Small double bed", 54: "California king bed",
};

function normalizeRooms(beds: Listing["listingBedTypes"] = []) {
  const rooms = new Map<number, string[]>();
  for (const { bedroomNumber = 0, bedTypeId, quantity = 1 } of beds) {
    if (quantity < 1) continue;
    const name = bedNames[bedTypeId ?? 0] ?? "Bed";
    const roomBeds = rooms.get(bedroomNumber) ?? [];
    roomBeds.push(quantity > 1 ? `${quantity} × ${name.toLowerCase()}` : name);
    rooms.set(bedroomNumber, roomBeds);
  }
  return [...rooms].sort(([a], [b]) => (a || Infinity) - (b || Infinity))
    .map(([number, beds]) => ({ label: number ? `Bedroom ${number}` : "Common area", beds }));
}

function hour(value?: number | null) {
  if (value == null || !Number.isInteger(value) || value < 0 || value > 23) return;
  return `${value % 12 || 12}:00 ${value < 12 ? "AM" : "PM"}`;
}

function normalizePhotos(listing: Listing | undefined, option: StayOption): StayPhoto[] {
  const photos = new Map<string, StayPhoto>();
  for (const image of [...(listing?.listingImages ?? [])].sort((a, b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity))) {
    const src = image.url?.trim();
    if (!src?.startsWith("https://hostaway-platform.s3.us-west-2.amazonaws.com/listing/") || photos.has(src)) continue;
    const caption = [image.airbnbCaption, image.caption, image.bookingEngineCaption]
      .map((value) => value?.trim())
      .find((value) => value && /^[a-z]/i.test(value) && !/\.(jpe?g|png|webp|heic)$|\s-\s|\d{4,}/i.test(value));
    photos.set(src, { src, alt: caption ?? `${option.name} at Creekside Lodge, photo ${photos.size + 1}` });
  }
  return photos.size ? [...photos.values()] : [option.photo, ...option.gallery];
}

function normalizeLocation(listing?: Listing) {
  const area = [listing?.city?.trim() || "Canmore", listing?.state?.trim() || "Alberta"].join(", ");
  const address = listing?.publicAddress?.trim();
  const lat = Number(listing?.lat ?? NaN);
  const lng = Number(listing?.lng ?? NaN);
  const coordinates = Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180 && (lat !== 0 || lng !== 0)
    ? { lat, lng }
    : undefined;
  return { area, address, coordinates };
}

export async function getStayDetails(option: StayOption) {
  let listing: Listing | undefined;
  // Preserve the preferred editorial record, then try other listings for
  // this accommodation before falling back to the local copy and photos.
  for (const id of [...listingIds[option.value]].reverse()) {
    try {
      const { result } = await hostawayRequest<Listing>(`/listings/${id}`, {
        query: addHostawayResources({}),
        revalidate: 3600,
      });
      if (result?.id !== id && result?.id !== Number(id)) continue;
      listing = result;
      break;
    } catch { /* The next record can still supply the property details. */ }
  }

  const guests = Math.min(MAX_BOOKING_GUESTS, listing?.personCapacity || option.stats.guests);
  function publicCopy(value?: string | null) {
    const copy = value?.trim();
    return option.value === "full-house" ? copy?.replace(/\b18(?=\s+guests\b)/gi, String(guests)) : copy;
  }
  const description = publicCopy(listing?.description) || option.description;
  const [overview, detail] = description.split(/^\s*\*?(?:house )?highlights\*?\s*$/im, 2);
  const space = publicCopy(listing?.airbnbSpace);
  const sections = ([
    ["The space", space && space !== description ? space : detail],
    ["Guest access", publicCopy(listing?.airbnbAccess)],
    ["The neighbourhood", publicCopy(listing?.airbnbNeighborhoodOverview)],
    ["Getting around", publicCopy(listing?.airbnbTransit)],
    ["Good to know", publicCopy(listing?.airbnbNotes)],
    ["House rules", publicCopy(listing?.houseRules)],
  ] as const).flatMap(([title, body]) => {
    const copy = body?.trim();
    return copy && copy !== overview.trim() ? [{ title, body: copy }] : [];
  });
  const amenities = new Map<string, string>();
  for (const amenity of listing?.listingAmenities ?? []) {
    if (amenity.isPresent === false || amenity.isPresent === 0 || amenity.isPresent === "0") continue;
    const name = amenity.amenityName?.trim() || amenity.name?.trim();
    if (name) amenities.set(name.toLowerCase(), name);
  }
  const checkInStart = hour(listing?.checkInTimeStart);
  const checkInEnd = hour(listing?.checkInTimeEnd);
  const squareFeet = listing?.squareMeters && listing.squareMeters > 0 ? Math.round(listing.squareMeters * 10.7639) : undefined;
  return {
    overview: overview.trim(),
    sections,
    photos: normalizePhotos(listing, option),
    amenities: [...amenities.values()],
    rooms: normalizeRooms(listing?.listingBedTypes),
    guests,
    bedrooms: listing?.bedroomsNumber ?? option.stats.rooms,
    beds: listing?.bedsNumber,
    baths: listing?.bathroomsNumber ?? option.stats.baths,
    squareFeet,
    checkIn: checkInStart && checkInEnd && checkInEnd !== checkInStart ? `${checkInStart} to ${checkInEnd}` : checkInStart,
    checkOut: hour(listing?.checkOutTime),
    location: normalizeLocation(listing),
  };
}
