import type { Metadata } from "next";
import { Classic } from "@/app/proto/listing/Classic";
import { protoFontVariables } from "@/lib/fonts";
import "./proto/listing/proto.css";

export const metadata: Metadata = {
  title: "Canmore Creekside Lodge",
  description: "Stay beside the creek near Canmore’s Main Street. Book a suite or the full five-bedroom lodge.",
};

export default function Home() {
  return (
    <div className={protoFontVariables}>
      <a href="#main" className="skip-link">Skip to content</a>
      <Classic />
    </div>
  );
}
