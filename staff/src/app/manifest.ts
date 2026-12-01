import type { MetadataRoute } from "next";

// What lets staff install the portal as an app ("Install app" in the sidebar and in the phone's More menu, see components/shell/InstallButton.tsx).
// The app opens at "/", the Today screen (or the sign-in page when the session has ended). The icons are the mountain mark of the owner's logo on a
// darker navy than the public website's app, so the two are easy to tell apart on a home screen. `proxy.ts` leaves the manifest and the icons
// outside the sign-in check: the browser fetches them without a session and would otherwise find the sign-in page instead.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jebel Bright Staff Portal",
    short_name: "JB Staff",
    description: "Requests, bookings, payments and the website in one place.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#101a3a",
    theme_color: "#101a3a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
