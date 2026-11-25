import {
  Accessibility,
  AirVent,
  Baby,
  Bath,
  Bed,
  Blinds,
  Car,
  ChefHat,
  Dumbbell,
  Home,
  Shirt,
  SprayCan,
  Tv,
  WashingMachine,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";

/**
 * Amenity Icons
 *
 * Maps clear Hostaway amenity labels to display groups. Unmapped amenities stay
 * text-only under "Other Amenities" so we avoid misleading icon pairings.
 */

export type AmenityIconMatch = {
  Icon: LucideIcon;
  key: string;
  label: string;
};

const AMENITY_GROUPS = {
  accessibility: group("Accessibility", Accessibility),
  bath: group("Bath", Bath),
  bedroom: group("Bedroom", Bed),
  buildingSetting: group("Building & Setting", Home),
  cleaning: group("Cleaning", SprayCan),
  climate: group("Climate", AirVent),
  clothing: group("Clothing", Shirt),
  connectivity: group("Connectivity", Wifi),
  entertainment: group("Entertainment", Tv),
  family: group("Family", Baby),
  fitness: group("Fitness", Dumbbell),
  kitchen: group("Kitchen", ChefHat),
  laundry: group("Laundry", WashingMachine),
  outdoor: group("Outdoor", Blinds),
  parking: group("Parking", Car),
} as const;

const AMENITY_GROUP_MAP: Record<string, keyof typeof AMENITY_GROUPS> = {
  "air conditioning": "climate",
  "babysitter recommendations": "family",
  "baking sheet": "kitchen",
  balcony: "outdoor",
  "barbeque utensils": "kitchen",
  bicycle: "outdoor",
  blender: "kitchen",
  "board games": "entertainment",
  "body soap": "bath",
  "books for kids": "family",
  "cable tv": "entertainment",
  "carbon monoxide detector": "buildingSetting",
  "childrens dinnerware": "family",
  "cleaning products": "cleaning",
  "clothing storage": "clothing",
  coffee: "kitchen",
  "coffee/tea maker": "kitchen",
  conditioner: "bath",
  "cooking basics": "kitchen",
  "deck patio uncovered": "outdoor",
  "dining area": "kitchen",
  "dining room": "kitchen",
  "dining table": "kitchen",
  dishwasher: "kitchen",
  "dishes & utensils for children": "family",
  dryer: "laundry",
  "electric kettle": "kitchen",
  elevator: "buildingSetting",
  essentials: "bedroom",
  "extra pillows and blankets": "bedroom",
  "fire extinguisher": "buildingSetting",
  fireplace: "climate",
  "fire pit": "outdoor",
  "fitness center": "fitness",
  freezer: "kitchen",
  "free parking": "parking",
  "free wifi": "connectivity",
  garage: "parking",
  games: "entertainment",
  "game room": "entertainment",
  gym: "fitness",
  "hair dryer": "bath",
  hangers: "clothing",
  heating: "climate",
  "high chair": "family",
  "home step free access": "accessibility",
  "hot tub": "bath",
  "hot water": "bath",
  "ice maker": "kitchen",
  internet: "connectivity",
  iron: "clothing",
  "iron board": "clothing",
  jacuzzi: "bath",
  kitchen: "kitchen",
  "kitchen island": "kitchen",
  "kitchen utensils": "kitchen",
  kayak: "outdoor",
  laundromat: "laundry",
  linens: "bedroom",
  microwave: "kitchen",
  mountain: "buildingSetting",
  "mountain view": "buildingSetting",
  oven: "kitchen",
  "outdoor furniture": "outdoor",
  "outdoor grill": "outdoor",
  "pack n play travel crib": "family",
  "portable fans": "climate",
  "pool table": "entertainment",
  refrigerator: "kitchen",
  "rice maker": "kitchen",
  shampoo: "bath",
  "smart tv": "entertainment",
  "smoke detector": "buildingSetting",
  spices: "kitchen",
  stove: "kitchen",
  "street parking": "parking",
  "suitable for children": "family",
  "suitable for infants": "family",
  toaster: "kitchen",
  towels: "bath",
  tv: "entertainment",
  veranda: "outdoor",
  "washing machine": "laundry",
  "wheelchair access possible": "accessibility",
  wireless: "connectivity",
  waterfront: "buildingSetting",
  "water view": "buildingSetting",
  "wine glasses": "kitchen",
};

export function getAmenityIconMatch(
  amenity: string,
): AmenityIconMatch | undefined {
  const key = AMENITY_GROUP_MAP[normalizeAmenityName(amenity)];
  if (!key) return undefined;

  return {
    key,
    ...AMENITY_GROUPS[key],
  };
}

function group(label: string, Icon: LucideIcon) {
  return { Icon, label };
}

function normalizeAmenityName(value: string) {
  return value.trim().toLowerCase();
}
