// Halaman situs yang isinya bisa diubah dari admin "Isi Halaman".
// Kunci = nama file di src/data. Yang sudah punya menu admin sendiri tidak dimasukkan.
import { supabase } from "@/integrations/supabase/client";
import { applyOverride } from "@/lib/page-content";

const loaders = import.meta.glob(["/src/data/*.ts", "!/src/data/*.test.ts"]);
const SKIP = new Set(["event-portfolio", "event-seed", "media-archive", "main-nav-items", "bottom-nav-items", "notifications", "client-access", "event-location"]);

export const PAGE_CONTENT_KEYS = Object.keys(loaders)
  .map((p) => p.split("/").pop()!.replace(/\.ts$/, ""))
  .filter((k) => !SKIP.has(k))
  .sort();

export function pageContentLabel(key: string): string {
  return key.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export async function loadPageModule(key: string): Promise<Record<string, unknown> | null> {
  const load = loaders[`/src/data/${key}.ts`];
  return load ? ((await load()) as Record<string, unknown>) : null;
}

/** Ambil isian admin dan tulis ke data bawaan. True kalau ada yang berubah. */
export async function applyPageContentFromDb(): Promise<boolean> {
  const { data, error } = await supabase.from("page_content").select("key, data");
  if (error || !data?.length) return false;
  let changed = 0;
  for (const row of data) {
    if (!PAGE_CONTENT_KEYS.includes(row.key)) continue;
    const mod = await loadPageModule(row.key);
    if (mod) changed += applyOverride(mod, row.data);
  }
  return changed > 0;
}
