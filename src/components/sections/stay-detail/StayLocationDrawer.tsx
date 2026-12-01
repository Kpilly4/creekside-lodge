"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { protoFontVariables } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type StayLocationDrawerProps = {
  name: string;
  address: string;
  mapQuery: string;
};

export function StayLocationDrawer({ name, address, mapQuery }: StayLocationDrawerProps) {
  const [expanded, setExpanded] = useState(false);
  const query = encodeURIComponent(mapQuery);
  const embedUrl = `https://www.google.com/maps?q=${query}&z=16&output=embed`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <Sheet onOpenChange={(open) => { if (open) setExpanded(false); }}>
      <SheetTrigger asChild>
        <Button type="button" variant="link" className="mt-1 min-h-11 rounded-(--control-radius) px-0 font-normal underline underline-offset-4">
          View location on map
        </Button>
      </SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className={cn(
        protoFontVariables,
        "proto-stage v-classic w-full gap-0 border-border shadow-none motion-reduce:animate-none motion-reduce:transition-none",
        expanded ? "border-l-0 sm:max-w-none" : "sm:max-w-2xl",
      )}>
        <SheetHeader className="shrink-0 gap-2 border-b border-border px-4 py-4 text-left sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SheetTitle className="text-2xl">{name}</SheetTitle>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" className="hidden h-11 rounded-(--control-radius) shadow-none md:inline-flex" onClick={() => setExpanded((current) => !current)}>
                {expanded ? "Exit full screen" : "Expand"}
              </Button>
              <SheetClose asChild>
                <Button type="button" className="classic-button h-11 rounded-(--control-radius) shadow-none">Close</Button>
              </SheetClose>
            </div>
          </div>
          <SheetDescription>{address}</SheetDescription>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-2 py-1 text-sm text-primary underline underline-offset-4">
            Open in Google Maps <ArrowUpRight aria-hidden="true" className="size-4" /><span className="sr-only"> (opens in a new tab)</span>
          </a>
        </SheetHeader>
        <div className="min-h-0 flex-1 bg-muted">
          <iframe title={`Map showing ${address}`} src={embedUrl} className="block h-full w-full border-0" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
