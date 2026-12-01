import type { MetadataRoute } from "next";
import { agency } from "@/content/agency";

// What lets a visitor install the website as an app ("Install Jebel app" pill, see components/site/InstallApp.tsx). The app opens at "/",
// which sends the visitor to their language. The icons are the mountain mark of the owner's logo on the brand navy (public/icons); the
// "maskable" one keeps the mark inside the safe area that Android may crop to a circle.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: agency.name,
    short_name: "Jebel Bright",
    description: "Umrah, Hajj, flights, visas, hotels and tours from Addis Ababa.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1f2f63",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
