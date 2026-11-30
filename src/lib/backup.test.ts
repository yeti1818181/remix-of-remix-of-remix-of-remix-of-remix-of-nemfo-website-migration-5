import { describe, expect, it } from "vitest";
import { BACKUP_TABLES, RESTORE_TABLES, backupFileName, buildBackupFile, countBackupRows, fetchAllRows, orderColumn, parseBackupData, type BackupTable, type BackupTableResult } from "./backup";

const empty = () =>
  Object.fromEntries(BACKUP_TABLES.map((t) => [t, { rows: [], expected: 0 }])) as unknown as Record<BackupTable, BackupTableResult>;

describe("backup", () => {
  it("covers all 37 content tables including team workspace records", () => {
    expect(BACKUP_TABLES).toHaveLength(37);
    expect(new Set(BACKUP_TABLES).size).toBe(37);
    expect(BACKUP_TABLES).toContain("team_worksheet_settings");
    expect(BACKUP_TABLES).toContain("team_client_packages");
    expect(BACKUP_TABLES).toContain("team_base_prices");
    expect(BACKUP_TABLES).toContain("team_payroll");
    expect(BACKUP_TABLES).toContain("team_certificates");
    expect(BACKUP_TABLES).toContain("media_archive");
    expect(BACKUP_TABLES).toContain("yearbook_photo_submissions");
    expect(BACKUP_TABLES).toContain("partnership_proposals");
    expect(BACKUP_TABLES).toContain("portfolio_events");

  });

  it("reads past the 1000-row page limit", async () => {
    const source = Array.from({ length: 2500 }, (_, i) => ({ id: i + 1 }));
    const rows = await fetchAllRows(async (from, to) => source.slice(from, to + 1), 1000);
    expect(rows).toHaveLength(2500);
    expect(rows[2499]).toEqual({ id: 2500 });
  });

  it("marks backup complete only when every table matches its count", () => {
    const ok = empty();
    ok.wisata = { rows: [{ id: 1 }, { id: 2 }], expected: 2 };
    const file = buildBackupFile(ok);
    expect(file.summary.complete).toBe(true);
    expect(file.summary.totalRows).toBe(2);
    expect(Object.keys(file.data)).toHaveLength(37);

    const partial = empty();
    partial.kuliner = { rows: [{ id: 1 }], expected: 3 };
    expect(buildBackupFile(partial).summary.complete).toBe(false);

    const failed = empty();
    failed.events = { rows: [], expected: null, error: "gagal" };
    expect(buildBackupFile(failed).summary.problems).toEqual(["events: gagal"]);
  });

  it("includes the site design when given", () => {
    const file = buildBackupFile(empty(), new Date(), { "src/styles.css": ":root{--primary:red}" });
    expect(file.design?.files["src/styles.css"]).toBe(":root{--primary:red}");
  });

  it("names the file with date and time", () => {
    expect(backupFileName(new Date(2026, 9, 31, 20, 5))).toBe("nempo-organizer-backup-2026-10-31-2005.json");
  });

  it("uses key-based tables correctly and restores parent records first", () => {
    expect(orderColumn("page_content")).toBe("key");
    expect(orderColumn("site_settings")).toBe("key");
    expect(RESTORE_TABLES.indexOf("events")).toBeLessThan(RESTORE_TABLES.indexOf("event_tickets"));
    expect(RESTORE_TABLES.indexOf("team_people")).toBeLessThan(RESTORE_TABLES.indexOf("team_tasks"));
    expect(new Set(RESTORE_TABLES)).toEqual(new Set(BACKUP_TABLES));
  });

  it("accepts only the portable Nempo backup and counts known rows", () => {
    const file = buildBackupFile(empty());
    file.data.events = [{ id: 1, title: "Acara" }];
    const parsed = parseBackupData(JSON.parse(JSON.stringify(file)));
    expect(parsed.events).toEqual([{ id: 1, title: "Acara" }]);
    expect(countBackupRows(parsed)).toBe(1);
    expect(() => parseBackupData({ format: "lain", version: 1, data: {} })).toThrow("Format atau versi backup tidak cocok");
  });

  it("preserves custom categories and empty base prices through backup and restore", () => {
    const results = empty();
    results.team_base_prices = { expected: 2, rows: [
      { id: 'custom', category: 'Kategori sendiri', item: 'Konsumsi tambahan', price: 10_000, unit: 'per pax' },
      { id: 'empty', category: 'Kategori sendiri', item: 'Belum ditentukan', price: null, unit: '' },
    ] };
    const backup = buildBackupFile(results);
    expect(backup.summary.complete).toBe(true);
    expect(parseBackupData(JSON.parse(JSON.stringify(backup))).team_base_prices).toEqual(results.team_base_prices.rows);
  });
});
