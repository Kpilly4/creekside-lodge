"use client";

import { CalendarDays, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Sheet, SheetClose, SheetContent, SheetDescription,
  SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { CreeksideWordmark } from "@/components/layouts/ListingBrand";
import type { LodgeNavLink } from "./lodge-links";
import { StayLink } from "./StayLink";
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
  const availabilityClass = "mt-4 h-16 w-full gap-3 rounded-(--control-radius) border-border bg-transparent px-5 text-sm font-normal uppercase tracking-[0.16em] text-foreground shadow-none hover:bg-foreground hover:text-card";

  useEffect(() => {
    const trigger = triggerRef.current;
    if (!open || !trigger) return;
    // The header can switch layouts on rotation or a change in text size.
    const observer = new ResizeObserver(() => {
      if (!trigger.getClientRects().length) setOpen(false);
    });
    observer.observe(trigger);
    return () => observer.disconnect();
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button ref={triggerRef} type="button" variant="ghost" size="icon-lg" aria-label="Open navigation menu" className="-mr-4 size-11 rounded-(--control-radius) md:@min-[38rem]:hidden">
          <Menu aria-hidden="true" className="size-7" strokeWidth={1.5} />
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
        className="site-shell w-full gap-0 overflow-y-auto border-0 px-6 shadow-none sm:max-w-none motion-reduce:animate-none motion-reduce:transition-none"
      >
        <SheetHeader className="relative items-start py-7 pr-14 pl-0 text-left">
          <SheetTitle className="font-normal"><CreeksideWordmark /></SheetTitle>
          <SheetDescription className="sr-only">Navigate Creekside Lodge</SheetDescription>
          <SheetClose asChild>
            <button type="button" aria-label="Close navigation menu" className="absolute right-0 top-5 inline-flex size-11 items-center justify-center transition-colors hover:text-primary">
              <X aria-hidden="true" className="size-5" strokeWidth={1.25} />
            </button>
          </SheetClose>
        </SheetHeader>
        <nav aria-label="Mobile navigation" className="pt-3">
          {links.map(([href, label]) => href ? (
            <SheetClose key={href} asChild>
              <Link href={href} aria-current={pathname === href ? "page" : undefined} className="block border-b border-border py-4 text-xl uppercase tracking-[0.04em] underline-offset-4 transition-colors last:border-b-0 hover:text-primary aria-[current=page]:text-(--mallard-green) aria-[current=page]:underline">{label}</Link>
            </SheetClose>
          ) : lodgingLinks && (
            <div key={label} className="border-b border-border pt-4 pb-3">
              <p className="text-xl tracking-[0.04em] uppercase">{label}</p>
              <ul aria-label={label} className="mt-1 pl-4">
                {lodgingLinks.map(([stayHref, name]) => (
                  <li key={stayHref}>
                    <SheetClose asChild>
                      <StayLink href={stayHref} aria-current={pathname === stayHref ? "page" : undefined} className="flex min-h-11 items-center text-base underline-offset-4 hover:text-primary aria-[current=page]:text-(--mallard-green) aria-[current=page]:underline">{name}</StayLink>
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
