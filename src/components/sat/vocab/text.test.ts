import { describe, expect, it } from "vitest";
import uz from "@/i18n/dictionaries/uz";
import { fill, longDay, whenDue } from "./text";

const L = uz.teacher.sat.vocab;
const today = "2026-12-28";

describe("the texts of the vocabulary", () => {
  it("puts values in as they are", () => {
    expect(fill("{n} / {total}", { n: 3, total: 25 })).toBe("3 / 25");
    expect(fill("“{typed}”", { typed: "$& {n}" })).toBe("“$& {n}”");
  });

  it("writes a day in Uzbek", () => {
    expect(longDay("uz", "2026-12-30", today)).toBe("30-dekabr");
    expect(longDay("uz", "2027-01-26", today)).toBe("2027-yil 26-yanvar");
  });

  it("says when a review comes", () => {
    expect(["2026-12-20", "2026-12-29", "2027-01-04"].map((day) => whenDue(L, day, today))).toEqual(["bugun", "ertaga", "7 kundan keyin"]);
  });
});
