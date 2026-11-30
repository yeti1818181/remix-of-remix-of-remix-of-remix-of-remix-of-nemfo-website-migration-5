export const TEAM_UPLOAD_LIMIT = 10 * 1024 * 1024;
export const TEAM_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

export function validateTeamFile(file: { size: number; type: string }) {
  if (!TEAM_FILE_TYPES.includes(file.type)) throw new Error('Format file tidak didukung.');
  if (file.size === 0 || file.size > TEAM_UPLOAD_LIMIT) throw new Error('Ukuran file harus di antara 1 byte dan 10 MB.');
}
export function kpiProgress(actual: number, target: number) {
  return target > 0 && actual >= 0 ? Math.round(actual / target * 100) : 0;
}
export function payrollNet(base: number, allowance: number, deduction: number) {
  if ([base, allowance, deduction].some(value => !Number.isFinite(value) || value < 0) || deduction > base + allowance) throw new Error('Nilai penggajian tidak valid.');
  return base + allowance - deduction;
}
export const TEAM_STATUS_LABELS: Record<string, string> = { todo: 'Belum mulai', doing: 'Dikerjakan', done: 'Selesai', low: 'Rendah', normal: 'Normal', high: 'Tinggi', active: 'Aktif', inactive: 'Nonaktif', pending: 'Belum dibayar', paid: 'Sudah dibayar' };

export function teamDate(value: unknown, withTime = false) {
  if (!value) return '—';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', ...(withTime ? { timeStyle: 'short' as const } : {}), timeZone: 'Asia/Jakarta' }).format(date);
}
export function teamCurrency(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }

/** Personal rooms hold one participant; sharing is a participant count, not rooms. */
export function packageParticipantCount(personalRooms: number, sharingParticipants: number) {
  const count = (value: number) => Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  return Math.min(2000, Math.max(1, count(personalRooms) + count(sharingParticipants)));
}

/** Tour leader headcount and working days used by per-person-per-day rows. */
export type CrewCount = { people: number; days: number };
export const TEAM_CREW_DEFAULT: CrewCount = { people: 6, days: 3 };

export type BusCount = { buses: number; days: number };
export const TEAM_BUS_DEFAULT: BusCount = { buses: 3, days: 3 };
export function isPerBusPerDayUnit(unit: string) {
  return /\b(bus|bis)\b/i.test(unit) && /\b(hari|day)\b/i.test(unit);
}
export function busCount(value?: Partial<BusCount>): BusCount {
  const normalize = (input: number | undefined, fallback: number, max: number) => typeof input === 'number' && Number.isFinite(input) && input > 0 ? Math.min(max, Math.floor(input)) : fallback;
  return { buses: normalize(value?.buses, TEAM_BUS_DEFAULT.buses, 200), days: normalize(value?.days, TEAM_BUS_DEFAULT.days, 60) };
}

/** Pay quoted for one person for one day, e.g. a tour leader. */
export function isPerPersonPerDayUnit(unit: string) {
  return /\borang\b/i.test(unit) && /\bhari\b/i.test(unit);
}

export function isPerPaxUnit(unit: string) {
  return !isPerPersonPerDayUnit(unit) && /\b(pax|orang)\b/i.test(unit);
}

/** Falls back to the standing team numbers when a value is blank or unusable. */
export function crewCount(value: Partial<CrewCount> | undefined): CrewCount {
  const people = typeof value?.people === 'number' && Number.isFinite(value.people) && value.people > 0 ? Math.floor(value.people) : TEAM_CREW_DEFAULT.people;
  const days = typeof value?.days === 'number' && Number.isFinite(value.days) && value.days > 0 ? Math.floor(value.days) : TEAM_CREW_DEFAULT.days;
  return { people, days };
}

export function basePriceSubtotal(price: number | null, unit: string, pax: number, crew?: Partial<CrewCount>, bus?: Partial<BusCount>) {
  if (price === null || !Number.isFinite(price) || price < 0) return null;
  if (isPerBusPerDayUnit(unit)) {
    const { buses, days } = busCount(bus);
    return price * buses * days;
  }
  const count = Number.isFinite(pax) && pax > 0 ? Math.floor(pax) : 1;
  if (isPerPersonPerDayUnit(unit)) {
    const { people, days } = crewCount(crew);
    return price * people * days;
  }
  return isPerPaxUnit(unit) ? price * count : price;
}

/** Short note under a row's total explaining how that row was multiplied. */
export function basePriceMultiplierLabel(unit: string, pax: number, crew?: Partial<CrewCount>, bus?: Partial<BusCount>) {
  if (isPerBusPerDayUnit(unit)) {
    const { buses, days } = busCount(bus);
    return `${buses} bus × ${days} hari`;
  }
  if (isPerPersonPerDayUnit(unit)) {
    const { people, days } = crewCount(crew);
    return `${people} orang × ${days} hari`;
  }
  if (isPerPaxUnit(unit)) return `× ${pax} pax`;
  return null;
}

export function isEntertainmentItem(category: string, item: string) {
  return /hiburan/i.test(category) || /^(band|bajidor etnik|dangdut|akustik)$/i.test(item.trim());
}

/** Decoration rows are alternatives: a package picks one of them, never all. */
export function isDecorationItem(category: string, item: string) {
  return /dekorasi/i.test(category) || /dekorasi/i.test(item);
}

export const TEAM_MC_FORMATIONS = [
  { id: 'pria-2', name: 'Pria 2', men: 2, women: 0 },
  { id: 'pria-wanita', name: 'Pria 1 + Wanita 1', men: 1, women: 1 },
  { id: 'wanita-2', name: 'Wanita 2', men: 0, women: 2 },
  { id: 'pria-1', name: 'Pria 1', men: 1, women: 0 },
  { id: 'wanita-1', name: 'Wanita 1', men: 0, women: 1 },
];
export type McCount = { men: number; women: number };
export function mcPeople(mc: McCount) {
  const count = (value: number) => Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  return count(mc.men) + count(mc.women);
}
export function isMcItem(item: string) {
  return /\bmc\b|master\s+of\s+ceremon(?:y|ies)|pembawa acara/i.test(item);
}
export function basePriceRowSubtotal(
  row: { item?: string; price: number | null; unit: string },
  pax: number,
  crew?: Partial<CrewCount>,
  mc: McCount = { men: 1, women: 0 },
  bus?: Partial<BusCount>,
) {
  if (isMcItem(row.item ?? '')) {
    if (row.price === null || !Number.isFinite(Number(row.price)) || Number(row.price) < 0) return null;
    return Number(row.price) * mcPeople(mc);
  }
  return basePriceSubtotal(row.price === null ? null : Number(row.price), row.unit, pax, crew, bus);
}

export function selectedBasePriceTotal(
  rows: { id: string; item?: string; price: number | null; unit: string }[],
  selectedIds: Set<string>,
  pax: number,
  crew?: Partial<CrewCount>,
  mc?: McCount,
  bus?: Partial<BusCount>,
) {
  return rows.reduce((sum, row) => {
    if (!selectedIds.has(row.id)) return sum;
    return sum + (basePriceRowSubtotal(row, pax, crew, mc, bus) ?? 0);
  }, 0);
}

export function applyMarkup(amount: number | null, markupPercent: number) {
  if (amount === null || !Number.isFinite(amount) || amount < 0) return null;
  const pct = Number.isFinite(markupPercent) && markupPercent >= 0 ? markupPercent : 0;
  return Math.round(amount * (1 + pct / 100));
}