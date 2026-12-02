import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/forms/ContactForm";
import { InformationContent } from "@/components/layouts/InformationContent";
import { lodgeContact } from "@/lib/content/contact";

export const metadata: Metadata = {
  title: "Contact | Creekside Lodge",
  description: "Ask a question about Creekside Lodge in Canmore or a stay you’re planning. Send a message, email or call.",
};

const detailLink = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

export default function ContactPage() {
  return (
    <InformationContent>
      <div className="grid gap-x-10 gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-[auto_1fr] lg:gap-x-16">
        <header className="md:col-start-2">
          <p className="eyebrow text-primary">Get in touch</p>
          <h1 className="mt-2 text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05]">Contact</h1>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-muted-foreground">
            Have a question about the lodge, or about a stay you’re planning? Send us a note, or reach us directly by email or phone.
          </p>
          <p className="mt-3 max-w-[52ch] text-lg leading-relaxed text-muted-foreground">
            Wondering about check-in times, parking or pets? You may find the answer in our{" "}
            <Link href="/faq" className="text-foreground underline underline-offset-4">frequently asked questions</Link>.
          </p>
        </header>
        <div className="relative aspect-[3/2] md:col-start-1 md:row-span-2 md:row-start-1 md:aspect-auto md:min-h-[32rem]">
          <Image
            src="/gallery/red-chair-by-the-water.webp"
            alt="A red chair beside the creek beneath tall spruce trees"
            fill
            sizes="(min-width: 768px) 42vw, 100vw"
            fetchPriority="high"
            loading="eager"
            className="rounded-(--subtle-radius) object-cover object-[42%_60%]"
          />
        </div>
        <div className="md:col-start-2">
          <dl className="mb-6 flex flex-wrap gap-x-10 border-y border-border py-2">
            <div className="py-3">
              <dt className="eyebrow text-muted-foreground">Email</dt>
              <dd className="text-lg">
                <a href={`mailto:${lodgeContact.email}`} className={`${detailLink} wrap-anywhere`}>{lodgeContact.email}</a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="eyebrow text-muted-foreground">Phone</dt>
              <dd className="text-lg">
                <a href={lodgeContact.guestServices.href} className={detailLink}>{lodgeContact.guestServices.label}</a>
              </dd>
            </div>
          </dl>
          <ContactForm />
        </div>
      </div>
    </InformationContent>
  );
}
