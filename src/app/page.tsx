import type { Metadata } from "next";
import { LodgeHome } from "@/components/sections/LodgeHome";
import { JsonLd, lodgeSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Canmore Creekside Lodge",
};

export default function Home() {
  return (
    <>
      <JsonLd data={lodgeSchema()} />
      <a href="#main" className="skip-link">Skip to content</a>
      <LodgeHome />
    </>
  );
}
