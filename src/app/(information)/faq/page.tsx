import type { Metadata } from "next";
import { InformationContent } from "@/components/layouts/InformationContent";
import { PolicyArticle } from "@/components/sections/PolicyArticle";
import { JsonLd } from "@/lib/structured-data";
import { faqs } from "./content";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Creekside Lodge",
  description: "Answers to common questions about staying at Creekside Lodge in Canmore: suites, check-in, parking, pets, the hot tub and booking.",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function FaqPage() {
  return (
    <InformationContent className="sentence-headings">
      <JsonLd data={faqSchema} />
      <PolicyArticle
        title="Frequently asked questions"
        introduction="The things guests most often ask before they book a stay at the lodge."
        sections={faqs.map(({ question, answer, body }) => ({ heading: question, body: body ?? answer }))}
      />
    </InformationContent>
  );
}
