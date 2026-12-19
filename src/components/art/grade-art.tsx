import type { Band } from "@/content/education";
import { Art, Bob, Ground, Twinkle } from "./shared";

const tones: Record<Band, { face: string; side: string; ink: string }> = {
  primary: { face: "fill-art-sun-soft", side: "fill-art-sun", ink: "fill-art-coral" },
  lower: { face: "fill-art-mint-1", side: "fill-art-mint-3", ink: "fill-art-mint-4" },
  upper: { face: "fill-art-sky-soft", side: "fill-art-sky", ink: "fill-art-sky" },
};

/** A grade's number as a big block, with a few shapes floating around it. */
export function GradeArt({ grade, band }: { grade: number; band: Band }) {
  const tone = tones[band];
  const [x, y, s, d] = [104, 62, 112, 22];
  return (
    <Art>
      <Ground cx={168} rx={120} />
      <path d={`M${x} ${y}L${x + d} ${y - d}H${x + s + d}L${x + s} ${y}Z`} className="fill-art-paper stroke-art-line" />
      <path d={`M${x + s} ${y}L${x + s + d} ${y - d}V${y + s - d}L${x + s} ${y + s}Z`} className={`${tone.side} stroke-art-line`} />
      <rect x={x} y={y} width={s} height={s} rx={6} className={`${tone.face} stroke-art-line`} />
      <text
        x={x + s / 2}
        y={y + s / 2 + (grade > 9 ? 20 : 26)}
        textAnchor="middle"
        fontSize={grade > 9 ? 60 : 74}
        fontWeight={700}
        letterSpacing={-3}
        stroke="none"
        className={tone.ink}
      >
        {grade}
      </text>

      <Bob delay={-1400}>
        <path d="M50 58L72 96H28Z" className="fill-art-mint-2 stroke-art-line" />
      </Bob>
      <Bob delay={-3200}>
        <circle cx={278} cy={96} r={15} className="fill-art-coral-soft stroke-art-line" />
      </Bob>
      <Bob delay={-2300}>
        <path d="M60 148H84M72 136V160" className="stroke-art-mint-4" strokeWidth={4} />
      </Bob>
      <Bob delay={-4400}>
        <rect x={262} y={142} width={22} height={22} rx={4} transform="rotate(14 273 153)" className="fill-art-sky-soft stroke-art-line" />
      </Bob>
      <Twinkle x={262} y={40} r={6} />
    </Art>
  );
}
