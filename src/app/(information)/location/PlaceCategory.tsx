"use client";

import { ChevronDown } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const wideScreen = "(min-width: 48rem)";

function subscribeToWideScreen(onChange: () => void) {
  const media = window.matchMedia(wideScreen);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isWideScreen() {
  return window.matchMedia(wideScreen).matches;
}

function isWideScreenOnServer() {
  return false;
}

type PlaceCategoryProps = {
  title: string;
  children: ReactNode;
  defaultOpenOnDesktop: boolean;
};

export function PlaceCategory({ title, children, defaultOpenOnDesktop }: PlaceCategoryProps) {
  const wide = useSyncExternalStore(subscribeToWideScreen, isWideScreen, isWideScreenOnServer);
  const [chosenOpen, setChosenOpen] = useState<boolean>();

  return (
    <Collapsible open={chosenOpen ?? (defaultOpenOnDesktop && wide)} onOpenChange={setChosenOpen}>
      <h3 className="text-2xl">
        <CollapsibleTrigger className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-(--control-radius) py-2 text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {title}
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-primary group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
      </h3>
      <CollapsibleContent className="pt-1">{children}</CollapsibleContent>
    </Collapsible>
  );
}
