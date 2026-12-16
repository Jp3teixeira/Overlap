import type { MetadataRoute } from "next";

// App instalável no ecrã principal (6.2). Sem service worker: o Overlap é só online.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Overlap",
    short_name: "Overlap",
    description:
      "Biblioteca de exercícios e planeamento de treinos para treinadores de futebol de formação.",
    lang: "pt-PT",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F6F6",
    theme_color: "#0D5C63",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
