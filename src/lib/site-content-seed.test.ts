import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { eventPortfolioItems } from "@/data/event-portfolio";

const manualRestore = readFileSync(
  `${process.cwd()}/database/restore-after-remix.sql`,
  "utf8",
);

describe("pemulihan konten bawaan setelah remix", () => {
  it("memuat setiap acara bawaan di pemulihan manual", () => {
    for (const item of eventPortfolioItems) {
      expect(manualRestore).toContain(`'${item.id}'`);
    }
  });

  it("tidak menimpa acara yang sudah diubah admin", () => {
    expect(manualRestore).toContain("on conflict (slug) do nothing;");
  });
});
