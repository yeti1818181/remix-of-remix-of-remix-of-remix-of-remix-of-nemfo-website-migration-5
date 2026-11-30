import { CircleCheck } from 'lucide-react';
import type { ClientPackage } from '@/lib/client-package';
import { teamCurrency } from '@/lib/team-workspace';

export default function ClientPackageView({ value }: { value: ClientPackage }) {
  return <div className="mt-6 min-w-0">
    <header className="border-b border-border pb-8">
      <p className="text-sm text-muted-foreground">Disiapkan untuk {value.client}</p>
      <h2 className="mt-2 break-words text-3xl font-semibold sm:text-4xl">{value.name}</h2>
      <p className="mt-3 text-sm text-muted-foreground">{value.pax} peserta</p>
      <p className="mt-6 text-sm font-medium">Total harga paket</p>
      <p className="mt-1 break-words text-3xl font-semibold text-primary">{teamCurrency(value.total)}</p>
    </header>
    <section className="py-8">
      <h3 className="text-xl font-semibold">Layanan & fasilitas termasuk</h3>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {value.facilities.map((facility, index) => <li key={index} className="flex min-w-0 items-start gap-3 border-b border-border pb-4"><CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" /><span className="min-w-0 whitespace-pre-line break-words text-sm leading-6">{facility}</span></li>)}
      </ul>
    </section>
  </div>;
}