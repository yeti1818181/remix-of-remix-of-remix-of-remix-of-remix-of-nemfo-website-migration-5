import { describe, expect, it } from "vitest";
import { applyOverride, extractEditable } from "./page-content";

describe("page content", () => {
  it("extracts only text, numbers and switches", () => {
    expect(extractEditable({ a: "x", f: () => 1, n: [1, { b: true }] })).toEqual({ a: "x", n: [1, { b: true }] });
  });
  it("applies matching values in place", () => {
    const data = { title: "Lama", price: 100, items: [{ name: "A" }] };
    expect(applyOverride(data, { title: "Baru", items: [{ name: "B" }] })).toBe(2);
    expect(data).toEqual({ title: "Baru", price: 100, items: [{ name: "B" }] });
  });
  it("ignores wrong types, unknown keys and extra items", () => {
    const data = { price: 100, items: ["a"] };
    expect(applyOverride(data, { price: "gratis", other: "x", items: ["a", "b"] })).toBe(0);
    expect(data).toEqual({ price: 100, items: ["a"] });
  });
});
