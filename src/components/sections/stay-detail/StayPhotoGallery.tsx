"use client";

import { Grid2X2, Images, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { StayPhoto } from "@/lib/creekside/stay-details";
import { protoFontVariables } from "@/lib/fonts";

type StayPhotoGalleryProps = { photos: readonly StayPhoto[]; name: string };

export function StayPhotoGallery({ photos, name }: StayPhotoGalleryProps) {
  const [view, setView] = useState<"grid" | number | null>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [slide, setSlide] = useState(0);
  const opener = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const gridButton = useRef<HTMLButtonElement>(null);
  const startIndex = typeof view === "number" ? view : 0;

  useEffect(() => {
    if (!api) return;
    const updateSlide = () => setSlide(api.selectedScrollSnap());
    updateSlide();
    api.on("select", updateSlide);
    return () => { api.off("select", updateSlide); };
  }, [api]);

  useEffect(() => {
    if (view === "grid") title.current?.focus({ preventScroll: true });
    else if (view !== null) gridButton.current?.focus({ preventScroll: true });
  }, [view]);

  function openGallery(next: "grid" | number, trigger: HTMLButtonElement) {
    opener.current = trigger;
    if (typeof next === "number") setSlide(next);
    setView(next);
  }

  const tiles = photos.slice(0, 5);
  const hasFullGrid = tiles.length === 5;
  return <section aria-label={`${name} photos`}>
    <div className={hasFullGrid
      ? "relative grid gap-2 md:h-[clamp(24rem,38vw,36rem)] md:grid-cols-4 md:grid-rows-2"
      : "relative grid"}>
      {tiles.map(({ src, alt }, index) => (
        <button key={src} type="button" aria-haspopup="dialog" aria-label={`Open photo ${index + 1}: ${alt}`}
          onClick={(event) => openGallery(index, event.currentTarget)}
          className={index === 0
            ? `group relative aspect-[4/3] overflow-hidden rounded-(--subtle-radius) bg-muted focus-visible:z-10 ${hasFullGrid ? "md:col-span-2 md:row-span-2 md:aspect-auto" : "md:aspect-[16/9]"}`
            : `group relative hidden overflow-hidden rounded-(--subtle-radius) bg-muted focus-visible:z-10 ${hasFullGrid ? "md:block" : ""}`}>
          <Image src={src} alt={alt} fill preload={index === 0} sizes={index === 0 ? "(min-width: 768px) 50vw, 100vw" : "25vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transition-none" />
        </button>
      ))}
      <Button variant="outline" aria-haspopup="dialog" className="absolute right-3 bottom-3 h-11 rounded-(--control-radius) px-4 shadow-none md:right-5 md:bottom-5" onClick={(event) => openGallery("grid", event.currentTarget)}>
        <Images aria-hidden="true" /> View all photos
      </Button>
    </div>
    <Dialog open={view !== null} onOpenChange={(open) => { if (!open) setView(null); }}>
      <DialogContent
        className={`${protoFontVariables} proto-stage v-classic h-dvh max-w-none grid-rows-[auto_minmax(0,1fr)] gap-0 rounded-none border-0 p-0 shadow-none sm:max-w-none motion-reduce:animate-none`}
        showCloseButton={false}
        onOpenAutoFocus={(event) => { event.preventDefault(); (view === "grid" ? title.current : gridButton.current)?.focus(); }}
        onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus({ preventScroll: true }); }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-8">
          <DialogTitle ref={title} tabIndex={-1} className="text-xl sm:text-2xl">{name} photos</DialogTitle>
          <DialogDescription className="sr-only">Browse the photos of this stay.</DialogDescription>
          <div className="flex items-center gap-2">
            {typeof view === "number" && <Button ref={gridButton} variant="outline" className="h-10 rounded-(--control-radius) shadow-none" onClick={() => setView("grid")}>
              <Grid2X2 aria-hidden="true" /> All photos
            </Button>}
            <DialogClose asChild><Button variant="ghost" size="icon-lg" aria-label="Close photos" className="rounded-(--control-radius)"><X /></Button></DialogClose>
          </div>
        </div>
        {view === "grid" && <ul className="grid auto-rows-max grid-cols-2 gap-2 overflow-y-auto p-4 sm:grid-cols-3 sm:gap-4 sm:p-8 xl:grid-cols-4">
          {photos.map(({ src, alt }, index) => <li key={src}>
            <button type="button" className="relative block aspect-[4/3] w-full overflow-hidden rounded-(--subtle-radius) bg-muted" aria-label={`View photo ${index + 1}: ${alt}`} onClick={() => { setSlide(index); setView(index); }}>
              <Image src={src} alt={alt} fill sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
            </button>
          </li>)}
        </ul>}
        {typeof view === "number" && <Carousel opts={{ startIndex, loop: true }} setApi={setApi} aria-label={`${name} photo viewer`} className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] p-3 sm:px-10 sm:py-6">
          <CarouselContent className="ml-0 h-full">
            {photos.map(({ src, alt }, index) => <CarouselItem key={src} aria-label={`Photo ${index + 1} of ${photos.length}`} aria-hidden={slide !== index} className="pl-0">
              <div className="relative grid h-full min-h-0 grid-rows-[minmax(0,1fr)] place-items-center">
                {/* Size the image box to the photo so the radius follows its visible corners. */}
                {Math.min(Math.abs(slide - index), photos.length - Math.abs(slide - index)) <= 1 && <Image src={src} alt={alt} fill sizes="100vw" loading="eager" className="static! h-auto! w-auto! max-h-full max-w-full rounded-(--subtle-radius)" />}
              </div>
            </CarouselItem>)}
          </CarouselContent>
          <div className="flex items-center justify-center gap-5 pt-3">
            <CarouselPrevious className="static size-10 translate-y-0 rounded-(--control-radius) shadow-none" aria-label="Previous photo" />
            <p aria-live="polite" className="min-w-16 text-center text-sm text-muted-foreground">{slide + 1} of {photos.length}</p>
            <CarouselNext className="static size-10 translate-y-0 rounded-(--control-radius) shadow-none" aria-label="Next photo" />
          </div>
        </Carousel>}
      </DialogContent>
    </Dialog>
  </section>;
}
