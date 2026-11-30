import { createFileRoute } from "@tanstack/react-router";
import { NempoShell } from "@/components/nempo-shell";

export const Route = createFileRoute("/tour-travel/klien")({
  head: () => ({ meta: [
    { title: "Proposal Klien Tour and Travel | Nempo Garut" },
    { name: "description", content: "Halaman rencana perjalanan dan harga khusus klien Nempo. Masukkan kode akses dari tim Nempo." },
    { property: "og:title", content: "Proposal Klien Tour and Travel | Nempo Garut" },
    { property: "og:description", content: "Rencana perjalanan dan simulasi harga khusus klien, dibuka dengan kode akses." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: NempoShell,
});
