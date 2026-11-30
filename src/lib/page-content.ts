// Isi halaman situs yang bisa diubah admin tanpa kode (tabel page_content).
// Hanya nilai teks, angka, dan ya/tidak yang sudah ada yang bisa diganti;
// bentuk data (jumlah item, gambar bawaan, fungsi) tetap dari kode.

export type Leaf = string | number | boolean;
export type Editable = Leaf | Editable[] | { [k: string]: Editable };

/** Salinan data yang hanya berisi bagian yang bisa diedit; null kalau tidak ada. */
export function extractEditable(value: unknown, depth = 0): Editable | null {
  if (depth > 8) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    const out = value.map((v) => extractEditable(v, depth + 1));
    return out.some((v) => v !== null) ? (out.map((v) => (v === null ? "" : v)) as Editable[]) : null;
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, Editable> = {};
    for (const [k, v] of Object.entries(value)) {
      const e = extractEditable(v, depth + 1);
      if (e !== null) out[k] = e;
    }
    return Object.keys(out).length ? out : null;
  }
  return null;
}

/** Tulis nilai baru ke data bawaan di tempat. Hanya mengganti nilai yang tipenya sama. Mengembalikan jumlah nilai yang berubah. */
export function applyOverride(target: unknown, override: unknown, depth = 0): number {
  if (depth > 8 || !target || typeof target !== "object" || !override || typeof override !== "object") return 0;
  let changed = 0;
  const t = target as Record<string, unknown>;
  for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
    if (Array.isArray(target) && !(Number(k) < (target as unknown[]).length)) continue;
    if (!Array.isArray(target) && !Object.prototype.hasOwnProperty.call(t, k)) continue;
    const cur = t[k];
    if (cur !== null && typeof cur === "object") changed += applyOverride(cur, v, depth + 1);
    else if (typeof cur === typeof v && cur !== v && (typeof v === "string" || typeof v === "number" || typeof v === "boolean")) {
      try {
        t[k] = v;
        changed++;
      } catch {
        // nilai tunggal di tingkat atas modul tidak bisa diganti
      }
    }
  }
  return changed;
}
