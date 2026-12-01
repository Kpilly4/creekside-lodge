import type { Metadata } from "next";
import Link from "next/link";
import { InformationContent } from "@/components/layouts/InformationContent";
import { PolicyArticle } from "@/components/sections/PolicyArticle";

export const metadata: Metadata = { title: "Terms of Service | Creekside Lodge" };

// Adapted from https://canmoreholidayrental.com/terms/
const sections = [
  {
    heading: "Website use",
    body: "Use this site lawfully. Do not disrupt its operation, interfere with other visitors, or attempt to access restricted systems.",
  },
  {
    heading: "Reservations",
    body: "Property information may change. Rates, taxes, fees and availability can change until confirmation. Your booking terms specify the applicable cancellation rules, refunds and house rules. If you book through another platform, its terms may also apply. Provide accurate reservation details and take responsibility for your group's conduct during the stay.",
  },
  {
    heading: "Website content",
    body: "We own or license the site's text, images and branding. Ask for written permission before reproducing or distributing them.",
  },
  {
    heading: "Availability and liability",
    body: "We provide the site as available, without warranties about its operation or the accuracy of its content. To the extent the law allows, we exclude liability for indirect, incidental and consequential losses related to the site's use.",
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

export default function TermsPage() {
  return (
    <InformationContent>
      <PolicyArticle
        title="Terms of Service"
        introduction={<>These terms apply when you use the Creekside Lodge website, along with our <Link href="/privacy" className="text-foreground underline underline-offset-4">Privacy Policy</Link>.</>}
        sections={sections}
      />
    </InformationContent>
  );
}
