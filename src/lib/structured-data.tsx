import { lodgeContact } from "@/lib/content/contact";
import { amenityGroups, lodge } from "@/lib/content/lodge";
import { photos } from "@/lib/content/photography";
import { stayOptions, type StayOption } from "@/lib/content/stays";
import { siteUrl } from "@/lib/site";

// schema.org descriptions of the lodge and its stays, so search engines and AI
// assistants can read the facts without inferring them from the page copy.

const lodgeId = `${siteUrl}/#lodge`;
const absolute = (path: string) => (path.startsWith("http") ? path : `${siteUrl}${path}`);
const amenity = (name: string) => ({ "@type": "LocationFeatureSpecification", name, value: true });

type StayFacts = {
  guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  squareFeet?: number;
  amenities?: readonly string[];
  photos?: readonly { src: string }[];
};

export function staySchema(option: StayOption, facts: StayFacts = {}) {
  const amenities = facts.amenities?.length ? facts.amenities : option.amenities;
  return {
    "@type": "Accommodation",
    "@id": `${siteUrl}/stays/${option.value}#stay`,
    name: `${option.name} at ${lodge.name}`,
    description: option.description,
    url: `${siteUrl}/stays/${option.value}`,
    image: (facts.photos?.length ? facts.photos.slice(0, 6).map(({ src }) => src) : [option.photo.src]).map(absolute),
    occupancy: { "@type": "QuantitativeValue", maxValue: facts.guests ?? option.stats.guests, unitText: "guests" },
    numberOfBedrooms: facts.bedrooms ?? option.stats.rooms,
    numberOfBathroomsTotal: facts.baths ?? option.stats.baths,
    ...(facts.beds ? { bed: { "@type": "BedDetails", numberOfBeds: facts.beds } } : {}),
    ...(facts.squareFeet ? { floorSize: { "@type": "QuantitativeValue", value: facts.squareFeet, unitCode: "FTK" } } : {}),
    amenityFeature: amenities.map(amenity),
    containedInPlace: { "@id": lodgeId },
  };
}

export function lodgeSchema() {
  const { address, coordinates, email, guestServices } = lodgeContact;
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": lodgeId,
    name: lodge.name,
    description: `A creekside lodge one block from Main Street in ${lodge.place}. Book Suite A, Suite B, or the full five-bedroom lodge for up to ${lodge.guests} guests.`,
    url: siteUrl,
    image: [photos.aerialCreek, photos.aerialLawn, photos.rooftop, photos.livingFireplace].map(({ src }) => absolute(src)),
    email,
    telephone: guestServices.href.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      addressLocality: address.city,
      addressRegion: address.region,
      addressCountry: address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: coordinates[1], longitude: coordinates[0] },
    numberOfRooms: lodge.bedrooms,
    amenityFeature: amenityGroups.flatMap(({ items }) => items).map(amenity),
    containsPlace: stayOptions.map((option) => staySchema(option)),
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
