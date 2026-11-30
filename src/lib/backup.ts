import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
// Falls back to plain string while the database schema is still empty (tables not migrated yet).
type TableName = [keyof Tables] extends [never] ? string : keyof Tables;

/** Every table in the database. Adding a table to the database without listing it here fails the type check. */
export const BACKUP_TABLES = [
  "banners",
  "berita",
  "community_applications",
  "digital_services",
  "event_tickets",
  "events",
  "influencers",
  "kamus_sunda",
  "kuliner",
  "lomba_pendaftaran",
  "media_archive",
  "page_content",
  "partners",
  "partnership_proposals",
  "penginapan",
  "perlombaan",
  "portfolio_events",
  "price_list",
  "promo_banners",
  "site_settings",
  "talents",
  "team_people",
  "team_private_details",
  "team_tasks",
  "team_kpis",
  "team_documents",
  "team_messages",
  "team_events",
  "team_payroll",
  "team_certificates",
  "team_base_prices",
  "team_client_packages",
  "team_worksheet_settings",
  "transportasi",
  "vouchers",
  "wisata",
  "yearbook_photo_submissions",
] as const satisfies readonly TableName[];

// Authentication grants and recursive worksheet snapshot history are deliberately never exported.
type MissingTables = Exclude<keyof Tables, (typeof BACKUP_TABLES)[number] | "user_roles" | "admin_allowlist" | "profiles" | "team_members" | "team_access_roles" | "team_worksheet_backups">;
// Compile-time guard: errors when a database table is missing from BACKUP_TABLES.
const _allTablesCovered: [MissingTables] extends [never] ? true : MissingTables = true;
void _allTablesCovered;

export type BackupTable = (typeof BACKUP_TABLES)[number];

/** Parent records are restored before their dependent records. */
export const RESTORE_TABLES: BackupTable[] = [
  "events",
  "team_people",
  "kuliner",
  ...BACKUP_TABLES.filter((table) => table !== "events" && table !== "team_people" && table !== "kuliner"),
];

export const BACKUP_FORMAT = "nempo-backup";
export const BACKUP_VERSION = 1;
export const BACKUP_PAGE_SIZE = 1000;

export type BackupTableResult = {
  rows: Record<string, unknown>[];
  expected: number | null;
  error?: string;
};

export type BackupFile = {
  format: typeof BACKUP_FORMAT;
  version: number;
  createdAt: string;
  summary: {
    tables: number;
    totalRows: number;
    complete: boolean;
    counts: Record<string, number>;
    problems: string[];
  };
  data: Record<string, Record<string, unknown>[]>;
  /** Site design (colours, fonts, styles) as of this backup. */
  design?: { files: Record<string, string> };
};

/** Order column for stable pagination. */
export function orderColumn(table: BackupTable): string {
  return table === "site_settings" || table === "page_content" ? "key" : "id";
}

/** Reads every page until a short page is returned, so no table is cut off at the page limit. */
export async function fetchAllRows(
  fetchPage: (from: number, to: number) => Promise<Record<string, unknown>[]>,
  pageSize = BACKUP_PAGE_SIZE,
): Promise<Record<string, unknown>[]> {
  const all: Record<string, unknown>[] = [];
  for (let from = 0; ; from += pageSize) {
    const page = await fetchPage(from, from + pageSize - 1);
    all.push(...page);
    if (page.length < pageSize) return all;
  }
}

export function buildBackupFile(
  results: Record<BackupTable, BackupTableResult>,
  createdAt: Date = new Date(),
  designFiles?: Record<string, string>,
): BackupFile {
  const data: BackupFile["data"] = {};
  const counts: Record<string, number> = {};
  const problems: string[] = [];
  let totalRows = 0;

  for (const table of BACKUP_TABLES) {
    const r = results[table];
    if (!r) {
      problems.push(`${table}: tidak terbaca`);
      data[table] = [];
      counts[table] = 0;
      continue;
    }
    data[table] = r.rows;
    counts[table] = r.rows.length;
    totalRows += r.rows.length;
    if (r.error) problems.push(`${table}: ${r.error}`);
    else if (r.expected !== null && r.expected !== r.rows.length)
      problems.push(`${table}: ${r.rows.length} dari ${r.expected} baris`);
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: createdAt.toISOString(),
    summary: { tables: BACKUP_TABLES.length, totalRows, complete: problems.length === 0, counts, problems },
    data,
    ...(designFiles ? { design: { files: designFiles } } : {}),
  };
}

/** Validates the portable backup format and returns only known content-table rows. */
export function parseBackupData(value: unknown): Record<BackupTable, Record<string, unknown>[]> {
  if (!value || typeof value !== "object") throw new Error("File backup tidak dikenali.");
  const candidate = value as { format?: unknown; version?: unknown; data?: unknown };
  if (candidate.format !== BACKUP_FORMAT || candidate.version !== BACKUP_VERSION) {
    throw new Error("Format atau versi backup tidak cocok. Gunakan file yang diunduh dari admin Nempo.");
  }
  if (!candidate.data || typeof candidate.data !== "object" || Array.isArray(candidate.data)) {
    throw new Error("Isi data backup tidak ditemukan.");
  }
  const source = candidate.data as Record<string, unknown>;
  const data = {} as Record<BackupTable, Record<string, unknown>[]>;
  for (const table of BACKUP_TABLES) {
    const rows = source[table];
    if (rows === undefined) { data[table] = []; continue; }
    if (!Array.isArray(rows) || rows.some((row) => !row || typeof row !== "object" || Array.isArray(row))) {
      throw new Error(`Data ${table} tidak valid.`);
    }
    data[table] = rows as Record<string, unknown>[];
  }
  return data;
}

export function countBackupRows(data: Record<BackupTable, Record<string, unknown>[]>): number {
  return BACKUP_TABLES.reduce((sum, table) => sum + data[table].length, 0);
}

export function backupFileName(date: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `nempo-organizer-backup-${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}.json`;
}
