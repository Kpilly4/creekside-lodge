import { BedDouble, Check, ChevronDown, MapPin, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { StayOption } from "@/lib/content/stays";
import type { getStayDetails } from "@/lib/creekside/stay-details";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { getAmenityIconMatch } from "./amenity-icons";
import { StayLocationDrawer } from "./StayLocationDrawer";

type Details = Awaited<ReturnType<typeof getStayDetails>>;
type StayDetailsProps = {
  name: string;
  details: Details;
  highlights: StayOption["amenities"];
  accessNote: StayOption["accessNote"];
};

const section = "border-t border-border pt-8";
const heading = "text-3xl";
const priorityAmenities = [
  "hot tub", "mountain view", "waterfront", "fire pit", "pool table",
  "kitchen", "free parking", "free wifi", "wireless", "air conditioning", "washing machine",
];
const copyStyle = "max-w-[70ch] space-y-3 text-lg leading-relaxed text-muted-foreground";

function ListingCopy({ text }: { text: string }) {
  return <div className={copyStyle}>{text.split(/\r?\n\s*\r?\n/).map((paragraph, index) => {
    const lines = paragraph.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const heading = lines.findIndex((line) => /^(?:[•▪]\s*|[-*]\s+)/.test(line));
    const plain = (line: string) => line.replace(/^\*(.+)\*$/, "$1");
    if (heading === -1 || lines.slice(heading).some((line) => !/^(?:[•▪]\s*|[-*]\s+)/.test(line))) {
      return <p key={index} className="whitespace-pre-line">{lines.map(plain).join("\n")}</p>;
    }
    return <div key={index}>
      {heading > 0 && <p className="whitespace-pre-line">{lines.slice(0, heading).map(plain).join("\n")}</p>}
      <ul className="ml-5 list-disc">{lines.slice(heading).map((line, i) => <li key={i}>{line.replace(/^(?:[•▪]\s*|[-*]\s+)/, "")}</li>)}</ul>
    </div>;
  })}</div>;
}

function DetailDisclosure({ label, children }: { label: string; children: React.ReactNode }) {
  return <Collapsible className="group/disclosure">
    <CollapsibleTrigger asChild>
      <Button variant="outline" className="h-auto min-h-11 max-w-full rounded-(--control-radius) border-border px-4 whitespace-normal shadow-none">
        {label}<ChevronDown aria-hidden="true" className="motion-safe:transition-transform group-data-[state=open]/disclosure:rotate-180" />
      </Button>
    </CollapsibleTrigger>
    <CollapsibleContent className="mt-5">{children}</CollapsibleContent>
  </Collapsible>;
}

function StayAmenities({ amenities }: { amenities: Details["amenities"] }) {
  const groups = new Map<string, { label: string; Icon?: LucideIcon; items: string[] }>();
  for (const item of amenities) {
    const match = getAmenityIconMatch(item);
    const key = match?.key ?? "other";
    const group = groups.get(key) ?? { label: match?.label ?? "Other amenities", Icon: match?.Icon, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  const sorted = [...groups.values()].sort((a, b) => Number(!a.Icon) - Number(!b.Icon) || a.label.localeCompare(b.label));
  const rank = (item: string) => {
    const index = priorityAmenities.indexOf(item.toLowerCase());
    return index < 0 ? priorityAmenities.length : index;
  };
  const featured = [...amenities].sort((a, b) => rank(a) - rank(b)).slice(0, 8);

  return <section aria-labelledby="stay-amenities" className={section}>
    <h2 id="stay-amenities" className={heading}>Amenities</h2>
    <ul className="mt-5 grid gap-4 @min-[17rem]:grid-cols-2 sm:gap-x-6">
      {featured.map((item) => {
        const Icon = getAmenityIconMatch(item)?.Icon ?? Check;
        return <li key={item} className="flex items-center gap-3"><Icon aria-hidden="true" className="size-5 shrink-0 text-primary" strokeWidth={1.5} />{item}</li>;
      })}
    </ul>
    {featured.length < amenities.length && <div className="mt-6">
      <DetailDisclosure label={`All ${amenities.length} amenities`}>
        <div className="grid items-start gap-x-5 gap-y-6 border-t border-border pt-5 @min-[19rem]:grid-cols-2 lg:gap-x-8">
          {sorted.map(({ label, Icon, items }) => <section key={label}>
            <h3 className="flex items-center gap-2 text-lg">{Icon && <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" strokeWidth={1.5} />}{label}</h3>
            <ul className="mt-2 space-y-1 text-sm leading-relaxed text-muted-foreground">{items.sort((a, b) => a.localeCompare(b)).map((item) => <li key={item}>{item}</li>)}</ul>
          </section>)}
        </div>
      </DetailDisclosure>
    </div>}
  </section>;
}

export function StayDetails({ name, details, highlights, accessNote }: StayDetailsProps) {
  const facts = [
    ["Check-in", details.checkIn],
    ["Check-out", details.checkOut],
    ["Cancellation policy", <Link href="/terms#cancellations" className="text-primary underline underline-offset-4">View policy</Link>],
  ] as const;
  const { location } = details;
  const address = location.address || location.area;
  const mapQuery = location.coordinates ? `${location.coordinates.lat},${location.coordinates.lng}` : location.address;
  return <div className="@container space-y-9">
    <section aria-labelledby="stay-overview">
      <h2 id="stay-overview" className={`${heading} mb-4`}>About this stay</h2>
      <ListingCopy text={details.overview} />
      <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {highlights.map((item) => <li key={item} className="flex items-start gap-3"><Check aria-hidden="true" strokeWidth={1.5} className="mt-1 size-4 shrink-0 text-(--checkmark-color)" />{item}</li>)}
      </ul>
      {accessNote && <p className="mt-5 text-sm text-muted-foreground">{accessNote}</p>}
      {details.sections.length > 0 && <div className="mt-6">
        <DetailDisclosure label="More about this stay">
          <div className="space-y-6 border-t border-border pt-5">
            {details.sections.map(({ title, body }) => <section key={title}>
              <h3 className="mb-2 text-xl">{title}</h3>
              <ListingCopy text={body} />
            </section>)}
          </div>
        </DetailDisclosure>
      </div>}
    </section>
    {details.rooms.length > 0 && <section aria-labelledby="stay-rooms" className={section}>
      <h2 id="stay-rooms" className={heading}>Where you’ll sleep</h2>
      <div className="mt-5 grid gap-3 @min-[16rem]:grid-cols-2 @min-[24rem]:md:grid-cols-3">
        {details.rooms.map(({ label, beds }) => <div key={label} className="min-w-0 rounded-sm border border-border p-4">
          <BedDouble aria-hidden="true" className="mb-3 size-6 text-primary" strokeWidth={1.5} />
          <h3 className="text-lg">{label}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{beds.join(", ")}</p>
        </div>)}
      </div>
    </section>}
    {details.amenities.length > 0 && <StayAmenities amenities={details.amenities} />}
    <section aria-labelledby="stay-facts" className={section}>
      <h2 id="stay-facts" className={heading}>Stay details</h2>
      <dl className="mt-5 flex flex-col gap-3 @min-[17rem]:flex-row sm:gap-5">
        {facts.filter(([, value]) => value).map(([label, value]) => <div key={label} className="min-w-0 flex-1">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1">{value}</dd>
        </div>)}
      </dl>
    </section>
    <section aria-labelledby="stay-location" className={section}>
      <h2 id="stay-location" className={heading}>Location</h2>
      <p className="mt-4 flex items-center gap-2.5"><MapPin aria-hidden="true" className="size-5 shrink-0 text-primary" />{address}</p>
      {mapQuery && <StayLocationDrawer name={name} address={address} mapQuery={mapQuery} />}
    </section>
  </div>;
}
