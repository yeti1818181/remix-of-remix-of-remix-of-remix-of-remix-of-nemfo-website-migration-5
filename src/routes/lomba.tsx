import { createFileRoute } from "@tanstack/react-router";
import { NempoShell } from "@/components/nempo-shell";

export const Route = createFileRoute("/lomba")({
  head: () => ({
    meta: [
      { title: "Lomba Pasanggiri Jaipong — Coming Soon 2027 | Nempo" },
      {
        name: "description",
        content:
          "Lomba Pasanggiri Jaipong — Coming Soon 2027. Juara 1 tiap kategori menjadi Duta Pasar Seni. Pendaftaran belum dibuka.",
      },
      { property: "og:title", content: "Lomba Pasanggiri Jaipong — Coming Soon 2027 | Nempo" },
      {
        property: "og:description",
        content: "Lomba Pasanggiri Jaipong — Coming Soon 2027. Juara 1 tiap kategori menjadi Duta Pasar Seni. Pendaftaran belum dibuka.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Source+Sans+3:wght@300;400;600;700&display=swap",
      },
    ],
  }),
  component: NempoShell,
});
