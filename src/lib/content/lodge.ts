// Homepage content for the lodge as a whole. Facts come from the Airbnb listing.

import { photos, type Photo } from "@/lib/content/photography";
import type { StayKey } from "@/lib/creekside/booking-rules";

export const lodge = {
  name: "Canmore Creekside Lodge",
  listingTitle: "Canmore Creekside Lodge | The Full Retreat",
  place: "Canmore, Alberta",
  guests: 18,
  bedrooms: 5,
  beds: 11,
  baths: 8,
  licences: ["RES-11446", "RES-11448"],
};

export type Room = {
  name: string;
  beds: string;
  /** Guests in real beds, guests on sofa beds. */
  inBeds: number;
  onSofaBeds: number;
  note: string;
  photo: Photo | null;
};

export const bedrooms = [
  {
    name: "Bedroom 1",
    suite: "suite-a",
    beds: "1 king",
    inBeds: 2,
    onSofaBeds: 0,
    note: "The round room, under a ceiling painted with sky.",
    photo: photos.bedroom1,
  },
  {
    name: "Bedroom 2",
    suite: "suite-a",
    beds: "1 queen",
    inBeds: 2,
    onSofaBeds: 0,
    note: "Two armchairs and a straight view of the peaks.",
    photo: photos.bedroom2,
  },
  {
    name: "Bedroom 3",
    suite: "suite-b",
    beds: "1 king",
    inBeds: 2,
    onSofaBeds: 0,
    note: "On the main floor, with an ensuite. Platform bed, two armchairs, windows into the spruce.",
    photo: photos.bedroom3,
  },
  {
    name: "Bedroom 4",
    suite: "suite-b",
    beds: "1 king",
    inBeds: 2,
    onSofaBeds: 0,
    note: "Timber bed frame and a wall of three windows.",
    photo: photos.bedroom4,
  },
  {
    name: "Bedroom 5",
    suite: "suite-b",
    beds: "Twin XL over queen bunk, 1 queen sofa bed",
    inBeds: 3,
    onSofaBeds: 2,
    note: "The bunk room has its own table and TV.",
    photo: photos.bedroom5,
  },
] satisfies (Room & { suite: Exclude<StayKey, "full-house"> })[];

export const amenityGroups = [
  {
    title: "Gathering",
    items: [
      "Large dining area",
      "Fully equipped kitchen",
      "Two living rooms",
      "Stone fireplace",
      "Dedicated workspace",
    ],
  },
  {
    title: "Pub and games room",
    items: ["Bar", "Pool table", "Poker table", "Dartboard", "Games"],
  },
  {
    title: "Outdoors",
    items: [
      "Private rooftop hot tub",
      "Fire pit",
      "BBQ area",
      "Creekside patio and lawn",
      "Mountain views",
    ],
  },
  {
    title: "Practical",
    items: [
      "Wifi",
      "Free parking on the premises",
      "8 bathrooms",
      "Exclusive use of both homes",
      "One block from Main Street",
    ],
  },
];
