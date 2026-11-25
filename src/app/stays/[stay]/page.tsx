import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { StayBooking } from "@/components/forms/booking/StayBooking";
import { CreeksideWordmark } from "@/components/layouts/ListingBrand";
import { StayDetails } from "@/components/sections/stay-detail/StayDetails";
import { StayPhotoGallery } from "@/components/sections/stay-detail/StayPhotoGallery";
import { stayOptions } from "@/lib/content/stays";
import { getStayDetails } from "@/lib/creekside/stay-details";
import { protoFontVariables } from "@/lib/fonts";
import "@/app/proto/listing/proto.css";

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
    <div className={`${protoFontVariables} proto-stage v-classic min-h-svh`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="page-gutter flex items-center justify-between gap-5 border-b border-border py-4">
        <Link href="/" aria-label="Creekside Lodge home" className="inline-flex shrink-0">
          <CreeksideWordmark />
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Main
        </Link>
      </header>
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
      <footer className="stay-page-footer bg-footer pb-[calc(4.5rem_+_max(0.75rem,env(safe-area-inset-bottom)))] text-footer-foreground lg:pb-0">
        <div className="page-gutter mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-x-6 gap-y-1 lg:py-4">
          <p className="eyebrow">Canmore Creekside Lodge</p>
          <nav aria-label="Other stays" className="ml-auto">
            <ul className="flex flex-wrap items-center gap-x-3 text-xs">
              {stayOptions.filter(({ value }) => value !== option.value).map(({ value, name }, index) => (
                <li key={value} className="flex items-center gap-3">
                  {index > 0 && <span aria-hidden="true" className="text-footer-foreground/50">|</span>}
                  <Link href={`/stays/${value}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                    {value === "full-house" ? "The Full House" : name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
