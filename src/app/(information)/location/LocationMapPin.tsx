"use client";

import { Backpack, Beer, Bike, BriefcaseMedical, Coffee, Drama, IceCreamCone, Landmark, PawPrint, ShoppingBasket, ShoppingCart, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { LocationMapPopover } from "./LocationMapPopover";

const pinIcons = {
  coffee: Coffee,
  food: Utensils,
  gear: Backpack,
  grocery: ShoppingBasket,
  cart: ShoppingCart,
  arts: Drama,
  museum: Landmark,
  bike: Bike,
  dogs: PawPrint,
  iceCream: IceCreamCone,
  pharmacy: BriefcaseMedical,
  pub: Beer,
};

export type MapPinIcon = keyof typeof pinIcons;

type LocationMapPinProps = {
  name: string;
  address: string;
  directions: string;
  website?: string;
  detail?: string;
  x: number;
  y: number;
  icon?: MapPinIcon;
  showLabel?: boolean;
};

export function LocationMapPin({ name, address, directions, website, detail, x, y, icon, showLabel }: LocationMapPinProps) {
  const Icon = icon ? pinIcons[icon] : undefined;
  const links = [
    ...(website ? [{ href: website, label: "Website" }] : []),
    { href: directions, label: "Walking directions" },
  ];

  return (
    <Popover>
      <foreignObject x={x - 20} y={y - 20} width={showLabel ? 210 : 40} height="40" pointerEvents={showLabel ? "none" : undefined}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={name}
            data-pin-icon={icon}
            className={cn("location-map-pin m-0.5 rounded-full hover:bg-transparent", showLabel && "location-map-labeled-pin rounded-(--control-radius)")}
          >
            <span aria-hidden="true" className="location-map-pin-dot">
              {Icon && <Icon className="size-4" strokeWidth={1.9} />}
            </span>
            {showLabel && <span aria-hidden="true" className="location-map-pin-label">{name}</span>}
          </Button>
        </PopoverTrigger>
      </foreignObject>
      <LocationMapPopover name={name} closeLabel="Close place details" links={links}>
        <p className="mt-1 text-sm text-muted-foreground">{address}</p>
        {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
      </LocationMapPopover>
    </Popover>
  );
}
