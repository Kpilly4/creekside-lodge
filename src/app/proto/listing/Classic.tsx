"use client";

import {
  Beer,
  Check,
  CircleAlert,
  Flame,
  MapPin,
  Mountain,
  Utensils,
  Waves,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BookingDateField } from "@/components/forms/BookingDateField";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sourceSans } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { formatDate, guestOptions, useBooking } from "./booking";
import { amenityGroups, bedrooms, lodge, money, type Photo, photos, pricing } from "./data";

// Direction: the conventional villa page, on the repo's existing theme. Hero,
// booking bar, intro, features, alternating image and text, amenities, CTA.
// Two fonts and four text styles only: display, heading, eyebrow, body.

const heading = "text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] tracking-[-0.02em]";
const body = "leading-8 text-muted-foreground";
const button =
  "classic-button inline-flex h-12 items-center justify-center bg-primary px-7 text-sm font-medium tracking-wide text-primary-foreground transition-[color,background-color,border-color,transform] duration-150 ease-out hover:bg-accent-foreground active:scale-[0.96]";

const logoPaletteNavLinks = [
  ["#lodge", "The lodge"],
  ["#bedrooms", "Bedrooms"],
  ["#outdoors", "Outdoors"],
  ["#amenities", "Amenities"],
  ["/location", "Location"],
] as const;
function ClassicMobileNavigation() {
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
    beds: "3 queen sofa beds",
    note: "One in each suite’s living area, plus a third in a separate common area included with the Full House.",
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
    title: "Basement pub",
    text: "Bar, pool table, poker table, dartboard and games.",
  },
  {
    icon: Utensils,
    title: "A table for the whole group",
    text: "A large dining area beside a fully equipped kitchen.",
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

type ClassicProps = {
  palette?: "original" | "logo";
  initialAccommodation?: string;
};

export function Classic(props: ClassicProps) {
  if (props.palette === "logo") return <ClassicPage {...props} />;
  return <BookingProvider initialStay={props.initialAccommodation}><ClassicPage {...props} /></BookingProvider>;
}

function ClassicPage({ palette = "original", initialAccommodation = "full-house" }: ClassicProps) {
  const [accommodation, setAccommodation] = useState(initialAccommodation);
  const showWordmark = palette === "original";
  return (
    <div id="top" className={`proto-stage v-classic${palette === "logo" ? " v-classic-v2" : ""}`}>
      <header className={cn("page-gutter sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background py-3", showWordmark ? "gap-2 sm:gap-6" : "gap-6")}>
        <a href="#top" aria-label={`${showWordmark ? lodge.name : "Creekside Lodge"}, back to top`} className="inline-flex shrink-0 items-center">
          {showWordmark ? <CreeksideWordmark /> : (
            <Image src="/images/creekside-mark.png" alt="" width={1448} height={1086} priority className="no-outline h-auto w-20" />
          )}
        </a>
        {showWordmark ? <LodgeNavigation /> : <nav aria-label="Main navigation" className="hidden gap-4 text-sm md:flex lg:gap-9">
          {logoPaletteNavLinks.map(([href, text]) => (
            <a
              key={href}
              href={href}
              className="py-3 transition-colors duration-150 ease-out hover:text-primary"
            >
              {text}
            </a>
          ))}
        </nav>}
        {palette === "original" ? <div className="flex items-center gap-2">
          <BookingReserveButton badge className={cn(button, "max-sm:px-4")}>Book</BookingReserveButton>
          <ClassicMobileNavigation />
        </div> : <a href="#reserve" className={button}>Reserve</a>}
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
            <h1 className={`mt-4 max-w-[18ch] text-[clamp(2.75rem,6vw,5.5rem)] ${palette === "original" ? "font-normal" : "font-medium"} leading-[1.02] tracking-[-0.03em]`}>
              {palette === "original" ? "A creekside mountain retreat for the whole group" : "A creekside retreat for the whole group"}
            </h1>
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm tracking-wide">
              <li>{lodge.guests} guests</li>
              <li>{lodge.bedrooms} bedrooms</li>
              <li>{lodge.beds} beds</li>
              <li>{lodge.baths} bathrooms</li>
            </ul>
          </div>
        </section>

        {palette === "original" ? <AvailabilityBar /> : <BookingBar showIntro accommodation={accommodation} onAccommodationChange={setAccommodation} />}

        <section id="lodge" className={`page-gutter ${palette === "original" ? "pb-14 pt-20 md:pb-26 md:pt-28" : "py-20 md:py-28"}`}>
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow text-primary">The lodge</p>
            <h2 className={`${heading} mt-5`}>
              {palette === "original" ? <>Stay in a suite of your own, <span className="italic">or reserve the whole lodge</span></> : <>Two homes beside the creek, <span className="italic">yours entirely</span></>}
            </h2>
            <div className={`${body} mx-auto mt-8 flex max-w-[62ch] flex-col gap-8`}>
              <p>
                {palette === "original" ? <>
                  Stay beside the creek, a block from Canmore’s Main Street. Choose Suite A or
                  Suite B for a smaller gathering, or bring everyone together in the full
                  five-bedroom lodge, with space for up to sixteen guests.
                </> : <>
                  {lodge.name} joins two homes into one retreat for up to sixteen. The interior is
                  newly updated in a rustic mountain style, with log beams overhead, a stone
                  fireplace, and several living areas so the group can spread out.
                </>}
              </p>
              {palette !== "original" && <p>
                You have exclusive use of the whole property: the rooftop hot tub, the pub
                downstairs, and the patio and lawn that run down to the water.
              </p>}
            </div>
          </div>

          <ul className={`mx-auto mt-16 grid max-w-6xl gap-x-12 sm:grid-cols-2 lg:grid-cols-3 ${palette === "original" ? "gap-y-6 sm:gap-y-10" : "gap-y-10"}`}>
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className={`grid grid-cols-[2rem_1fr] gap-x-4 border-t border-border pt-6 ${palette === "original" ? "sm:max-lg:[&:nth-child(-n+2)]:border-t-0" : ""}`}>
                <Icon aria-hidden="true" strokeWidth={1.25} className="mt-1 size-6 text-primary" />
                <div>
                  <h3 className={`${palette === "original" ? "text-xl" : "text-2xl"} leading-tight`}>{title}</h3>
                  <p className={`${body} mt-2 text-sm leading-7`}>{palette === "original" && Icon === Utensils ? "A grand dining area paired with a fully equipped gourmet kitchen." : text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {palette === "original" ? <StayOptionsCarousel options={stayOptions} /> : <section aria-label="Photographs" className="page-gutter">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { value: "full-house", label: "Full House", photo: photos.livingWindows },
              { value: "suite-a", label: "Suite A", photo: photos.bedroom4 },
              { value: "suite-b", label: "Suite B", photo: photos.firePit },
            ].map(({ value, label, photo }) => (
              <div key={value}>
                <Photograph
                photo={photo}
                sizes="(min-width: 640px) 30vw, 100vw"
                className="aspect-[4/3] w-full object-cover sm:aspect-[4/5]"
                />
              </div>
            ))}
          </div>
        </section>}

        <section className={`page-gutter ${palette === "original" ? "pb-20 pt-6 md:pb-28 md:pt-12" : "py-20 md:py-28"}`}>
          <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 md:grid-cols-2">
            <Photograph
              photo={photos.livingFireplace}
              sizes="(min-width: 768px) 45vw, 100vw"
              className={`w-full object-cover ${palette === "original" ? "classic-responsive-photo hidden md:block" : ""}`}
            />
            <div className={palette === "original" ? "mx-auto w-full max-w-3xl text-center md:max-w-none md:text-left" : undefined}>
              <p className="eyebrow text-primary">{palette === "original" ? "Indoor Spaces" : "Living spaces"}</p>
              <h2 className={`${heading} mt-5 ${palette === "original" ? "mx-auto max-w-[28ch] md:mx-0 md:max-w-none" : ""}`}>Room to gather, room to wander off</h2>
              <p className={`${body} ${palette === "original" ? "mx-auto mt-8 max-w-[62ch] md:mx-0 md:mt-6 md:max-w-[52ch]" : "mt-6 max-w-[52ch]"}`}>
                {palette === "original" ? <>
                  With two living rooms, a grand dining area and a full gourmet kitchen,
                  there’s room for everyone to find their own spot. Share a meal around the
                  table, settle by the fireplace or enjoy a little quiet away from the group.
                </> : <>
                  Two living rooms, a large dining area and a full kitchen share the main floors.
                  Downstairs, the basement pub has a bar, a pool table, a poker table, a dartboard
                  and games for the evenings that run long.
                </>}
              </p>
              {palette === "original" && <p className={`${body} mx-auto mt-8 max-w-[62ch] md:mx-0 md:mt-4 md:max-w-[52ch]`}>
                Downstairs, the bar and games room adds a separate space for pool, poker,
                darts and more, giving the group another place to spend time together.
              </p>}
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
                    <h3 className={`${palette === "original" ? "text-xl" : "text-2xl"} leading-tight`}>{room.name}</h3>
                    {room.suite && <Badge variant="secondary" className="rounded-(--subtle-radius) border-border bg-card px-2.5 text-card-foreground">
                      {stayNames[room.suite]}
                    </Badge>}
                  </div>
                  <p className="mt-1 text-sm font-medium">{room.beds}</p>
                  <p className={`${body} mt-2 text-sm leading-7`}>{room.note}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              {stayOptions.map(({ value, name }) => (
                <Button
                  key={value}
                  asChild
                  variant={value === "full-house" ? "default" : "outline"}
                  className={cn("h-11 px-5 shadow-none", value === "full-house" ? "classic-button" : "border-primary bg-transparent text-primary")}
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
            {palette === "original" ? <div className="mt-8 flex flex-wrap gap-3">
              {outdoorLinks.map(([href, label]) => (
                <Button key={href} asChild variant="outline" className="h-12 rounded-(--control-radius) border-border bg-transparent px-4 font-normal shadow-none">
                  <Link href={href}>{label}</Link>
                </Button>
              ))}
            </div> : <Button asChild className={`${button} mt-8 rounded-(--control-radius) motion-reduce:transition-none`}>
              <a href="#reserve" onClick={() => setAccommodation("full-house")}>
                Reserve Full House
              </a>
            </Button>}
          </div>
          <ListingPhotoCarousel slides={outdoorSlides} label="Outdoor photographs" />
        </section>

        <section id="amenities" className="page-gutter border-t border-border py-20 md:py-28">
          <div className="mx-auto max-w-6xl">
            <p className="eyebrow text-primary">Amenities</p>
            <h2 className={`${heading} mt-5`}>What is here when you arrive</h2>
            <div className={`mt-12 grid gap-y-12 lg:grid-cols-4 ${palette === "original" ? "gap-x-4 min-[360px]:grid-cols-2 md:gap-x-10" : "gap-x-10 sm:grid-cols-2"}`}>
              {amenityGroups.map((group) => (
                <div key={group.title}>
                  <h3 className={`border-b border-border pb-3 ${palette === "original" ? "text-xl" : "text-2xl"}`}>{group.title}</h3>
                  <ul className={`mt-4 flex flex-col ${palette === "original" ? "gap-2" : "gap-3"} text-sm`}>
                    {group.items.map((item) => (
                      <li key={item} className="grid grid-cols-[1.25rem_1fr] gap-x-2 leading-6">
                        <Check
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className={`mt-1 size-4 ${palette === "original" ? "text-(--checkmark-color)" : "text-primary"}`}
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
          <h2 className="mx-auto mt-5 max-w-[20ch] text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.05] tracking-[-0.025em]">
            Your group’s place in the mountains <span className="italic">is waiting</span>
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {palette === "original" ? <BookingReserveButton className="classic-button classic-availability classic-final-availability h-12 rounded-(--control-radius) bg-primary-foreground px-8 text-sm font-medium tracking-wide text-accent-foreground">Check Availability</BookingReserveButton> : <a
              href="#reserve"
              className="classic-button classic-availability classic-final-availability inline-flex h-12 items-center justify-center bg-primary-foreground px-8 text-sm font-medium tracking-wide text-accent-foreground transition-[color,background-color,border-color,transform] duration-150 ease-out hover:bg-accent active:scale-[0.96]"
            >
              Check Availability
            </a>}
            {[
              { href: "/location", label: "Explore Location" },
              { href: "/contact", label: "Contact" },
            ].map(({ href, label }) => (
              <Button key={href} asChild variant="outline" className="h-12 border-primary-foreground/60 bg-transparent px-8 tracking-wide text-primary-foreground shadow-none hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-primary-foreground/75">
                <Link href={href}>{label}</Link>
              </Button>
            ))}
          </div>
        </section>
      </main>

      <LodgeFooter className="classic-home-footer" />
    </div>
  );
}

const control =
  "h-12 min-w-0 w-full rounded-(--control-radius) border border-input bg-background px-3 text-base [color-scheme:light] transition-colors duration-150 ease-out hover:border-foreground";

const accommodationOptions = stayOptions.map(({ value, name }) => ({ value, label: name }));
const guestSelectOptions = guestOptions.map((count) => ({
  value: String(count),
  label: `${count} ${count === 1 ? "guest" : "guests"}`,
}));

type BookingSelectProps = {
  name: string;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onValueChange: (value: string) => void;
  palette?: "original" | "logo";
};

function BookingSelect({ name, label, value, options, onValueChange, palette = "original" }: BookingSelectProps) {
  const id = `classic-${name}`;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Select name={name} value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} className={`${control} mt-2 shadow-none data-[size=default]:h-12 [&>svg]:opacity-100`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          align="start"
          className={`${sourceSans.variable} v-classic ${palette === "logo" ? "v-classic-v2" : ""} classic-booking-select max-h-[min(20rem,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] rounded-sm border-border bg-background font-[family-name:var(--text-font)] text-foreground shadow-sm motion-reduce:animate-none`}
        >
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value} className="min-h-11 text-base">
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function BookingBar({ showIntro, accommodation, onAccommodationChange }: {
  showIntro: boolean;
  accommodation: string;
  onAccommodationChange: (value: string) => void;
}) {
  const booking = useBooking();
  const { quote, stage } = booking;

  return (
    <section id="reserve" aria-label="Check availability" className="page-gutter bg-muted py-8">
      <div className="mx-auto max-w-6xl">
        <form
          className={`grid items-end gap-4 ${showIntro ? "md:grid-cols-[1.3fr_1fr_1fr_1fr_auto]" : "sm:grid-cols-2 md:grid-cols-4 [&>div]:min-w-0 min-[950px]:flex min-[950px]:[&>div]:flex-1"}`}
          onSubmit={(event) => {
            event.preventDefault();
            booking.check();
          }}
          noValidate
        >
          {showIntro && <div className="md:pb-1">
            <h2 id="classic-reserve-title" className="text-3xl leading-none">
              Plan your stay
            </h2>
            <p className="mt-2 text-sm text-muted-foreground tabular-nums">
              From {money(pricing.nightly)} a night, sample rate
            </p>
          </div>}
          {!showIntro && (
            <BookingSelect name="accommodation" label="Stay" value={accommodation} options={accommodationOptions} onValueChange={onAccommodationChange} />
          )}
          {!showIntro ? (
            <BookingDateField id="classic-arrive" label="Check in" value={booking.checkIn} minDate={booking.minDate} onChange={booking.setCheckIn} />
          ) : <div>
            <label htmlFor="classic-arrive" className="text-sm font-medium">
              Check in
            </label>
            <input
              id="classic-arrive"
              type="date"
              min={booking.minDate}
              value={booking.checkIn}
              onChange={(event) => booking.setCheckIn(event.target.value)}
              className={`${control} mt-2`}
            />
          </div>}
          {!showIntro ? (
            <BookingDateField id="classic-depart" label="Check out" value={booking.checkOut} minDate={booking.checkIn || booking.minDate} onChange={booking.setCheckOut} />
          ) : <div>
            <label htmlFor="classic-depart" className="text-sm font-medium">
              Check out
            </label>
            <input
              id="classic-depart"
              type="date"
              min={booking.checkIn || booking.minDate}
              value={booking.checkOut}
              onChange={(event) => booking.setCheckOut(event.target.value)}
              className={`${control} mt-2`}
            />
          </div>}
          <BookingSelect
            name="guests"
            label="Guests"
            value={String(booking.guests)}
            options={guestSelectOptions}
            onValueChange={(value) => booking.setGuests(Number(value))}
            palette={showIntro ? "logo" : "original"}
          />
          <button type="submit" className={`${button} classic-availability ${showIntro ? "" : "sm:col-span-2 md:col-span-4 min-[950px]:shrink-0"}`}>
            Check availability
          </button>
        </form>

        <div aria-live="polite">
          {booking.error && (
            <p
              role="alert"
              className="mt-6 flex items-start gap-2 border-t border-border pt-6 text-sm font-medium leading-6 text-destructive md:min-h-[4.75rem]"
            >
              <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
              {booking.error}
            </p>
          )}

          {quote && stage !== "editing" && (
            <div className="mt-6 flex flex-col gap-6 border-t border-border pt-6 md:min-h-[4.75rem] md:flex-row md:items-center md:justify-between">
              <div>
                <p className="display font-serif text-3xl leading-tight tabular-nums">
                  {money(quote.total)}{" "}
                  <span className="italic text-primary">for {quote.nights} nights</span>
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground tabular-nums">
                  {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} ·{" "}
                  {money(quote.subtotal)} stay + {money(quote.cleaning)} cleaning · about{" "}
                  {money(quote.perGuest)} each for {booking.guests}
                </p>
              </div>
              {stage === "quoted" ? (
                <button type="button" onClick={booking.reserve} className={`${button} shrink-0`}>
                  Reserve these dates
                </button>
              ) : (
                <p className="max-w-[40ch] border-l-2 border-primary pl-4 text-sm leading-6">
                  Prototype stops here. In production this step opens the Hostaway checkout with
                  these dates and {booking.guests} guests.
                </p>
              )}
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
