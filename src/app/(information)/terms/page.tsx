import type { Metadata } from "next";
import Link from "next/link";
import { InformationContent } from "@/components/layouts/InformationContent";
import { PolicyArticle } from "@/components/sections/PolicyArticle";
import { getCancellationSections } from "@/lib/creekside/cancellation-policy";

export const metadata: Metadata = {
  title: "Terms of Service and Cancellation Policy | Creekside Lodge",
  description: "The terms for using the Creekside Lodge website and the cancellation policy for direct bookings.",
};
export const revalidate = 3600;

// Adapted from https://canmoreholidayrental.com/terms/
const sections = [
  {
    heading: "Website use",
    body: "Use this site lawfully. Do not disrupt its operation, interfere with other visitors, or attempt to access restricted systems.",
  },
  {
    heading: "Reservations",
    body: "Property information may change. Rates, taxes, fees and availability can change until confirmation. Your booking terms specify the applicable cancellation rules, refunds and house rules. If you book through another platform, its terms may also apply. Provide accurate reservation details and take responsibility for your group’s conduct during the stay.",
  },
  {
    heading: "Website content",
    body: "We own or license the site’s text, images and branding. Ask for written permission before reproducing or distributing them.",
  },
  {
    heading: "Availability and liability",
    body: "We provide the site as available, without warranties about its operation or the accuracy of its content. To the extent the law allows, we exclude liability for indirect, incidental and consequential losses related to the site’s use.",
  },
  {
    heading: "Third-party services",
    body: "Booking platforms, payment processors and other linked services have their own terms and are responsible for their services.",
  },
  {
    heading: "Governing law and updates",
    body: "Alberta law and applicable Canadian federal law govern these terms. If we post updated terms, continued use of the site indicates acceptance.",
  },
];

export default async function TermsPage() {
  const cancellationSections = await getCancellationSections().catch(() => [{
    heading: "Cancellation terms at checkout",
    body: "We couldn’t load the current policy. You can see the cancellation terms for your dates at checkout. If you’ve already booked, check your reservation confirmation.",
  }]);

  return (
    <InformationContent>
      <PolicyArticle
        title="Terms of Service"
        introduction={<>These terms apply when you use the Creekside Lodge website, along with our <Link href="/privacy" className="text-foreground underline underline-offset-4">Privacy Policy</Link>.</>}
        sections={sections}
      >
        <section aria-labelledby="cancellations" className="border-t border-border pt-8">
          <h2 id="cancellations" className="scroll-mt-6 text-3xl">Cancellation Policy</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
            These cancellation terms apply to direct bookings with Creekside Lodge. If you booked through another site, check your reservation confirmation for the terms that apply.
          </p>
          {cancellationSections.map(({ heading, body }) => (
            <div key={heading} className="mt-5">
              <h3 className="mb-2 text-xl text-foreground!">{heading}</h3>
              <p className="text-lg leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </section>
      </PolicyArticle>
    </InformationContent>
  );
}
