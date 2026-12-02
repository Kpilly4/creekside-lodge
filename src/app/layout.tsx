import type { Metadata, Viewport } from "next";
import { photos } from "@/lib/content/photography";
import { fontVariables } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const shareImage = {
  url: photos.aerialCreek.src,
  width: photos.aerialCreek.width,
  height: photos.aerialCreek.height,
  alt: photos.aerialCreek.alt,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Canmore Creekside Lodge",
  description: "Stay beside the creek near Canmore’s Main Street. Book a suite or the full five-bedroom lodge.",
  openGraph: {
    type: "website",
    siteName: "Canmore Creekside Lodge",
    locale: "en_CA",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", images: [shareImage] },
};

// Matches the page background so the mobile browser chrome blends in.
export const viewport: Viewport = { themeColor: "#f5f3ed" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-CA" className={fontVariables}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
