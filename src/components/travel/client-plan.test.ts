import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Owner rule: the client-facing Tour & Travel page shows the price total only.
// Itemized costs, bus unit prices, the management fee, and the price math live in the team workspace.
const clientPage = readFileSync(`${process.cwd()}/src/components/travel/client-plan.tsx`, "utf8");
const teamCalculator = readFileSync(`${process.cwd()}/src/components/team/team-travel-calculator.tsx`, "utf8");

describe("halaman klien Tour & Travel hanya menampilkan harga total", () => {
  it("tidak menampilkan rincian perhitungan harga", () => {
    expect(clientPage).not.toContain("Rincian perhitungan");
    expect(clientPage).not.toContain("Rincian biaya");
    expect(clientPage).not.toContain("Lampiran biaya");
  });

  it("tidak menampilkan daftar biaya per item, harga bus, atau persentase fee", () => {
    expect(clientPage).not.toContain("plan.costs.map");
    expect(clientPage).not.toContain("lineTotal(");
    expect(clientPage).not.toContain("busTotal(");
    expect(clientPage).not.toContain("feePercent");
  });

  it("tetap menampilkan total tiap paket langsung", () => {
    expect(clientPage).toContain("rp(t.total)");
    expect(clientPage).toContain("Total {plan.pax} pax");
    expect(clientPage).toContain("rp(t.perPax)");
  });

  it("tetap menampilkan catatan harga perkiraan", () => {
    expect(clientPage).toContain("plan.notes.map");
    expect(clientPage).toContain("Harga final menunggu konfirmasi vendor");
  });

  it("perhitungan detail tetap ada di ruang kerja tim", () => {
    expect(teamCalculator).toContain("Rincian harga dasar");
    expect(teamCalculator).toContain("Mark up");
    expect(teamCalculator).toContain("Keuntungan");
    expect(teamCalculator).toContain("Penggajian tim tour leader");
    expect(teamCalculator).toContain("lineTotal(");
  });
});
