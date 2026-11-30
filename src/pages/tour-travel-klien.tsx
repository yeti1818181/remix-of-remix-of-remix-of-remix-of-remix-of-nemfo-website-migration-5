import { ArrowLeft } from "lucide-react";
import { Layout } from "@/components/layout";
import { Link } from "@/lib/wouter";
import { ClientPlan } from "@/components/travel/client-plan";

export default function TourTravelClientPage() {
  return <Layout>
    <main className="travel-page bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8"><Link href="/tour-travel" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"><ArrowLeft className="size-4" />Tour and Travel</Link></div>
      <ClientPlan />
    </main>
  </Layout>;
}
