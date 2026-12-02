import type { Metadata } from "next";
import { PhotoGallery } from "@/components/sections/PhotoGallery";
import { galleryPhotos } from "./content";
import "./gallery.css";

export const metadata: Metadata = {
  title: "Gallery | Creekside Lodge",
  description: "Explore Creekside Lodge in Canmore: the bedrooms, gathering spaces, rooftop terrace and grounds beside the creek.",
};

export default function GalleryPage() {
  return (
    <>
      <h1 className="sr-only">Creekside Lodge Gallery</h1>
      <PhotoGallery photos={galleryPhotos} />
    </>
  );
}
