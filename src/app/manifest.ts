import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Arrakis Arena",
    short_name: "Arrakis",
    description: "Learn French and a dozen board and logic games, Dune style. Works offline.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#140a05",
    theme_color: "#140a05",
    categories: ["education", "games"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Learn French", short_name: "French", url: "/french", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
