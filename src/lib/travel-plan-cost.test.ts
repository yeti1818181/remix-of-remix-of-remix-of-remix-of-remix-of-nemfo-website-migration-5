import { describe, expect, it } from "vitest";
import { busesNeeded, planForPax, planWithCrew, crewPayroll, crewLine, scaledQty, teamPackageCost, packageContents, packagePayment, packageTotal, planTotals, roundDp, type TravelPlan } from "./travel-plan-cost";
import { findTravelPlan } from "./travel-plan-access.server";

describe("travel plan totals", () => {
  it("150 pax needs 3 regular 59-seat buses and 4 legrest 40-seat buses", () => {
    expect(busesNeeded(150, 59)).toBe(3);
    expect(busesNeeded(150, 40)).toBe(4);
  });
  it("adds bus cost only to bus options and applies the fee", () => {
    const plan = { pax: 10, feePercent: 10, costs: [{ item: "a", detail: "", qty: 10, unit: "pax", price: 100 }],
      buses: [{ id: "b", name: "Bus", capacity: 59, buses: 1, pricePerBusPerDay: 500, days: 2 }] } as unknown as TravelPlan;
    const [noBus, bus] = planTotals(plan);
    expect(noBus?.total).toBe(1100);
    expect(bus?.total).toBe(2200);
    expect(bus?.perPax).toBe(220);
  });
  it("package adds its bus and extras", () => {
    const plan = { pax: 10, feePercent: 10, costs: [{ item: "a", detail: "", qty: 10, unit: "pax", price: 100 }],
      buses: [{ id: "b", name: "Bus", capacity: 59, buses: 1, pricePerBusPerDay: 500, days: 2 }] } as unknown as TravelPlan;
    const pkg = { id: "p", name: "", tagline: "", busId: "b", perks: [], extras: [{ item: "x", detail: "", qty: 1, unit: "", price: 1000 }] };
    expect(packageTotal(plan, pkg).total).toBe(3300);
    expect(packageTotal(plan, { ...pkg, busId: null, extras: [] }).total).toBe(1100);
  });
});

describe("package inclusions follow their priced scope", () => {
  const plan = findTravelPlan("171819");
  it.each(["hemat", "nyaman", "premium"])("%s includes exactly its base and extra priced lines", id => {
    if (!plan) throw new Error("Missing travel plan");
    const pkg = plan.packages.find(p => p.id === id);
    if (!pkg) throw new Error("Missing package");
    const contents = packageContents(plan, pkg);
    expect(contents.included).toEqual([...plan.costs, ...pkg.extras]);
    const subtotal = contents.included.reduce((sum, line) => sum + line.qty * line.price, 0)
      + (contents.bus ? contents.bus.buses * contents.bus.days * contents.bus.pricePerBusPerDay : 0);
    expect(packageTotal(plan, pkg).total).toBe(Math.round(subtotal * 1.1));
  });
  it("keeps transport and documentation differences explicit", () => {
    if (!plan) throw new Error("Missing travel plan");
    const [hemat, nyaman, premium] = plan.packages;
    if (!hemat || !nyaman || !premium) throw new Error("Missing tiers");
    expect(packageContents(plan, hemat).bus).toBeNull();
    expect(packageContents(plan, nyaman).bus?.buses).toBe(3);
    expect(packageContents(plan, premium).bus?.buses).toBe(4);
    expect(packageContents(plan, hemat).included.some(line => line.item.startsWith("Dokumentasi"))).toBe(false);
    expect(packageContents(plan, nyaman).included.find(line => line.item === "Dokumentasi foto")?.price).toBe(4_500_000);
    expect(packageContents(plan, premium).included.find(line => line.item === "Dokumentasi foto & video")?.price).toBe(9_000_000);
    expect(packageContents(plan, premium).excluded).toEqual([]);
  });
});

describe("payment terms on the client plan", () => {
  const plan = findTravelPlan("171819");
  it("takes 30% of the package total as DP, rounded up to the nearest Rp 10.000", () => {
    if (!plan) throw new Error("Missing travel plan");
    const hemat = plan.packages.find(p => p.id === "hemat");
    const premium = plan.packages.find(p => p.id === "premium");
    if (!hemat || !premium) throw new Error("Missing package");
    const h = packagePayment(plan, hemat);
    expect(h.total).toBe(356_345_000);
    expect(h.dp).toBe(106_910_000);
    expect(h.balance).toBe(249_435_000);
    const p = packagePayment(plan, premium);
    expect(p.total).toBe(474_320_000);
    expect(p.dp).toBe(142_300_000);
    expect(p.balance).toBe(332_020_000);
  });
  it("keeps DP plus balance equal to the package total", () => {
    if (!plan) throw new Error("Missing travel plan");
    for (const pkg of plan.packages) {
      const pay = packagePayment(plan, pkg);
      expect(pay.dp + pay.balance).toBe(pay.total);
      expect(pay.dp).toBeGreaterThanOrEqual(Math.round(pay.total * 0.3));
    }
  });
  it("holds the rundown until DP: terms carry 30%, H-7, and a rundown note", () => {
    if (!plan) throw new Error("Missing travel plan");
    expect(plan.payment?.dpPercent).toBe(30);
    expect(plan.payment?.balanceDue).toBe("H-7 sebelum keberangkatan");
    expect(plan.payment?.rundownNote).toContain("setelah uang muka (DP) diterima");
  });
  it("leaves a small plan's DP exact instead of rounding it up", () => {
    expect(roundDp(303)).toBe(303);
    expect(roundDp(1_000_001)).toBe(1_010_000);
    const tiny = { pax: 10, feePercent: 0, costs: [{ item: "a", detail: "", qty: 10, unit: "pax", price: 101 }],
      buses: [], packages: [] } as unknown as TravelPlan;
    const pay = packagePayment(tiny, { id: "p", name: "", tagline: "", busId: null, perks: [], extras: [] });
    expect(pay.total).toBe(1010);
    expect(pay.dp).toBe(303);
    expect(pay.balance).toBe(707);
  });
});

describe("team calculator recalculates a client plan for another participant count", () => {
  const plan = findTravelPlan("171819");
  const qty = (p: TravelPlan, item: string) => p.costs.find(l => l.item.startsWith(item))?.qty;
  it("the original 150 participants give exactly the totals the client sees", () => {
    if (!plan) throw new Error("Missing travel plan");
    const same = planForPax(plan, 150);
    for (const pkg of plan.packages) {
      const scaled = same.packages.find(p => p.id === pkg.id);
      if (!scaled) throw new Error("Missing package");
      expect(packageTotal(same, scaled).total).toBe(packageTotal(plan, pkg).total);
    }
  });
  it("100 participants need 53 rooms for 2 nights, 25 jeeps, 2 regular and 3 legrest buses", () => {
    if (!plan) throw new Error("Missing travel plan");
    const p = planForPax(plan, 100);
    expect(qty(p, "Penginapan")).toBe(106);
    expect(qty(p, "Offroad")).toBe(25);
    expect(qty(p, "Rafting")).toBe(100);
    expect(qty(p, "MC")).toBe(1);
    expect(p.buses.map(b => b.buses)).toEqual([2, 3]);
    expect(p.packages.find(k => k.id === "premium")?.extras.find(l => l.unit === "pcs")?.qty).toBe(100);
  });
  it("fewer participants than single rooms get one room each", () => {
    expect(scaledQty({ item: "", detail: "", qty: 0, unit: "", price: 0, scale: { per: "room", singles: 6, nights: 2 } }, 4)).toBe(8);
  });
  it("client price = base price + markup, markup is the profit, and DP + balance = bill", () => {
    const mini = { pax: 10, feePercent: 10, costs: [{ item: "a", detail: "", qty: 10, unit: "pax", price: 100 }], buses: [], payment: { dpPercent: 30, balanceDue: "", rundownNote: "" } } as unknown as TravelPlan;
    const pkg = { id: "p", name: "", tagline: "", busId: null, perks: [], extras: [] };
    expect(teamPackageCost(mini, pkg, 20)).toMatchObject({ base: 1000, profit: 200, bill: 1200, perPax: 120, dp: 360, balance: 840 });
  });
});

describe("tour leader team pay", () => {
  const plan = findTravelPlan("171819");
  it("default daily pay is Rp 250.000", () => {
    if (!plan) throw new Error("Missing travel plan");
    expect(crewLine(plan)?.crew?.dailyRate).toBe(250_000);
  });
  it("150 participants have 6 tour leaders", () => {
    if (!plan) throw new Error("Missing travel plan");
    expect(plan.pax).toBe(150);
    expect(crewLine(plan)?.crew?.people).toBe(6);
  });
  it("6 leaders × 3 days × Rp 250.000 = Rp 4.500.000, Rp 750.000 each", () => {
    expect(crewPayroll({ people: 6, days: 3, dailyRate: 250_000 })).toMatchObject({ total: 4_500_000, perPerson: 750_000 });
  });
  it("preserves the Rp 6.000.000 client budget and counts Rp 1.500.000 as profit beyond markup", () => {
    if (!plan) throw new Error("Missing travel plan");
    const line = crewLine(plan);
    if (!line?.crew) throw new Error("Missing tour leader line");
    expect(line.qty * line.price).toBe(6_000_000);
    const same = planWithCrew(plan, line.crew);
    for (const pkg of plan.packages) {
      const result = teamPackageCost(same, pkg, 10);
      expect(result.bill).toBe(packageTotal(plan, pkg).total);
      expect(result.crewMargin).toBe(1_500_000);
      expect(result.profit).toBe(result.markup + 1_500_000);
      expect(result.profit).toBe(result.bill - result.base);
    }
  });
  it("one more tour leader adds Rp 750.000 to actual cost, reducing profit without changing client bill", () => {
    if (!plan) throw new Error("Missing travel plan");
    const pkg = plan.packages[0];
    if (!pkg) throw new Error("Missing package");
    const before = teamPackageCost(plan, pkg, 10);
    const after = teamPackageCost(planWithCrew(plan, { people: 7, days: 3, dailyRate: 250_000 }), pkg, 10);
    expect(before.base).toBe(before.vendor + before.payroll);
    expect(before.payroll).toBe(4_500_000);
    expect(after.payroll).toBe(5_250_000);
    expect(after.vendor).toBe(before.vendor);
    expect(after.base - before.base).toBe(750_000);
    expect(after.bill).toBe(before.bill);
    expect(after.dp).toBe(before.dp);
    expect(after.profit).toBe(before.profit - 750_000);
    expect(after.profit).toBe(after.bill - after.base);
  });
  it("payroll exceeding the quoted budget reduces profit and can create a loss", () => {
    if (!plan) throw new Error("Missing travel plan");
    const pkg = plan.packages[0];
    if (!pkg) throw new Error("Missing package");
    const result = teamPackageCost(planWithCrew(plan, { people: 6, days: 3, dailyRate: 500_000 }), pkg, 0);
    expect(result.crewMargin).toBe(-3_000_000);
    expect(result.profit).toBe(-3_000_000);
  });
});
