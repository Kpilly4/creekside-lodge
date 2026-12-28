"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { lodgeNavLinks, lodgingLinks } from "./lodge-links";
import { StayLink } from "./StayLink";

export function LodgeNavigation() {
  const pathname = usePathname();
  const onStayPage = lodgingLinks.some(([href]) => href === pathname);

  return (
    <NavigationMenu aria-label="Main navigation" viewport={false} className="hidden md:@min-[38rem]:flex">
      <NavigationMenuList className="gap-4 lg:gap-9">
        {lodgeNavLinks.map(([href, label]) => (
          <NavigationMenuItem key={label} className={href === null ? "-mr-1.5" : undefined}>
            {href ? (
              <Link href={href} aria-current={pathname === href ? "page" : undefined} className="inline-flex py-3 font-serif text-lg underline-offset-4 hover:text-primary aria-[current=page]:text-(--mallard-green) aria-[current=page]:underline">{label}</Link>
            ) : (
              <>
                <NavigationMenuTrigger data-current={onStayPage ? "true" : undefined} className="h-auto cursor-pointer rounded-(--control-radius) px-0 py-3 font-serif text-lg font-normal underline-offset-4 hover:bg-transparent hover:text-primary focus:bg-transparent data-[current=true]:text-(--mallard-green) data-[current=true]:underline data-[state=open]:bg-transparent data-[state=open]:hover:bg-transparent data-[state=open]:focus:bg-transparent">
                  {label}
                </NavigationMenuTrigger>
                <NavigationMenuContent className="z-20 min-w-40 border-border p-1.5 motion-reduce:animate-none md:left-1/2 md:-translate-x-1/2 group-data-[viewport=false]/navigation-menu:rounded-(--control-radius) group-data-[viewport=false]/navigation-menu:shadow-sm">
                  <ul>
                    {lodgingLinks.map(([stayHref, name]) => (
                      <li key={stayHref}>
                        <NavigationMenuLink asChild active={pathname === stayHref} className="rounded-(--control-radius) px-3 py-2.5 text-base underline-offset-4 aria-[current=page]:underline">
                          <StayLink href={stayHref}>{name}</StayLink>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </>
            )}
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
