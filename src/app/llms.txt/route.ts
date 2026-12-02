import { faqReady } from "@/app/(information)/faq/content";
import { lodgeContact } from "@/lib/content/contact";
import { amenityGroups, bedrooms, lodge } from "@/lib/content/lodge";
import { stayOptions } from "@/lib/content/stays";
import { stayNames } from "@/lib/creekside/booking-rules";
import { siteUrl } from "@/lib/site";

// A plain-text summary of the site for AI assistants, following llmstxt.org.
export const dynamic = "force-static";

export function GET() {
  const { address, email, guestServices } = lodgeContact;
  const text = `# ${lodge.name}

> A privately booked creekside lodge one block from Main Street in ${lodge.place}. Guests book Suite A, Suite B, or the Full House, which joins both suites: ${lodge.bedrooms} bedrooms, ${lodge.baths} bathrooms and room for up to ${lodge.guests} guests.

## Key facts

- Address: ${address.street}, ${address.city}, ${address.region}, Canada
- Setting: beside Policeman’s Creek in downtown Canmore, about 20 minutes’ drive from Banff, 60 from Lake Louise and 75 from Calgary International Airport
- Booking: direct on this website, with live availability and prices in Canadian dollars
- Email: ${email}
- Phone: ${guestServices.label}

## Stay options

${stayOptions.map((option) => `- [${option.name}](${siteUrl}/stays/${option.value}): up to ${option.stats.guests} guests, ${option.stats.rooms} bedrooms, ${option.stats.baths} bathrooms. ${option.description}${option.accessNote ? ` ${option.accessNote}` : ""}`).join("\n")}

## Bedrooms

${bedrooms.map((room) => `- ${room.name} (${stayNames[room.suite]}): ${room.beds}. ${room.note}`).join("\n")}

## Amenities

${amenityGroups.map(({ title, items }) => `- ${title}: ${items.join(", ")}`).join("\n")}

## Pages

- [Home](${siteUrl}/): overview of the lodge, bedrooms, outdoor spaces and amenities
- [Location](${siteUrl}/location): what is within walking distance, a downtown map, and seasonal activities
- [Gallery](${siteUrl}/gallery): photographs of the lodge and grounds
- [Contact](${siteUrl}/contact): enquiry form, email and phone
${faqReady ? `- [Frequently asked questions](${siteUrl}/faq)\n` : ""}- [Terms and cancellation policy](${siteUrl}/terms)
- [Privacy policy](${siteUrl}/privacy)
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
