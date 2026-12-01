"use client";

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { Bike, Dumbbell, Hospital, Trees } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { sourceSans } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { LocationMapPopover } from "./LocationMapPopover";

type MapPoint = readonly [number, number];

type LocationMapFeatureProps = {
  kind: "trail" | "park" | "building";
  name: string;
  path?: string;
  marker: MapPoint;
  address?: string;
  hospital?: boolean;
  bike?: boolean;
  length?: string;
  description: string;
  href: string;
  linkLabel?: string;
  surface?: "gravel" | "paved";
  connector?: boolean;
  relatedLink?: { href: string; label: string };
};

function getMapPoint(event: MouseEvent<SVGPathElement>): MapPoint | undefined {
  const transform = event.currentTarget.ownerSVGElement?.getScreenCTM();
  if (!transform) return;
  const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
  return [x, y];
}

export function LocationMapFeature({ kind, name, path, marker, address, hospital, bike, length, description, href, linkLabel, surface, connector, relatedLink }: LocationMapFeatureProps) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState(marker);
  const [preview, setPreview] = useState<MapPoint | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const openedFromShape = useRef(false);
  const isTrail = kind === "trail";
  const Icon = kind === "building" ? (hospital ? Hospital : Dumbbell) : kind === "park" ? (bike ? Bike : Trees) : null;

  function openAtPoint(event: MouseEvent<SVGPathElement>) {
    setAnchor(getMapPoint(event) ?? marker);
    setPreview(null);
    openedFromShape.current = true;
    setOpen(true);
  }

  function previewAtPoint(event: PointerEvent<SVGPathElement>) {
    if (!open && event.pointerType !== "touch") setPreview(getMapPoint(event) ?? marker);
  }

  return (
    <Popover open={open} onOpenChange={(nextOpen) => {
      if (nextOpen) {
        openedFromShape.current = false;
        setAnchor(marker);
      }
      setPreview(null);
      setOpen(nextOpen);
    }}>
      <Tooltip open={preview !== null && !open} onOpenChange={(nextOpen) => { if (!nextOpen) setPreview(null); }}>
        <g className="location-map-feature" data-kind={kind} data-hospital={hospital || undefined} data-bike={bike || undefined} data-surface={surface} data-connector={connector || undefined} data-open={open} data-preview={preview !== null}>
          {path && <>
            {isTrail && <path d={path} className="location-map-trail-outline" aria-hidden="true" />}
            <path d={path} className={isTrail ? "location-map-trail-line" : "location-map-feature-area"} fillRule="evenodd" aria-hidden="true" />
            <path
              d={path}
              className={isTrail ? "location-map-trail-hit" : "location-map-feature-area-hit"}
              fillRule="evenodd"
              aria-hidden="true"
              onClick={openAtPoint}
              onPointerMove={previewAtPoint}
              onPointerLeave={() => setPreview(null)}
            />
          </>}
          <foreignObject x={marker[0] - 18} y={marker[1] - 18} width="36" height="36" pointerEvents={isTrail ? "none" : undefined}>
            <PopoverTrigger asChild>
              <Button
                ref={trigger}
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={name}
                className="location-map-feature-trigger m-0.5 rounded-full"
                onPointerEnter={(event) => { if (!open && event.pointerType !== "touch") setPreview(marker); }}
                onPointerLeave={() => setPreview(null)}
              >
                {Icon && <Icon className="size-4" aria-hidden="true" />}
              </Button>
            </PopoverTrigger>
          </foreignObject>
          {open && (
            <foreignObject x={anchor[0]} y={anchor[1]} width="1" height="1" pointerEvents="none" aria-hidden="true">
              <PopoverAnchor asChild><span className="block size-px" /></PopoverAnchor>
            </foreignObject>
          )}
          {preview && !open && (
            <foreignObject x={preview[0]} y={preview[1]} width="1" height="1" pointerEvents="none" aria-hidden="true">
              <TooltipTrigger asChild><span className="block size-px" /></TooltipTrigger>
            </foreignObject>
          )}
        </g>
        <TooltipContent
          side="top"
          sideOffset={12}
          collisionPadding={12}
          updatePositionStrategy="always"
          className={cn(sourceSans.className, "location-map-hover-label max-w-60 rounded-sm text-sm")}
        >
          {name}
        </TooltipContent>
      </Tooltip>
      <LocationMapPopover
        name={name}
        closeLabel={kind === "building" ? "Close place details" : isTrail ? "Close trail details" : "Close park details"}
        links={[
          { href, label: linkLabel ?? (isTrail ? "View on Trailforks" : "Park information") },
          ...(relatedLink ? [relatedLink] : []),
        ]}
        onCloseAutoFocus={(event) => {
          if (openedFromShape.current && document.activeElement === document.body) {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }
        }}
      >
        {address && <p className="mt-1 text-sm text-muted-foreground">{address}</p>}
        {length && <p className="mt-2 text-sm font-medium text-primary">{length}</p>}
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </LocationMapPopover>
    </Popover>
  );
}
