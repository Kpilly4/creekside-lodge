import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { InformationContent } from "@/components/layouts/InformationContent";
import { lodgeContact } from "@/lib/content/contact";

export const metadata: Metadata = { title: "Contact | Creekside Lodge" };

export default function ContactPage() {
  return (
    <InformationContent>
      <h1 className="mb-8 text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05] md:mb-12">Contact</h1>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
        <dl>
          <div className="border-t border-border py-5 md:py-7">
            <dt className="eyebrow mb-2 text-muted-foreground">Email</dt>
            <dd className="text-lg">
              <a href={`mailto:${lodgeContact.email}`} className="wrap-anywhere underline-offset-4 hover:underline">{lodgeContact.email}</a>
            </dd>
          </div>
          <div className="border-t border-border py-5 md:py-7">
            <dt className="eyebrow mb-2 text-muted-foreground">Guest services</dt>
            <dd className="text-lg">
              <a href={lodgeContact.guestServices.href} className="underline-offset-4 hover:underline">{lodgeContact.guestServices.label}</a>
            </dd>
          </div>
        </dl>
        <ContactForm />
      </div>
    </InformationContent>
  );
}
