import { createFileRoute } from "@tanstack/react-router";
import { NempoShell } from "@/components/nempo-shell";

export const Route = createFileRoute("/tour-travel")({
  head: () => ({ meta: [
    { title: "Tour and Travel | Nempo Garut" },
    { name: "description", content: "Konsultasikan private trip, perjalanan rombongan, gathering, dan custom trip bersama Nempo. Tujuan, jadwal, fasilitas, dan biaya disesuaikan dengan kebutuhan." },
    { property: "og:title", content: "Tour and Travel | Nempo Garut" },
    { property: "og:description", content: "Rencanakan perjalanan keluarga, komunitas, atau tim bersama Nempo melalui konsultasi WhatsApp." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: NempoShell,
});