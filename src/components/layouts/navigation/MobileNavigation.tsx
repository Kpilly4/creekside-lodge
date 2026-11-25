"use client";

import { CalendarDays, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Sheet, SheetClose, SheetContent, SheetDescription,
  SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { protoFontVariables } from "@/lib/fonts";
import { CreeksideWordmark, ListingBrand } from "@/components/layouts/ListingBrand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MobileNavigationProps = {
  links: readonly (readonly [string, string])[];
  lodgingLinks?: readonly (readonly [string, string])[];
  reserveHref?: string;
  onAvailability?: (returnFocus: HTMLButtonElement) => void;
};

export function MobileNavigation({ links, lodgingLinks, reserveHref = "#reserve", onAvailability }: MobileNavigationProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openAvailabilityAfterClose = useRef(false);
  const classic = !!lodgingLinks;
  const availabilityClass = classic
    ? "mt-4 h-16 w-full gap-3 rounded-none border-border bg-transparent px-5 text-sm font-normal uppercase tracking-[0.16em] text-foreground shadow-none hover:bg-foreground hover:text-card"
    : "mt-6 h-22 w-full gap-3 rounded-none border-border bg-transparent px-5 text-lg font-normal uppercase tracking-[0.16em] text-foreground shadow-none hover:bg-foreground hover:text-card";

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button ref={triggerRef} type="button" variant="ghost" size="icon-lg" aria-label="Open navigation menu" className={cn("size-11 rounded-sm md:hidden", classic && "-mr-4")}>
          <Menu aria-hidden="true" className={classic ? "size-7" : "size-6"} strokeWidth={classic ? 1.5 : 1.25} />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const trigger = triggerRef.current;
          trigger?.focus({ preventScroll: true });
          if (openAvailabilityAfterClose.current && trigger) {
            openAvailabilityAfterClose.current = false;
            onAvailability?.(trigger);
          }
        }}
        className={cn(protoFontVariables, "proto-stage w-full gap-0 overflow-y-auto border-0 px-6 shadow-none sm:max-w-none motion-reduce:animate-none motion-reduce:transition-none", classic ? "v-classic" : "v-atelier")}
      >
        <SheetHeader className={cn("relative items-start py-7 pr-14 pl-0 text-left", !classic && "border-b border-border")}>
          <SheetTitle className="font-normal">{classic ? <CreeksideWordmark /> : <ListingBrand />}</SheetTitle>
          <SheetDescription className="sr-only">Navigate Creekside Lodge</SheetDescription>
          <SheetClose asChild>
            <button type="button" aria-label="Close navigation menu" className="absolute right-0 top-5 inline-flex size-11 items-center justify-center transition-colors hover:text-primary">
              <X aria-hidden="true" className="size-5" strokeWidth={1.25} />
            </button>
          </SheetClose>
        </SheetHeader>
        <nav aria-label="Mobile page sections" className={classic ? "pt-3" : "py-5"}>
          {links.map(([href, label]) => (
            <SheetClose key={href} asChild>
              <a href={href} className={cn("block border-b border-border uppercase tracking-[0.04em] transition-colors hover:text-primary", classic ? "py-4 text-xl last:border-b-0" : "py-6 text-2xl")}>{label}</a>
            </SheetClose>
          ))}
          {!onAvailability && <SheetClose asChild>
            <Button asChild variant="outline" className={availabilityClass}>
              <a href={reserveHref}>
                Check Availability
                <CalendarDays aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.25} />
              </a>
            </Button>
          </SheetClose>}
        </nav>
        {lodgingLinks && <nav aria-label="Lodging options" className="pt-5">
          <h2 className="eyebrow mb-1 flex items-center gap-3 text-center text-primary">
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
            Lodging Options
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </h2>
          <ul className="grid grid-cols-3 text-sm uppercase tracking-[0.04em] min-[400px]:text-base">
            {lodgingLinks.map(([href, label], index) => <li key={href} className="relative min-w-0">
              {index > 0 && <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-0 h-6 w-px -translate-y-1/2 bg-border" />}
              <SheetClose asChild>
                <Link href={href} className="flex min-h-11 items-center justify-center px-1 text-center leading-tight transition-colors hover:text-primary">{label}</Link>
              </SheetClose>
            </li>)}
          </ul>
        </nav>}
        {onAvailability && <Button type="button" variant="outline" className={cn(availabilityClass, "mb-6 shrink-0")} onClick={() => {
          openAvailabilityAfterClose.current = true;
          setOpen(false);
        }}>
          Check Availability <CalendarDays aria-hidden="true" />
        </Button>}
      </SheetContent>
    </Sheet>
  );
}
