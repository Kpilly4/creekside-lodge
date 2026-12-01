"use client";

import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Maximize2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { sourceSans } from "@/lib/fonts";

type LocationMapViewportProps = {
  width: number;
  height: number;
  scaleWidth: number;
  googleMapsHref: string;
  children: ReactNode;
};

export function LocationMapViewport({ googleMapsHref, ...map }: LocationMapViewportProps) {
  return (
    <Dialog>
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <h2 id="downtown-title" className="min-w-0 text-xl leading-tight sm:text-3xl md:text-4xl">Downtown Canmore</h2>
        <Button asChild variant="outline" className="min-h-10 rounded-(--control-radius) px-2 text-xs sm:px-3 sm:text-sm">
          <a href={googleMapsHref} target="_blank" rel="noopener" aria-label="Open in Google Maps">
            <span><span className="hidden sm:inline">{"Open in "}</span>Google Maps</span>
            <ArrowUpRight aria-hidden="true" className="hidden sm:block" />
          </a>
        </Button>
      </div>
      <p className="mt-1 mb-3 text-muted-foreground">Here’s a shortlist of downtown spots to get you started.</p>
      <div className="relative">
        <DialogTrigger asChild>
          <Button variant="outline" size="icon-lg" className="absolute top-3 right-3 z-10 size-11 bg-background" aria-label="Expand map">
            <Maximize2 aria-hidden="true" />
          </Button>
        </DialogTrigger>
        <MapCanvas {...map} id="downtown-map" />
      </div>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className={`${sourceSans.className} location-map-dialog fixed inset-0 block h-dvh w-dvw max-w-none translate-0 rounded-none border-0 p-0 sm:max-w-none data-[state=closed]:animate-none data-[state=open]:animate-none`}
      >
        <DialogTitle className="sr-only">Expanded Canmore map</DialogTitle>
        <DialogClose asChild>
          <Button variant="outline" size="icon" className="absolute top-3 right-3 z-10 rounded-(--control-radius) bg-background" aria-label="Close expanded map">
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
        <div
          className="location-map-expanded-canvas"
          style={{ "--location-map-ratio": map.width / map.height } as CSSProperties}
        >
          <MapCanvas {...map} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MapCanvas({ width, height, scaleWidth, children, id }: Omit<LocationMapViewportProps, "googleMapsHref"> & { id?: string }) {
  return (
    <div className="location-map-canvas">
      <div className="location-map-frame" role="region" aria-label="Downtown Canmore map">
        <svg
          id={id}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="location-map"
          role="group"
          aria-label="Downtown Canmore"
        >
          {children}
          <g aria-hidden="true" className="pointer-events-none">
            <g transform="translate(34 32)" className="location-map-compass">
              <text y="0">N</text>
              <path d="M0 8 6 25 0 22 -6 25Z" />
            </g>
            <g transform={`translate(${width - scaleWidth - 28} ${height - 23})`} className="location-map-scale">
              <path d={`M0 -5 V0 H${scaleWidth} V-5`} />
              <text x={scaleWidth / 2} y="-10">100 m</text>
            </g>
          </g>
        </svg>
      </div>
      <div className="mt-1.5 flex flex-wrap justify-end gap-x-2 gap-y-0.5 text-right text-xs leading-tight text-muted-foreground underline-offset-2">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="hover:underline">© OpenStreetMap</a>
        <a href="https://sttocgispublic.blob.core.windows.net/gis/Town%20of%20Canmore%20Open%20Data%20Licence.pdf" target="_blank" rel="noopener" className="hover:underline">
          Contains information licensed under the Town of Canmore Open Data Licence.
        </a>
      </div>
    </div>
  );
}
