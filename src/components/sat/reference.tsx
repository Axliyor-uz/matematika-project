"use client";

import { XIcon } from "@phosphor-icons/react";
import { MathText } from "./math-text";

/*
 * Standard formulas grouped by topic, written for this app. The facts are
 * ordinary mathematics; the selection and layout are our own.
 */
const groups: { title: string; items: [string, string][] }[] = [
  {
    title: "Lines",
    items: [
      ["Slope", "$m = \\dfrac{y_2 - y_1}{x_2 - x_1}$"],
      ["Slope-intercept", "$y = mx + b$"],
      ["Point-slope", "$y - y_1 = m(x - x_1)$"],
      ["Parallel / perpendicular", "$m_1 = m_2 \\quad / \\quad m_1 m_2 = -1$"],
      ["Distance", "$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$"],
      ["Midpoint", "$\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$"],
    ],
  },
  {
    title: "Quadratics",
    items: [
      ["Quadratic formula", "$x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$"],
      ["Discriminant", "$b^2 - 4ac$ : $>0$ two, $=0$ one, $<0$ no real roots"],
      ["Vertex form", "$y = a(x - h)^2 + k$, vertex $(h, k)$"],
      ["Axis of symmetry", "$x = -\\dfrac{b}{2a}$"],
    ],
  },
  {
    title: "Exponents and growth",
    items: [
      ["Powers", "$x^a x^b = x^{a+b}, \\; (x^a)^b = x^{ab}, \\; x^{-a} = \\frac{1}{x^a}$"],
      ["Roots", "$x^{a/b} = \\sqrt[b]{x^a}$"],
      ["Growth / decay", "$y = a(1 \\pm r)^t$"],
      ["Doubling every $k$", "$y = a \\cdot 2^{t/k}$"],
    ],
  },
  {
    title: "Geometry",
    items: [
      ["Circle", "$A = \\pi r^2, \\; C = 2\\pi r$"],
      ["Circle equation", "$(x - h)^2 + (y - k)^2 = r^2$"],
      ["Arc length", "$s = r\\theta$ ($\\theta$ in radians)"],
      ["Triangle", "$A = \\frac{1}{2}bh$, angles sum to $180^\\circ$"],
      ["Pythagorean theorem", "$a^2 + b^2 = c^2$"],
      ["Special right triangles", "$x, x, x\\sqrt{2} \\quad x, x\\sqrt{3}, 2x$"],
      ["Cylinder / cone", "$V = \\pi r^2 h \\quad / \\quad V = \\frac{1}{3}\\pi r^2 h$"],
      ["Sphere", "$V = \\frac{4}{3}\\pi r^3$"],
    ],
  },
  {
    title: "Trigonometry",
    items: [
      ["SOH CAH TOA", "$\\sin = \\frac{\\text{opp}}{\\text{hyp}}, \\; \\cos = \\frac{\\text{adj}}{\\text{hyp}}, \\; \\tan = \\frac{\\text{opp}}{\\text{adj}}$"],
      ["Complementary angles", "$\\sin x^\\circ = \\cos(90 - x)^\\circ$"],
      ["Radians", "$180^\\circ = \\pi$ rad"],
    ],
  },
  {
    title: "Data",
    items: [
      ["Mean", "$\\bar{x} = \\dfrac{\\text{sum}}{\\text{count}}$"],
      ["Percent change", "$\\dfrac{\\text{new} - \\text{old}}{\\text{old}} \\times 100\\%$"],
      ["Probability", "$P = \\dfrac{\\text{favourable}}{\\text{total}}$"],
    ],
  },
];

/** A side panel with the formulas; the test stays visible next to it. */
export function SatReference({ onClose }: { onClose: () => void }) {
  return (
    <aside
      aria-label="Reference"
      className="fixed inset-y-0 right-0 z-[55] flex w-full max-w-md animate-in slide-in-from-right duration-300 flex-col bg-surface shadow-pop ring-1 ring-line"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h2 className="text-base font-semibold text-ink">Reference</h2>
        <button type="button" onClick={onClose} aria-label="Close reference" className="grid size-8 place-items-center rounded-lg text-ink-2 hover:bg-sunken">
          <XIcon size={16} weight="bold" />
        </button>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {groups.map((g) => (
          <section key={g.title}>
            <h3 className="mb-2 text-xs font-semibold tracking-[0.08em] text-ink-3 uppercase">{g.title}</h3>
            <dl className="divide-y divide-line rounded-xl ring-1 ring-line">
              {g.items.map(([label, tex]) => (
                <div key={label} className="flex flex-col gap-1 px-3.5 py-2.5">
                  <dt className="text-[12.5px] font-medium text-ink-3"><MathText text={label} /></dt>
                  <dd className="text-[15px] text-ink"><MathText text={tex} /></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <p className="text-xs leading-relaxed text-ink-3">
          The number of degrees of arc in a circle is 360. The sum of the measures of the angles in a triangle is 180.
        </p>
      </div>
    </aside>
  );
}
