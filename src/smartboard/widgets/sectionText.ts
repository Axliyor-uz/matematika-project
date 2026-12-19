import type { PolygonType } from "../geometry/section";
import { fill } from "../i18n/context";
import type { BoardDictionary } from "../i18n";

/** "Regular hexagon", "Isosceles triangle" … in the board's language. */
export function polygonName(t: BoardDictionary, type: PolygonType): string {
  const s = t.section;
  const n = type.sides;
  let name: string;
  if (n === 3) name = s[type.variant as "equilateral" | "isosceles" | "right" | "scalene"] ?? s.triangle;
  else if (n === 4) name = type.variant === "quadrilateral" ? s.quadrilateral : (s[type.variant as "square" | "rectangle" | "rhombus" | "parallelogram" | "trapezoid"] ?? s.quadrilateral);
  else {
    const base = n === 5 ? s.pentagon : n === 6 ? s.hexagon : fill(s.polygon, { n });
    name = fill(type.variant === "regular" ? s.regular : s.irregular, { name: base.toLowerCase() });
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
}
