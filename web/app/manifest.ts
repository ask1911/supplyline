import type { MetadataRoute } from "next";

/** Lets people add the patient app to their home screen (needed on iPhone for notifications). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Supplyline",
    short_name: "Supplyline",
    description: "Check your medications for shortages, in plain language.",
    start_url: "/patient",
    scope: "/",
    display: "standalone",
    background_color: "#f5f3ee",
    theme_color: "#0b6b4a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
