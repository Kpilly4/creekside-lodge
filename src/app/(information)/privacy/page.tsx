import type { Metadata } from "next";
import { InformationContent } from "@/components/layouts/InformationContent";
import { PolicyArticle } from "@/components/sections/PolicyArticle";

export const metadata: Metadata = {
  title: "Privacy Policy | Creekside Lodge",
  description: "How Creekside Lodge collects, uses and protects the information you share when you enquire or book.",
};

// Adapted from https://canmoreholidayrental.com/privacy/
const sections = [
  {
    heading: "What we collect",
    body: "We receive the contact details, reservation details and messages you share. Our booking and payment providers handle card payments. Website services may collect IP addresses, device details and browsing activity.",
  },
  {
    heading: "How we use information",
    body: "We use it to answer questions, manage stays, send confirmations and service messages, improve the site, prevent fraud and meet legal obligations. We send marketing messages with your consent.",
  },
  {
    heading: "Cookies",
    body: "Cookies may support site functions, preferences and usage measurement. Your browser lets you manage cookies.",
  },
  {
    heading: "Who receives information",
    body: "We do not sell personal information. We share what is needed with booking, payment, hosting and property service providers. Disclosure may also occur for legal or safety reasons or during a business transfer.",
  },
  {
    heading: "Retention and security",
    body: "We use reasonable safeguards and keep information for service, recordkeeping and legal needs. We delete or anonymize it when those needs end.",
  },
  {
    heading: "Your choices",
    body: "Subject to applicable Canadian privacy law, you can ask to see, correct or delete your information. We may verify your identity first.",
  },
  {
    heading: "Other sites and children",
    body: "Linked services apply their own privacy policies. If a child under 13 shares personal information with us, please ask us to remove it.",
  },
  {
    heading: "Policy updates",
    body: "We post revisions on this page.",
  },
];

export default function PrivacyPage() {
  return (
    <InformationContent>
      <PolicyArticle
        title="Privacy Policy"
        introduction="This policy explains how Creekside Lodge handles personal information when you visit this site, get in touch or book a stay."
        sections={sections}
      />
    </InformationContent>
  );
}
