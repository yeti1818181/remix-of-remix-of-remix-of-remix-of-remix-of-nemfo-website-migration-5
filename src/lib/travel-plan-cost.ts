/** Shared, browser-safe shapes and math for locked client travel plans. */
/** How a line's quantity follows the number of participants; lines without it are fixed. */
export type CostScale = { per: "pax" } | { per: "group"; size: number } | { per: "room"; singles: number; nights: number };
/** Actual tour leader pay, separate from the cost line's quoted budget. */
export type CrewPay = { people: number; days: number; dailyRate: number };
export type CostLine = { item: string; detail: string; qty: number; unit: string; price: number; scale?: CostScale; crew?: CrewPay };
export type BusOption = { id: string; name: string; capacity: number; buses: number; pricePerBusPerDay: number; days: number };
export type TravelPackage = { id: string; name: string; tagline: string; busId: string | null; recommended?: boolean; extras: CostLine[]; perks: string[] };
export type TravelBonus = { id: string; title: string; description: string; detail: string };
export type PlanOption = { id: string; name: string; description: string };
export type TravelAgenda = PlanOption & { timing: string; requirements: string; includedByDefault: false };
export type PaymentTerms = { dpPercent: number; balanceDue: string; rundownNote: string };
export type TravelPlan = {
  client: string; title: string; dates: string; pax: number; status: string;
  itinerary: { day: string; items: string[] }[];
  rooms: string; extraActivities: string[]; souvenir: string;
  concepts: { name: string; mood: string; description: string; highlights: string[] }[]; packages: TravelPackage[]; advantages: string[];
  bonus?: TravelBonus[];
  creativeBenefits?: TravelBonus[];
  agendaOptions?: TravelAgenda[];
  payment?: PaymentTerms;
  entertainment?: PlanOption[];
  mcOptions?: PlanOption[];
  costs: CostLine[]; feePercent: number; buses: BusOption[]; notes: string[];
};

export const lineTotal = (l: CostLine) => l.qty * l.price;
export const busesNeeded = (pax: number, capacity: number) => Math.ceil(pax / capacity);
export const busTotal = (b: BusOption) => b.buses * b.pricePerBusPerDay * b.days;

/** Read inclusion details from the same priced lines used by packageTotal. */
export function packageContents(plan: TravelPlan, pkg: TravelPackage) {
  const bus = plan.buses.find(b => b.id === pkg.busId);
  const included = [...plan.costs, ...pkg.extras];
  const hasDocumentation = pkg.extras.some(line => line.item.startsWith("Dokumentasi"));
  const otherExtras = Array.from(new Map(plan.packages.flatMap(p => p.extras).map(line => [line.item, line])).values());
  const excluded = otherExtras.filter(line => !pkg.extras.some(extra => extra.item === line.item)
    && !(hasDocumentation && line.item.startsWith("Dokumentasi")));
  return { included, excluded, bus: bus ?? null };
}

/** Total without bus, and with each bus option; EO fee applies to every subtotal. */
export function planTotals(plan: TravelPlan) {
  const withFee = (n: number) => Math.round(n * (1 + plan.feePercent / 100));
  const base = plan.costs.reduce((s, l) => s + lineTotal(l), 0);
  const options = [{ id: "tanpa-bus", label: "Tanpa bus", subtotal: base }, ...plan.buses.map(b => ({ id: b.id, label: `Dengan ${b.name}`, subtotal: base + busTotal(b) }))];
  return options.map(o => ({ ...o, total: withFee(o.subtotal), perPax: Math.round(withFee(o.subtotal) / plan.pax) }));
}

/** Package total = base costs + chosen bus + package extras, plus the EO fee. */
export function packageTotal(plan: TravelPlan, pkg: TravelPackage) {
  const bus = plan.buses.find(b => b.id === pkg.busId);
  const subtotal = plan.costs.reduce((s, l) => s + lineTotal(l), 0) + (bus ? busTotal(bus) : 0) + pkg.extras.reduce((s, l) => s + lineTotal(l), 0);
  const total = Math.round(subtotal * (1 + plan.feePercent / 100));
  const base = plan.costs.reduce((s, l) => s + lineTotal(l), 0);
  return { total, perPax: Math.round(total / plan.pax), base, bus: bus ? busTotal(bus) : 0, busName: bus?.name ?? null, fee: total - subtotal };
}

/** DP figures are rounded up to a clean Rp 10.000 above a million; smaller plans stay exact. */
export function roundDp(n: number) {
  return n >= 1_000_000 ? Math.ceil(n / 10_000) * 10_000 : Math.round(n);
}

/** DP, balance, and per-pax DP for one package, from the terms carried by the plan. */
export function packagePayment(plan: TravelPlan, pkg: TravelPackage) {
  const t = packageTotal(plan, pkg);
  const percent = plan.payment?.dpPercent ?? 30;
  const dp = roundDp(t.total * percent / 100);
  return { ...t, dpPercent: percent, dp, balance: t.total - dp, dpPerPax: Math.round(dp / plan.pax) };
}

/** Summary lines every package card shows before listing that package's own extras. */
export function packageSummaryLines(plan: TravelPlan, pkg: TravelPackage): string[] {
  const bus = plan.buses.find(b => b.id === pkg.busId);
  return [
    bus ? `${bus.buses} ${bus.name.toLowerCase()} · ${bus.capacity} kursi/bus` : "Tanpa bus · transport diatur klien",
    "Hotel 2 malam + sarapan, rafting & offroad",
    "Makan siang, gala dinner, MC & hiburan",
    "Backdrop, photobooth & tour leader 3 hari",
    ...pkg.extras.map(line => line.item),
  ];
}

/** Rows each card fills so the same line sits at the same height in every card. */
export function summaryRowCount(plan: TravelPlan): number {
  return Math.max(...plan.packages.map(p => packageSummaryLines(plan, p).length));
}

/** Quantity of one line for a given participant count. */
export function scaledQty(line: CostLine, pax: number): number {
  const s = line.scale;
  if (!s) return line.qty;
  if (s.per === "pax") return pax;
  if (s.per === "group") return Math.ceil(pax / s.size);
  const singles = Math.min(s.singles, pax);
  return (singles + Math.ceil((pax - singles) / 2)) * s.nights;
}

/** The same plan recalculated for another participant count: scaled lines, bus count, and package extras. */
export function planForPax(plan: TravelPlan, pax: number): TravelPlan {
  const count = Math.max(1, Math.floor(pax) || 1);
  const rescale = (line: CostLine): CostLine => ({ ...line, qty: scaledQty(line, count) });
  return {
    ...plan,
    pax: count,
    costs: plan.costs.map(rescale),
    buses: plan.buses.map(b => ({ ...b, buses: busesNeeded(count, b.capacity) })),
    packages: plan.packages.map(p => ({ ...p, extras: p.extras.map(rescale) })),
  };
}

/** Internal actual costs and profit; payroll edits do not rewrite the quoted client budget. */
export function teamPackageCost(plan: TravelPlan, pkg: TravelPackage, markupPercent: number) {
  const pay = packagePayment({ ...plan, feePercent: markupPercent }, pkg);
  const quotedBase = pay.total - pay.fee;
  const crewCosts = [...plan.costs, ...pkg.extras].filter(l => l.crew);
  const crewBudget = crewCosts.reduce((sum, l) => sum + lineTotal(l), 0);
  const payroll = crewCosts.reduce((sum, l) => sum + (l.crew ? crewPayroll(l.crew).total : 0), 0);
  const vendor = quotedBase - crewBudget;
  const base = vendor + payroll;
  const crewMargin = crewBudget - payroll;
  const profit = pay.fee + crewMargin;
  return { base, quotedBase, vendor, crewBudget, crewMargin, payroll, markup: pay.fee, profit, profitShare: pay.total > 0 ? (profit / pay.total) * 100 : 0, bill: pay.total, perPax: pay.perPax, profitPerPax: Math.round(profit / plan.pax), dpPercent: pay.dpPercent, dp: pay.dp, balance: pay.balance };
}

/** Tour leader team pay: people × days × daily pay; per person is days × daily pay. */
export function crewPayroll(crew: CrewPay) {
  const people = Math.max(0, Math.floor(crew.people) || 0);
  const days = Math.max(0, Math.floor(crew.days) || 0);
  const dailyRate = Math.max(0, crew.dailyRate || 0);
  return { people, days, dailyRate, perPerson: days * dailyRate, total: people * days * dailyRate };
}

/** The plan's tour leader line, if it has one. */
export const crewLine = (plan: TravelPlan) => plan.costs.find(l => l.crew) ?? null;

/** Update actual payroll only; preserve the client's quoted tour leader budget. */
export function planWithCrew(plan: TravelPlan, crew: CrewPay): TravelPlan {
  const pay = crewPayroll(crew);
  const update = (l: CostLine): CostLine => l.crew ? { ...l, crew: { people: pay.people, days: pay.days, dailyRate: pay.dailyRate } } : l;
  return { ...plan, costs: plan.costs.map(update), packages: plan.packages.map(pkg => ({ ...pkg, extras: pkg.extras.map(update) })) };
}
