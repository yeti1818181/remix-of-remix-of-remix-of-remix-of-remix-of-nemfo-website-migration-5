import { describe, expect, it } from "vitest";
import { jeepGarut, jeepSellPrice } from "./jeep-garut";

describe("harga jual jeep", () => {
  it("selalu lebih tinggi dari harga vendor", () => {
    for (const t of [...jeepGarut.trips, ...jeepGarut.addons]) expect(jeepSellPrice(t.vendor)).toBeGreaterThan(t.vendor);
  });
  it("naik 20% lalu dibulatkan ke atas ke Rp 5.000", () => {
    expect(jeepSellPrice(170000)).toBe(205000);
    expect(jeepSellPrice(150000)).toBe(180000);
    expect(jeepSellPrice(15000)).toBe(20000);
  });
});

import { jeepBookingEstimate } from "./jeep-garut";
describe("jeepBookingEstimate", () => {
  it("rute 180rb × 5 + snack 20rb × 5 + fotografer 720rb", () => {
    expect(jeepBookingEstimate({ trip: "Gunung Guntur", people: 5, addons: ["Snack", "Fotografer"] })).toBe(180000 * 5 + 20000 * 5 + 720000);
  });
  it("0 saat peserta kosong", () => {
    expect(jeepBookingEstimate({ trip: "Gunung Guntur", people: 0, addons: [] })).toBe(0);
  });
  it("Curug Cihanyawar 3 orang + snack + fotografer = Rp 1.470.000", () => {
    expect(jeepBookingEstimate({ trip: "Curug Cihanyawar", people: 3, addons: ["Snack", "Fotografer"] })).toBe(1470000);
  });
});

import { jeepTripSlug, jeepTripFromSlug } from "./jeep-garut";
describe("tautan rute dari Beranda", () => {
  it("setiap rute bisa dibuka lagi dari potongan alamatnya", () => {
    for (const t of jeepGarut.trips) expect(jeepTripFromSlug(jeepTripSlug(t.name))).toBe(t.name);
    expect(jeepTripSlug("Curug Cihanyawar")).toBe("curug-cihanyawar");
  });
  it("alamat tak dikenal diabaikan", () => {
    expect(jeepTripFromSlug("bromo")).toBeNull();
    expect(jeepTripFromSlug(null)).toBeNull();
  });
});
