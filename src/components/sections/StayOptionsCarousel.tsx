"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { BookingReserveButton } from "@/components/forms/booking/BookingControls";
import { ListingPhotoCarousel } from "@/components/sections/ListingPhotoCarousel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CarouselApi } from "@/components/ui/carousel";
import type { StayOption } from "@/lib/content/stays";

const actionClass = "h-12 rounded-(--control-radius) px-4 text-base shadow-none motion-reduce:transition-none";

export function StayOptionsCarousel({ options }: { options: readonly [StayOption, ...StayOption[]] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  const selected = options[index] ?? options[0];

  return (
    <section id="lodging-options" aria-labelledby="stay-options-title" className="@container page-gutter pb-8 md:pb-12">
      <p className="eyebrow text-primary">Lodge Options</p>
      <h2 id="stay-options-title" className="mb-1 text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] tracking-[-0.01em]">Choose The Right Option</h2>
      <Tabs
        value={selected.value}
        onValueChange={(value) => {
          const next = options.findIndex((option) => option.value === value);
          if (next < 0) return;
          setIndex(next);
          api?.scrollTo(next);
        }}
        onKeyDown={(event) => {
          if (event.key.startsWith("Arrow")) event.stopPropagation();
        }}
        className="min-w-0"
      >
        <TabsList variant="line" aria-label="Choose a stay" className="-ml-1.5 w-full justify-start gap-0 rounded-none p-0 group-data-[orientation=horizontal]/tabs:h-auto @max-[17rem]:ml-0">
          {options.map(({ value, name }, optionIndex) => (
            <Fragment key={value}>
              {optionIndex > 0 && <span aria-hidden="true" className="px-2 text-base font-normal text-border sm:px-4 @max-[17rem]:px-0.5">|</span>}
              <TabsTrigger value={value} className="stay-option-tab display min-h-11 flex-none rounded-(--control-radius) border-0 px-1.5 py-2 text-[clamp(1.125rem,1.8vw,1.5rem)] font-normal leading-tight text-muted-foreground shadow-none after:hidden data-[state=active]:text-[var(--stay-highlight)] motion-reduce:transition-none @max-[17rem]:h-auto @max-[17rem]:flex-initial @max-[17rem]:px-0.5 @max-[17rem]:whitespace-normal">{name}</TabsTrigger>
            </Fragment>
          ))}
        </TabsList>
        <div className="grid items-start gap-y-8 md:grid-cols-2 md:gap-x-8 lg:gap-x-16">
          <div className="grid min-w-0">
            {options.map((option) => (
              <TabsContent key={option.value} value={option.value} forceMount inert={option.value !== selected.value} aria-hidden={option.value !== selected.value} className="flex flex-col [grid-area:1/1] data-[state=inactive]:invisible focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <dl className="mt-2 flex gap-5 text-muted-foreground sm:gap-6">
                  {[
                    { label: "Rooms", value: option.stats.rooms },
                    { label: "Baths", value: option.stats.baths },
                    { label: "People", value: option.stats.guests },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex flex-col gap-1.5">
                      <dt className="order-2 whitespace-nowrap text-xs uppercase tracking-[0.08em]">{label}</dt>
                      <dd className="display text-[1.375rem] leading-none tabular-nums sm:text-[1.6875rem]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 flex-1 text-lg leading-relaxed text-muted-foreground">{option.description}</p>
                {option.accessNote && <p className="mt-2 text-sm leading-normal text-muted-foreground">* {option.accessNote}</p>}
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild className={`classic-button ${actionClass} gap-3 has-[>svg]:pl-4`}>
                    <Link href={`/stays/${option.value}`}>View {option.name}<ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} /></Link>
                  </Button>
                  <BookingReserveButton stay={option.value} variant="outline" className={`${actionClass} border-border bg-transparent font-normal`}>
                    Check Availability
                  </BookingReserveButton>
                </div>
              </TabsContent>
            ))}
          </div>
          <ListingPhotoCarousel slides={options} label="Stay photographs" navigationLabel="stay option" setApi={setApi} />
        </div>
      </Tabs>
    </section>
  );
}
