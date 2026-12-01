"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { PopoverContent } from "@/components/ui/popover";
import { sourceSans, sourceSerif } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type LocationMapPopoverProps = {
  name: string;
  closeLabel: string;
  links: readonly { href: string; label: string }[];
  children: ReactNode;
  onCloseAutoFocus?: (event: Event) => void;
};

export function LocationMapPopover({ name, closeLabel, links, children, onCloseAutoFocus }: LocationMapPopoverProps) {
  return (
    <PopoverContent
      side="top"
      sideOffset={7}
      collisionPadding={16}
      aria-label={name}
      onCloseAutoFocus={onCloseAutoFocus}
      className={cn(
        sourceSans.variable,
        sourceSerif.variable,
        "v-classic location-map-popover relative w-72 max-w-[var(--radix-popover-content-available-width)] rounded-sm border-border bg-card p-4 text-card-foreground shadow-sm",
      )}
    >
      <PopoverPrimitive.Close asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute top-2.5 right-2.5 rounded-(--control-radius) text-muted-foreground hover:bg-secondary hover:text-foreground">
          <X className="size-4" aria-hidden="true" />
        </Button>
      </PopoverPrimitive.Close>
      <p className="location-map-popover-name pr-7 text-[1.375rem] leading-tight">{name}</p>
      {children}
      <div className="mt-3 divide-y divide-border border-t border-border">
        {links.map(({ href, label }) => (
          <a key={label} href={href} target="_blank" rel="noopener" className="flex min-h-10 items-center justify-between gap-3 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {label} <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </a>
        ))}
      </div>
      <PopoverPrimitive.Arrow width={12} height={6} className="location-map-popover-arrow" />
    </PopoverContent>
  );
}
