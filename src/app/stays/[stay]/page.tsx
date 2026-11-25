import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Check } from "lucide-react";
import { BookingReserveButton } from "@/components/forms/booking/BookingControls";
import { BookingProvider } from "@/components/forms/booking/BookingProvider";
import { CreeksideWordmark } from "@/components/layouts/ListingBrand";
import { stayOptions } from "@/lib/content/stays";
import { protoFontVariables } from "@/lib/fonts";
import "@/app/proto/listing/proto.css";

type StayPageProps = { params: Promise<{ stay: string }> };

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

  return (
    <div className={`${protoFontVariables} proto-stage v-classic min-h-svh`}>
      <header className="page-gutter flex items-center justify-between gap-5 border-b border-border py-5">
        <Link href="/" aria-label="Creekside Lodge home" className="inline-flex shrink-0">
          <CreeksideWordmark />
        </Link>
        <Link href="/" className="inline-flex items-center gap-2 py-3 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Main
        </Link>
      </header>
      <main className="page-gutter mx-auto max-w-[100rem] py-12 md:py-20">
        <p className="eyebrow text-primary">Canmore · Alberta</p>
        <h1 className="mt-3 text-[clamp(2.75rem,6vw,5rem)] leading-tight">{option.name}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">{option.description}</p>
        <Image src={option.photo.src} alt={option.photo.alt} width={option.photo.width} height={option.photo.height} sizes="(min-width: 1440px) 1280px, 90vw" priority className="mt-10 aspect-[4/3] w-full object-cover md:aspect-[16/9]" />
        <section aria-labelledby="stay-details-heading" className="mt-12 grid gap-10 md:grid-cols-[1.5fr_1fr] md:gap-16">
          <div>
            <h2 id="stay-details-heading" className="text-3xl">Your Stay</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {option.amenities.map((amenity) => <li key={amenity} className="flex gap-3 text-base leading-7"><Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#008000]" />{amenity}</li>)}
            </ul>
            {option.accessNote && <p className="mt-8 border-t border-border pt-5 text-xs italic leading-5 text-muted-foreground">* {option.accessNote}</p>}
          </div>
          <div>
            <dl className="grid grid-cols-3 gap-4 text-[var(--stay-highlight)]">
              {[
                { label: "Rooms", value: option.stats.rooms },
                { label: "Baths", value: option.stats.baths },
                { label: "People", value: option.stats.guests },
              ].map(({ label, value }) => <div key={label} className="flex flex-col gap-2"><dt className="order-2 text-xs uppercase tracking-wide">{label}</dt><dd className="display text-4xl">{value}</dd></div>)}
            </dl>
            <BookingProvider initialStay={option.value}>
              <BookingReserveButton stay={option.value} className="classic-button mt-8 h-12 w-full font-normal shadow-none">
                Check Availability <CalendarDays aria-hidden="true" className="size-4" />
              </BookingReserveButton>
            </BookingProvider>
          </div>
        </section>
        {option.gallery.length > 0 && <section aria-label={`${option.name} photographs`} className="mt-16 grid gap-5 sm:grid-cols-2">
          {option.gallery.map((photo) => <Image key={photo.src} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 640px) 45vw, 90vw" className="aspect-[4/3] w-full object-cover" />)}
        </section>}
        <nav aria-label="Other stays" className="mt-16 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-6">
          {stayOptions.filter(({ value }) => value !== option.value).map(({ value, name }) => <Link key={value} href={`/stays/${value}`} className="py-2 text-sm text-primary underline underline-offset-8">View {name}</Link>)}
        </nav>
      </main>
      <footer className="page-gutter bg-footer py-8 text-footer-foreground"><p className="eyebrow">Canmore Creekside Lodge</p></footer>
    </div>
  );
}
