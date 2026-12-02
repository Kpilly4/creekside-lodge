import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { InformationContent } from "@/components/layouts/InformationContent";
import { LocationMap } from "./LocationMap";
import { PlaceCategory } from "./PlaceCategory";
import { PlaceList } from "./PlaceList";
import { directoryGroups, getDirections, lodgeGoogleMapsHref, type Coordinates } from "./content";
import "./location.css";

export const metadata: Metadata = {
  title: "Location | Creekside Lodge",
  description: "Stay beside Policeman’s Creek in a private setting right in downtown Canmore, a short stroll from Main Street cafés, restaurants and shops.",
};

const regionalDrives: readonly { name: string; destination: Coordinates | string; minutes: number }[] = [
  { name: "Banff", destination: [-115.57112, 51.1783], minutes: 20 },
  { name: "Lake Louise", destination: [-116.212378, 51.416905], minutes: 60 },
  { name: "Calgary Airport", destination: "Calgary International Airport, 2000 Airport Road NE, Calgary, AB", minutes: 75 },
];

export default function LocationPage() {
  return (
    <div className="location-page">
      <Image
        src="/gallery/rocky-mountain-setting.webp"
        alt="The red lodge beside Policeman’s Creek, among spruce trees with the Rocky Mountains behind it"
        width={1920}
        height={1440}
        sizes="100vw"
        fetchPriority="high"
        loading="eager"
        className="h-[clamp(12rem,27vw,24rem)] w-full rounded-(--subtle-radius) object-cover object-[50%_54%] md:object-[50%_49%]"
      />
      <InformationContent className="space-y-12 md:space-y-16 md:py-10">
        <header>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-[clamp(2rem,10vw,2.75rem)] leading-[1.05] sm:text-[clamp(2.75rem,6vw,4.5rem)]">Location</h1>
              <a href={lodgeGoogleMapsHref} target="_blank" rel="noopener" className="relative mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium before:absolute before:inset-x-0 before:-inset-y-2.5 text-(--mallard-green) underline underline-offset-4 hover:text-foreground sm:text-base">
                701 Mallard Alley, Canmore, AB
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              </a>
            </div>
            <ul aria-label="Approximate drive times from the lodge" className="flex gap-1.5 sm:justify-end sm:gap-2 lg:gap-3">
              {regionalDrives.map(({ name, destination, minutes }) => (
                <li key={name} className="flex items-center gap-1.5 before:h-7 before:w-px before:shrink-0 before:bg-border first:before:hidden sm:gap-2 lg:gap-3">
                  <a href={getDirections(destination, "driving")} target="_blank" rel="noopener" className="block rounded-(--control-radius) py-2 text-sm text-primary underline-offset-4 hover:underline">
                    <span className="block font-medium">To {name}</span>
                    <span className="block text-muted-foreground">{minutes} min</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 max-w-[70ch] text-lg leading-relaxed text-muted-foreground">
            We sit beside Policeman’s Creek on a quiet stretch of downtown Canmore, just a few minutes on foot from Main Street.
            Park at the lodge when you arrive and leave the car there. Walk out for coffee, stop in at the local shops or spend
            an afternoon at the spa. Stay downtown as long as you like over dinner. The walk home is short, and the sound of the
            creek is waiting when you get back.
          </p>
          <h2 className="mt-7 text-2xl md:text-3xl">Winter</h2>
          <p className="mt-2 max-w-[70ch] text-lg leading-relaxed text-muted-foreground">
            You could ski Lake Louise one day and Banff’s Sunshine Village the next, with Nakiska and Mt. Norquay still to come.
            Pick up rentals or get a last-minute ski or snowboard tune in town before you head out. The Canmore Nordic
            Centre is a short drive for a day on cross-country skis. Back in town, crews regularly resurface the outdoor
            ice, and there’s almost always a game of shinny going at the boarded rinks at Larch and Cougar Creek.
          </p>
          <h2 className="mt-7 text-2xl md:text-3xl">Summer</h2>
          <p className="mt-2 max-w-[70ch] text-lg leading-relaxed text-muted-foreground">
            The surrounding Rockies draw hikers, rock climbers and mountaineers from around the world, and the Ha Ling
            trailhead is a short drive from the lodge. For a day close to home, walk down to Riverside Park or follow
            the Bow River paths by bike to Three Sisters. If you’re here with little ones, good luck getting to every
            neighbourhood playground before you leave.
            If you are here to mountain bike, nearly all of Canmore’s MTB trails can be ridden from our front door.
          </p>
        </header>
        <LocationMap />
        <section id="nearby" aria-labelledby="nearby-title" className="scroll-mt-6">
          <h2 id="nearby-title" className="text-3xl md:text-4xl">Select Downtown Picks</h2>
          <div className="mt-8 space-y-8">
            {directoryGroups.map(({ title, places: group }, index) => (
              <PlaceCategory key={title} title={title} defaultOpenOnDesktop={index === 0}>
                <PlaceList items={group} className="md:grid-cols-2" />
              </PlaceCategory>
            ))}
          </div>
        </section>
      </InformationContent>
    </div>
  );
}
