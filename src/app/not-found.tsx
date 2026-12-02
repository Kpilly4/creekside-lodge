import type { Metadata } from "next";
import Link from "next/link";
import { BookingProvider } from "@/components/forms/booking/BookingProvider";
import { InformationContent } from "@/components/layouts/InformationContent";
import { LodgeFooter } from "@/components/layouts/LodgeFooter";
import { LodgeSubpageHeader } from "@/components/layouts/LodgeSubpageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | Creekside Lodge" };

const links = [
  { href: "/", label: "Back to the lodge", primary: true },
  { href: "/location", label: "Explore Location", primary: false },
  { href: "/contact", label: "Contact", primary: false },
];

export default function NotFound() {
  return (
    <div className="site-shell flex min-h-svh flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      <BookingProvider>
        <LodgeSubpageHeader />
      </BookingProvider>
      <main id="main" className="flex flex-1 items-center">
        <InformationContent className="text-center">
          <p className="eyebrow text-primary">Page not found</p>
          <h1 className="mt-2 text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05]">This trail ends here</h1>
          <p className="mx-auto mt-4 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
            The page you’re looking for has moved or doesn’t exist. The lodge is still right where you left it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {links.map(({ href, label, primary }) => (
              <Button key={href} asChild variant={primary ? "default" : "outline"} className={primary ? "classic-button h-12 px-7 text-base" : "h-12 border-border bg-transparent px-5 text-base font-normal shadow-none"}>
                <Link href={href}>{label}</Link>
              </Button>
            ))}
          </div>
        </InformationContent>
      </main>
      <LodgeFooter />
    </div>
  );
}
