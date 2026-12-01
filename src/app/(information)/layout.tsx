import type { ReactNode } from "react";
import { BookingProvider } from "@/components/forms/booking/BookingProvider";
import { LodgeFooter } from "@/components/layouts/LodgeFooter";
import { LodgeSubpageHeader } from "@/components/layouts/LodgeSubpageHeader";
import { protoFontVariables } from "@/lib/fonts";
import "@/app/proto/listing/proto.css";

export default function InformationLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${protoFontVariables} proto-stage v-classic flex min-h-svh flex-col`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <BookingProvider>
        <LodgeSubpageHeader />
      </BookingProvider>
      <main id="main" className="flex-1">
        {children}
      </main>
      <LodgeFooter className="classic-home-footer" />
    </div>
  );
}
