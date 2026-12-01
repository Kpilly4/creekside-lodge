"use client";

import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { Photo } from "@/lib/content/photography";

type ListingPhotoCarouselProps = {
  slides: readonly { photo: Photo; name?: string }[];
  label: string;
  navigationLabel?: string;
  setApi?: (api: CarouselApi) => void;
};

const control = "static size-12 translate-y-0 rounded-full border-input bg-transparent text-foreground shadow-none hover:bg-primary hover:text-primary-foreground motion-reduce:transition-none [&_svg]:size-5 [&_svg]:stroke-[1.25]";

export function ListingPhotoCarousel({ slides, label, navigationLabel = "photograph", setApi }: ListingPhotoCarouselProps) {
  return (
    <Carousel
      aria-label={label}
      tabIndex={0}
      setApi={setApi}
      opts={{ align: "start", loop: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      className="-mr-[clamp(1.5rem,5vw,6rem)] min-w-0"
    >
      <CarouselContent className="ml-0 [touch-action:pan-y_pinch-zoom]">
        {slides.map(({ name, photo }, index) => (
          <CarouselItem
            key={photo.src}
            aria-label={`${name ? `${name}, ` : ""}${index + 1} of ${slides.length}`}
            className="mr-4 basis-[90%] pl-0"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(min-width: 768px) 48vw, 90vw"
              className="classic-responsive-photo classic-stay-photo aspect-[4/3] w-full rounded-(--subtle-radius) object-cover"
              draggable={false}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="mt-6 flex justify-end gap-3 pr-[clamp(1.5rem,5vw,6rem)]">
        <CarouselPrevious className={control} aria-label={`Previous ${navigationLabel}`} />
        <CarouselNext className={control} aria-label={`Next ${navigationLabel}`} />
      </div>
    </Carousel>
  );
}
