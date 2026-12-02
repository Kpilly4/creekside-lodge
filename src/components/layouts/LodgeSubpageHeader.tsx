import Link from "next/link";
import { CreeksideWordmark } from "@/components/layouts/ListingBrand";
import { LodgeBookingActions } from "@/components/layouts/navigation/LodgeBookingActions";
import { LodgeNavigation } from "@/components/layouts/navigation/LodgeNavigation";

export function LodgeSubpageHeader() {
  return (
    <header className="page-gutter flex items-center justify-between gap-2 border-b border-border py-4 sm:gap-6">
      <Link href="/" aria-label="Creekside Lodge home" className="inline-flex min-h-11 shrink-0 items-center">
        <CreeksideWordmark />
      </Link>
      <LodgeNavigation />
      <LodgeBookingActions />
    </header>
  );
}
