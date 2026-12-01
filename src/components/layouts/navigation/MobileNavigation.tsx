"use client";

import { CalendarDays, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Sheet, SheetClose, SheetContent, SheetDescription,
  SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { protoFontVariables } from "@/lib/fonts";
import { CreeksideWordmark, ListingBrand } from "@/components/layouts/ListingBrand";
import type { LodgeNavLink } from "./lodge-links";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MobileNavigationProps = {
  links: readonly LodgeNavLink[];
  lodgingLinks?: readonly (readonly [string, string])[];
  reserveHref?: string;
  onAvailability?: (returnFocus: HTMLButtonElement) => void;
};

export function MobileNavigation({ links, lodgingLinks, reserveHref = "#reserve", onAvailability }: MobileNavigationProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openAvailabilityAfterClose = useRef(false);
  const classic = !!lodgingLinks;
  const availabilityClass = classic
    ? "mt-4 h-16 w-full gap-3 rounded-(--control-radius) border-border bg-transparent px-5 text-sm font-normal uppercase tracking-[0.16em] text-foreground shadow-none hover:bg-foreground hover:text-card"
    : "mt-6 h-22 w-full gap-3 rounded-(--control-radius) border-border bg-transparent px-5 text-lg font-normal uppercase tracking-[0.16em] text-foreground shadow-none hover:bg-foreground hover:text-card";

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button ref={triggerRef} type="button" variant="ghost" size="icon-lg" aria-label="Open navigation menu" className={cn("size-11 rounded-(--control-radius) md:hidden", classic && "-mr-4")}>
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
        <nav aria-label="Mobile navigation" className={classic ? "pt-3" : "py-5"}>
          {links.map(([href, label]) => href ? (
            <SheetClose key={href} asChild>
              <Link href={href} aria-current={pathname === href ? "page" : undefined} className={cn("block border-b border-border uppercase tracking-[0.04em] underline-offset-4 transition-colors hover:text-primary aria-[current=page]:underline", classic ? "py-4 text-xl last:border-b-0 aria-[current=page]:text-(--mallard-green)" : "py-6 text-2xl")}>{label}</Link>
            </SheetClose>
          ) : lodgingLinks && (
            <div key={label} className="border-b border-border pt-4 pb-3">
              <p className="text-xl tracking-[0.04em] uppercase">{label}</p>
              <ul aria-label={label} className="mt-1 pl-4">
                {lodgingLinks.map(([stayHref, name]) => (
                  <li key={stayHref}>
                    <SheetClose asChild>
                      <Link href={stayHref} aria-current={pathname === stayHref ? "page" : undefined} className="flex min-h-11 items-center text-base underline-offset-4 hover:text-primary aria-[current=page]:text-(--mallard-green) aria-[current=page]:underline">{name}</Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </div>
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
