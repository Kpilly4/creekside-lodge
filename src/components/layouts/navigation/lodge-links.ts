import { stayOptions } from "@/lib/content/stays";

export type LodgeNavLink = readonly [href: string | null, label: string];

export const lodgeNavLinks = [
  ["/", "Home"],
  [null, "Options"],
  ["/location", "Location"],
  ["/contact", "Contact"],
] as const satisfies readonly LodgeNavLink[];

export const lodgingLinks = stayOptions.map(({ value, name }) => [`/stays/${value}`, name] as const);
