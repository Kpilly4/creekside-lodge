"use client";

import {
  Beer,
  Check,
  Flame,
  MapPin,
  Mountain,
  Utensils,
  Waves,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BookingProvider, useBookingDrawer } from "@/components/forms/booking/BookingProvider";
import { AvailabilityBar, BookingReserveButton } from "@/components/forms/booking/BookingControls";
import { CreeksideWordmark } from "@/components/layouts/ListingBrand";
import { LodgeFooter } from "@/components/layouts/LodgeFooter";
import { LodgeNavigation } from "@/components/layouts/navigation/LodgeNavigation";
import { MobileNavigation } from "@/components/layouts/navigation/MobileNavigation";
import { lodgeNavLinks, lodgingLinks } from "@/components/layouts/navigation/lodge-links";
import { ListingPhotoCarousel } from "@/components/sections/ListingPhotoCarousel";
import { StayOptionsCarousel } from "@/components/sections/StayOptionsCarousel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { stayOptions } from "@/lib/content/stays";
import { stayNames } from "@/lib/creekside/booking-rules";
import { cn } from "@/lib/utils";
import { amenityGroups, bedrooms, lodge } from "@/lib/content/lodge";
import { photos, type Photo } from "@/lib/content/photography";

// The homepage: hero, booking bar, intro, features, stay options, alternating
// image and text, bedrooms, amenities, CTA.
// Two fonts and five text styles only: display, heading, eyebrow, body, note.

const heading = "text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] tracking-[-0.01em]";
const body = "text-lg leading-relaxed text-muted-foreground";
const note = "text-base leading-relaxed text-muted-foreground";
const button =
  "classic-button inline-flex h-12 items-center justify-center bg-primary px-7 text-base font-medium text-primary-foreground transition-[color,background-color,border-color,transform] duration-150 ease-out hover:bg-accent-foreground active:scale-[0.96]";


function HomeMobileNavigation() {
  const { openDrawer } = useBookingDrawer();
  return <MobileNavigation links={lodgeNavLinks} lodgingLinks={lodgingLinks} onAvailability={(trigger) => openDrawer("arrival", undefined, trigger)} />;
}

const outdoorSlides = [
  { photo: photos.rooftop },
  { photo: photos.firePit },
  { photo: photos.aerialLawn },
  { photo: photos.aerialCreek },
];

const outdoorLinks = [
  ["/stays/full-house", "View Full House"],
  ["/stays/suite-b", "View Suite B"],
  ["/location", "Explore Location"],
] as const;

const sleepingSpaces = [
  ...bedrooms,
  {
    name: "More Sleeping Space",
    suite: undefined,
    beds: "3 more queen sofa beds",
    note: "One in each suite’s living room and one in the lower-level common room. With the one in the bunk room, the lodge has four sofa beds.",
    photo: photos.livingWindows,
  },
];

const features: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: MapPin,
    title: "One block from Main Street",
    text: "Walk to shops, restaurants and the Spring Creek Boardwalk.",
  },
  {
    icon: Waves,
    title: "Private rooftop hot tub",
    text: "A terrace of your own, open to the mountains.",
  },
  {
    icon: Beer,
    title: "Pub and games room",
    text: "On the lower level, with a bar, pool table, poker table, dartboard and games.",
  },
  {
    icon: Utensils,
    title: "A table for the whole group",
    text: "A grand dining area paired with a fully equipped gourmet kitchen.",
  },
  {
    icon: Flame,
    title: "Fire pit by the creek",
    text: "A stone patio, a BBQ area and a lawn among the evergreens.",
  },
  {
    icon: Mountain,
    title: "Views From Every Bedroom",
    text: "Five bedrooms, each with a mountain view.",
  },
];

function Photograph({
  photo,
  className,
  sizes,
}: {
  photo: Photo;
  className?: string;
  sizes: string;
}) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      className={cn("rounded-(--subtle-radius)", className)}
    />
  );
}

export function LodgeHome() {
  return <BookingProvider><LodgeHomePage /></BookingProvider>;
}

function LodgeHomePage() {
  return (
    <div id="top" className="site-shell">
      <header className="page-gutter sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-background py-3 sm:gap-6">
        <a href="#top" aria-label={`${lodge.name}, back to top`} className="inline-flex min-h-11 shrink-0 items-center">
          <CreeksideWordmark />
        </a>
        <LodgeNavigation />
        <div className="flex items-center gap-2">
          <BookingReserveButton badge className={cn(button, "max-sm:px-4")}>Book</BookingReserveButton>
          <HomeMobileNavigation />
        </div>
      </header>

      <main id="main">
        <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden rounded-(--subtle-radius)">
          <Image
            src={photos.aerialLawn.src}
            alt={photos.aerialLawn.alt}
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[var(--hero-shade)]/85 via-[var(--hero-shade)]/35 to-transparent"
          />
          <div className="page-gutter w-full pb-12 pt-40 text-[var(--hero-foreground)] md:pb-16">
            <p className="eyebrow">{lodge.place}</p>
            <h1 className="mt-4 max-w-[18ch] text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.02] tracking-[-0.02em]">
              A creekside mountain retreat for the whole group
            </h1>
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-lg">
              <li>{lodge.guests} guests</li>
              <li>{lodge.bedrooms} bedrooms</li>
              <li>{lodge.beds} beds</li>
              <li>{lodge.baths} bathrooms</li>
            </ul>
          </div>
        </section>

        <AvailabilityBar />

        <section id="lodge" className="page-gutter pb-14 pt-20 md:pb-26 md:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow text-primary">The lodge</p>
            <h2 className={`${heading} mt-5`}>
              Stay in a suite of your own, <span className="italic">or reserve the whole lodge</span>
            </h2>
            <div className={`${body} mx-auto mt-8 flex max-w-[62ch] flex-col gap-8`}>
              <p>
                Stay beside the creek, a block from Canmore’s Main Street. Choose Suite A or
                Suite B for a smaller gathering, or bring everyone together in the full
                five-bedroom lodge, with space for up to eighteen guests.
              </p>
            </div>
          </div>

          <ul className="mx-auto mt-16 grid max-w-6xl gap-x-12 gap-y-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="grid grid-cols-[2rem_1fr] gap-x-4 border-t border-border pt-6 sm:max-lg:[&:nth-child(-n+2)]:border-t-0">
                <Icon aria-hidden="true" strokeWidth={1.25} className="mt-1 size-6 text-primary" />
                <div>
                  <h3 className="text-[1.375rem] leading-tight">{title}</h3>
                  <p className={`${note} mt-2`}>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <StayOptionsCarousel options={stayOptions} />

        <section className="page-gutter pb-20 pt-6 md:pb-28 md:pt-12">
          <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 md:grid-cols-2">
            <Photograph
              photo={photos.livingFireplace}
              sizes="(min-width: 768px) 45vw, 100vw"
              className="classic-responsive-photo hidden w-full object-cover md:block"
            />
            <div className="mx-auto w-full max-w-3xl text-center md:max-w-none md:text-left">
              <p className="eyebrow text-primary">Indoor Spaces</p>
              <h2 className={`${heading} mx-auto mt-5 max-w-[28ch] md:mx-0 md:max-w-none`}>Room to gather, room to wander off</h2>
              <p className={`${body} mx-auto mt-8 max-w-[62ch] md:mx-0 md:mt-6 md:max-w-[52ch]`}>
                With two living rooms, a grand dining area and a full gourmet kitchen,
                there’s room for everyone to find their own spot. Share a meal around the
                table, settle by the fireplace or enjoy a little quiet away from the group.
              </p>
              <p className={`${body} mx-auto mt-8 max-w-[62ch] md:mx-0 md:mt-4 md:max-w-[52ch]`}>
                On the lower level, the pub and games room adds a separate space for pool, poker,
                darts and more, giving the group another place to spend time together.
              </p>
            </div>
          </div>
        </section>

        <section id="bedrooms" className="page-gutter bg-secondary py-20 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="eyebrow text-primary">Bedrooms</p>
              <h2 className={`${heading} mt-5`}>Five bedrooms, every one with a view</h2>
              <p className={`${body} mt-6`}>
                The Full House sleeps up to {lodge.guests}, with {lodge.beds} beds including sofa beds and {lodge.baths} bathrooms.
                Two of the five bedrooms are in Suite A and three are in Suite B.
              </p>
            </div>
            <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {sleepingSpaces.map((room) => (
                <li key={room.name}>
                  <Photograph
                    photo={room.photo}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="aspect-[3/2] w-full object-cover"
                  />
                  <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-[1.375rem] leading-tight">{room.name}</h3>
                    {room.suite && <Badge variant="secondary" className="rounded-(--subtle-radius) border-border bg-card px-2.5 text-card-foreground">
                      {stayNames[room.suite]}
                    </Badge>}
                  </div>
                  <p className="mt-1 text-base font-medium">{room.beds}</p>
                  <p className={`${note} mt-2`}>{room.note}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              {stayOptions.map(({ value, name }) => (
                <Button
                  key={value}
                  asChild
                  variant={value === "full-house" ? "default" : "outline"}
                  className={cn("h-11 px-5 text-base shadow-none", value === "full-house" ? "classic-button" : "border-primary bg-transparent text-primary")}
                >
                  <Link href={`/stays/${value}`}>{value === "full-house" ? `More ${name}` : `See ${name}`}</Link>
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section id="outdoors" aria-labelledby="outdoors-title" className="page-gutter grid items-center gap-y-8 py-20 md:grid-cols-2 md:gap-x-8 md:py-28 lg:gap-x-16">
          <div className="md:self-start">
            <p className="eyebrow text-primary">Outdoor living</p>
            <h2 id="outdoors-title" className={`${heading} mt-5`}>A rooftop hot tub and a fire by the water</h2>
            <p className={`${body} mt-6 md:max-w-[52ch]`}>
              Take one of the lodge’s kayaks out and explore the creek at your own pace. Back on
              shore, stretch out on the lawn or head up to the private rooftop hot tub for a soak
              with mountain views. Come evening, fire up the grill and pull up a chair by the fire
              pit on the stone patio beneath the evergreens.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {outdoorLinks.map(([href, label]) => (
                <Button key={href} asChild variant="outline" className="h-12 rounded-(--control-radius) border-border bg-transparent px-4 text-base font-normal shadow-none">
                  <Link href={href}>{label}</Link>
                </Button>
              ))}
            </div>
          </div>
          <ListingPhotoCarousel slides={outdoorSlides} label="Outdoor photographs" />
        </section>

        <section id="amenities" className="page-gutter border-t border-border py-20 md:py-28">
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow text-primary">Amenities</p>
            <h2 className={`${heading} mt-5`}>What is here when you arrive</h2>
            <div className="mt-12 grid gap-x-4 gap-y-12 min-[360px]:grid-cols-2 md:gap-x-10 lg:grid-cols-4">
              {amenityGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="border-b border-border pb-3 text-[1.375rem]">{group.title}</h3>
                  <ul className="mt-4 flex flex-col gap-2 text-base">
                    {group.items.map((item) => (
                      <li key={item} className="grid grid-cols-[1.25rem_1fr] gap-x-2 leading-normal">
                        <Check
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="mt-1 size-4 text-(--checkmark-color)"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="page-gutter bg-primary py-20 text-center [--focus-color:var(--primary-foreground)] text-primary-foreground md:py-28">
          <p className="eyebrow">{lodge.place}</p>
          <h2 className="mx-auto mt-5 max-w-[20ch] text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.05] tracking-[-0.015em]">
            Your group’s place in the mountains <span className="italic">is waiting</span>
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <BookingReserveButton className="classic-button classic-final-availability h-12 rounded-(--control-radius) bg-primary-foreground px-8 text-base font-medium text-accent-foreground">Check Availability</BookingReserveButton>
            {[
              { href: "/location", label: "Explore Location" },
              { href: "/contact", label: "Contact" },
            ].map(({ href, label }) => (
              <Button key={href} asChild variant="outline" className="h-12 border-primary-foreground/60 bg-transparent px-8 text-base text-primary-foreground shadow-none hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-primary-foreground/75">
                <Link href={href}>{label}</Link>
              </Button>
            ))}
          </div>
        </section>
      </main>

      <LodgeFooter />
    </div>
  );
}
