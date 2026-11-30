import { describe, expect, it } from "vitest";
import { findTravelPlan } from "./travel-plan-access.server";
import { packageTotal, packageSummaryLines, summaryRowCount } from "./travel-plan-cost";

const plan = findTravelPlan("171819");

describe("client travel plan package card balance", () => {
  it("every card fills the same number of summary rows", () => {
    if (!plan) throw new Error("Expected client plan");
    const rows = summaryRowCount(plan);
    expect(rows).toBe(7);
    for (const pkg of plan.packages) {
      expect(packageSummaryLines(plan, pkg).length).toBeLessThanOrEqual(rows);
    }
  });
  it("the shared lines sit at the same position in every card", () => {
    if (!plan) throw new Error("Expected client plan");
    const shared = [
      "Hotel 2 malam + sarapan, rafting & offroad",
      "Makan siang, gala dinner, MC & hiburan",
      "Backdrop, photobooth & tour leader 3 hari",
    ];
    for (const pkg of plan.packages) {
      expect(packageSummaryLines(plan, pkg).slice(1, 4)).toEqual(shared);
    }
  });
});

describe("optional client agendas", () => {
  for (const id of ["awarding", "talent-show", "workshop-budaya", "refleksi-tim"]) {
    it(`${id} is optional, not a default package inclusion`, () => {
      const agenda = plan?.agendaOptions?.find(option => option.id === id);
      expect(agenda?.includedByDefault).toBe(false);
    });
  }
  it("creative support stays separate from the two documentation bonuses", () => {
    expect(plan?.creativeBenefits?.map(benefit => benefit.id)).toEqual(["website-acara", "konsep-perusahaan", "rekap-acara"]);
    expect(plan?.bonus?.map(bonus => bonus.id)).toEqual(["dokumentasi-digital", "live-report"]);
  });
  it("agenda suggestions do not add costs to existing packages", () => {
    if (!plan) throw new Error("Expected client plan");
    const withoutOptions = { ...plan, agendaOptions: [], creativeBenefits: [] };
    for (const pkg of plan.packages) {
      expect(packageTotal(plan, pkg).total).toBe(packageTotal(withoutOptions, pkg).total);
    }
  });
});

describe("client travel plan documentation bonus", () => {
  it("offers the digital documentation link bonus", () => {
    const bonus = plan?.bonus?.find(b => b.id === "dokumentasi-digital");
    expect(bonus?.title).toContain("tautan");
    expect(bonus?.description).toContain("halaman website");
  });
  it("offers the same-day live report bonus", () => {
    const bonus = plan?.bonus?.find(b => b.id === "live-report");
    expect(bonus?.title).toContain("hari yang sama");
    expect(bonus?.description).toContain("meliput");
  });
});

describe("client travel plan entertainment and MC choices", () => {
  it("lists the four entertainment choices", () => {
    expect(plan?.entertainment?.map(o => o.name)).toEqual(["Bajidoran + penari", "Akustik", "Full band", "Dangdut"]);
  });
  it("lists five MC formations using pria and wanita", () => {
    expect(plan?.mcOptions?.map(o => o.name)).toEqual(["Pria 2", "Pria 1 + Wanita 1", "Wanita 2", "Pria 1", "Wanita 1"]);
    for (const option of plan?.mcOptions ?? []) {
      expect(option.name).not.toMatch(/cowok|cewek|perempuan|laki/i);
    }
  });
});
