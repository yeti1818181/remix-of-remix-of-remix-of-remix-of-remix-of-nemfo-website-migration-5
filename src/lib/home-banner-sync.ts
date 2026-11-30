/** Admin row from the banners table; only filled fields override a built-in slide. */
export type BannerRow = {
  builtin_key?: string | null; title?: string | null; subtitle?: string | null; description?: string | null;
  btn_text?: string | null; link?: string | null; image?: string | null; accent?: string | null;
  category?: string | null; active?: boolean | null; sort_order?: number | null;
};

const TEXT_KEYS = ['title', 'subtitle', 'description', 'btn_text', 'link', 'image', 'accent', 'category'] as const;

/**
 * Applies admin edits to the built-in Beranda slides: a row with the slide's key can
 * hide it, reorder it or replace its text, link and image. Rows without a key that
 * have an image become extra slides. Without rows the built-in order is kept.
 */
export function applyBannerRows<T extends object>(
  builtins: { key: string; slide: T }[],
  rows: BannerRow[],
  makeExtra: (row: BannerRow) => T,
): T[] {
  const byKey = new Map(rows.filter(r => r.builtin_key).map(r => [r.builtin_key as string, r]));
  const out: { order: number; idx: number; slide: T }[] = [];
  builtins.forEach(({ key, slide }, idx) => {
    const row = byKey.get(key);
    if (!row) return void out.push({ order: idx, idx, slide });
    if (row.active === false) return;
    const merged: Record<string, unknown> = { ...(slide as Record<string, unknown>) };
    for (const k of TEXT_KEYS) {
      const v = row[k];
      if (typeof v === 'string' && v.trim() && k in slide) merged[k] = v.trim();
    }
    out.push({ order: row.sort_order ?? idx, idx, slide: merged as T });
  });
  rows.filter(r => !r.builtin_key && r.active !== false && r.image?.trim()).forEach((row, i) => {
    out.push({ order: row.sort_order ?? 1000 + i, idx: 1000 + i, slide: makeExtra(row) });
  });
  return out.sort((a, b) => a.order - b.order || a.idx - b.idx).map(o => o.slide);
}
