import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NextSpan · Carport Quoter",
    short_name: "NextSpan",
    description:
      "Design, engineer, manufacture, and install premium carports — customer portal and quoting.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0c0f12",
    theme_color: "#0c0f12",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icons/nextspan-mark.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
