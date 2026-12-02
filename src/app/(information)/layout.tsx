import type { ReactNode } from "react";
import { BookingProvider } from "@/components/forms/booking/BookingProvider";
import { LodgeFooter } from "@/components/layouts/LodgeFooter";
import { LodgeSubpageHeader } from "@/components/layouts/LodgeSubpageHeader";

export default function InformationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell flex min-h-svh flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      <BookingProvider>
        <LodgeSubpageHeader />
      </BookingProvider>
      <main id="main" className="flex-1">
        {children}
      </main>
      <LodgeFooter />
    </div>
  );
}
