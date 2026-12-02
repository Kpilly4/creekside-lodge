import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingProvider } from "@/components/forms/booking/BookingProvider";
import { StayBooking } from "@/components/forms/booking/StayBooking";
import { LodgeFooter } from "@/components/layouts/LodgeFooter";
import { LodgeSubpageHeader } from "@/components/layouts/LodgeSubpageHeader";
import { StayDetails } from "@/components/sections/stay-detail/StayDetails";
import { StayPhotoGallery } from "@/components/sections/stay-detail/StayPhotoGallery";
import { stayOptions } from "@/lib/content/stays";
import { getStayDetails } from "@/lib/creekside/stay-details";
import { JsonLd, staySchema } from "@/lib/structured-data";

type StayPageProps = { params: Promise<{ stay: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return stayOptions.map(({ value }) => ({ stay: value }));
}

export async function generateMetadata({ params }: StayPageProps): Promise<Metadata> {
  const { stay } = await params;
  const option = stayOptions.find(({ value }) => value === stay);
  if (!option) notFound();
  return { title: `${option.name} | Creekside Lodge`, description: option.description };
}

export default async function StayPage({ params }: StayPageProps) {
  const { stay } = await params;
  const option = stayOptions.find(({ value }) => value === stay);
  if (!option) notFound();
  const details = await getStayDetails(option);
  const facts = [
    [details.guests, "guest"],
    [details.bedrooms, "bedroom"],
    [details.beds, "bed"],
    [details.baths, "bath"],
  ];

  return (
    <div className="site-shell min-h-svh">
      <JsonLd data={{ "@context": "https://schema.org", ...staySchema(option, details) }} />
      <a href="#main" className="skip-link">Skip to content</a>
      <BookingProvider key={option.value} fixedStay={{ stay: option.value, capacity: details.guests }} renderDrawer={false}>
        <LodgeSubpageHeader />
        <main id="main" className="page-gutter mx-auto max-w-[100rem] pt-6 pb-9 md:pt-9 md:pb-14">
          <div className="mb-5 md:mb-7">
            <h1 className="text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[1.05]">{option.name}</h1>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground md:text-base">
              {facts.map(([value, label]) => value !== undefined && <li key={label}>{value} {label}{value === 1 ? "" : "s"}</li>)}
              {details.squareFeet && <li>{details.squareFeet.toLocaleString("en-CA")} sq ft</li>}
            </ul>
          </div>
          <StayPhotoGallery photos={details.photos} name={option.name} />
          <div className="mt-9 md:mt-12">
            <StayBooking stay={option.value} capacity={details.guests}>
              <StayDetails name={option.name} details={details} highlights={option.amenities} accessNote={option.accessNote} />
            </StayBooking>
          </div>
        </main>
      </BookingProvider>
      <LodgeFooter currentStay={option.value} className="pb-[calc(4.5rem_+_max(0.75rem,env(safe-area-inset-bottom)))] lg:pb-0" />
    </div>
  );
}
