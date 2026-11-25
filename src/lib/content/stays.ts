import type { StayKey } from "@/lib/creekside/booking-rules";
import { photos, type Photo } from "./photography";

export type StayOption = {
  value: StayKey;
  name: string;
  photo: Photo;
  description: string;
  stats: { rooms: number; baths: number; guests: number };
  amenities: readonly string[];
  gallery: readonly Photo[];
  accessNote?: string;
};

export const stayOptions: readonly [StayOption, ...StayOption[]] = [
  {
    name: "Full House",
    value: "full-house",
    stats: { rooms: 5, baths: 8, guests: 16 },
    photo: photos.aerialCreek,
    description: "Bring your whole group together, with five bedrooms for up to sixteen guests and the entire lodge to yourselves. Your stay includes kayaks and access to every amenity: the backyard fire pit, private rooftop patio and hot tub, grand dining area, gourmet kitchen and basement pub.",
    amenities: ["Exclusive use of the whole lodge", "Kayaks available", "Private rooftop patio and hot tub", "Backyard fire pit beside the creek", "Grand dining area and gourmet kitchen", "Basement pub with pool, poker and games", "Mountain views from every bedroom"],
    gallery: [photos.livingFireplace, photos.livingWindows, photos.rooftop, photos.firePit],
  },
  {
    name: "Suite A",
    value: "suite-a",
    // Provisional suite split, inferred from whole-lodge totals pending confirmation.
    stats: { rooms: 2, baths: 3, guests: 6 },
    photo: photos.bedroom4,
    description: "Suite A is an easy choice for a smaller gathering, with two beds and Canmore’s Main Street a block away. Head out for morning coffee, browse the local shops or meet for dinner, then return to a space of your own.",
    amenities: ["Two beds", "Mountain views", "A creekside setting", "One block from Canmore’s Main Street"],
    accessNote: "The rooftop hot tub and backyard fire pit are only available to Full House and Suite B bookings.",
    gallery: [],
  },
  {
    name: "Suite B",
    value: "suite-b",
    // Provisional suite split, inferred from whole-lodge totals pending confirmation.
    stats: { rooms: 3, baths: 5, guests: 10 },
    photo: photos.rooftop,
    description: "Suite B pairs a three-bed stay with access to the rooftop patio and hot tub. Take a leisurely paddle along the creek, then return for a soak under the open sky and a warm fire in the backyard as the evening settles in.",
    amenities: ["Three beds", "Mountain views", "Kayaks available", "Rooftop hot tub access", "Backyard fire pit access", "One block from Canmore’s Main Street"],
    gallery: [photos.firePit],
  },
];
