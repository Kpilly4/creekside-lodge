import { ArrowUpRight, Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { newsreader, sourceSans } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { getDirections, type Place } from "./content";

type PlaceListProps = {
  items: readonly Place[];
  className?: string;
};

export function PlaceList({ items, className }: PlaceListProps) {
  return (
    <ul className={cn("grid gap-x-8", className)}>
      {items.map(({ id, name, address, detail, drive, walkingMetres, coordinates, website }) => {
        const directions = getDirections(drive?.coordinates ?? coordinates, drive ? "driving" : "walking");
        const travelEstimate = drive
          ? `${drive.minutes} min drive`
          : walkingMetres < 1000
            ? `${Math.round(walkingMetres / 50) * 50} m walk`
            : `${(Math.round(walkingMetres / 100) / 10).toFixed(1)} km walk`;

        return (
          <li key={id} className="flex items-center justify-between gap-3 border-t border-border py-2.5">
            <div className="min-w-0">
              {website ? (
                <a href={website} target="_blank" rel="noopener" className="font-medium text-foreground underline-offset-4 hover:underline">
                  {name}<span className="sr-only"> website</span>
                </a>
              ) : <span className="font-medium text-foreground">{name}</span>}
              <p className="text-sm text-muted-foreground">{address}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Dialog>
                <DialogTrigger asChild>
                  <Button type="button" variant="ghost" size="icon-lg" aria-label={`About ${name}`} className="text-primary hover:bg-secondary">
                    <Ellipsis aria-hidden="true" />
                  </Button>
                </DialogTrigger>
                <DialogContent className={`${sourceSans.className} gap-3 rounded-(--subtle-radius) border-border bg-card p-5 text-card-foreground shadow-sm sm:max-w-sm sm:p-6 motion-reduce:animate-none`}>
                  <DialogTitle className={`${newsreader.className} pr-7 text-2xl leading-tight font-normal`}>{name}</DialogTitle>
                  <p className="text-sm text-muted-foreground">{address} · {travelEstimate}</p>
                  <DialogDescription className="text-base leading-relaxed text-card-foreground">{detail}</DialogDescription>
                  <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3">
                    {website && (
                      <a href={website} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
                        Visit website <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    )}
                    <a href={directions} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
                      Get directions <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </DialogContent>
              </Dialog>
              <Button asChild variant="ghost" size="icon-lg" className="text-primary hover:bg-secondary">
                <a href={directions} target="_blank" rel="noopener" aria-label={`${drive ? "Driving" : "Walking"} directions to ${name}`}>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
