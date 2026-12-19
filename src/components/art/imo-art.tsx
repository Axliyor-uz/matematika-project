import { Art, Bob, Ground, OnHover, Twinkle } from "./shared";

/** 3×3 magic square: every row, column and diagonal sums to 15. */
const magic = [
  [2, 7, 6],
  [9, 5, 1],
  [4, 3, 8],
];

/** Five-point star centred on (cx, cy). */
function star(cx: number, cy: number, r: number) {
  return (
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const k = i % 2 ? r * 0.45 : r;
      return `${i ? "L" : "M"}${(cx + k * Math.cos(a)).toFixed(1)} ${(cy + k * Math.sin(a)).toFixed(1)}`;
    }).join("") + "Z"
  );
}

/** IMO: a geometry construction, a magic-square puzzle, a trophy and a medal. */
export function ImoArt() {
  // Equilateral triangle inscribed in a circle, with its incircle.
  const [cx, cy, R] = [128, 92, 64];
  const vertex = [-90, 150, 30].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)].map((v) => +v.toFixed(1));
  });
  const cell = 22;
  const [sx, sy] = [24, 128];

  return (
    <Art>
      <Ground cx={168} rx={140} />

      {/* Geometry construction */}
      <OnHover className="group-hover:rotate-[4deg]">
        <circle cx={cx} cy={cy} r={R} className="stroke-art-mint-3" strokeWidth={1.5} strokeDasharray="3 6" />
        <path d={`M${vertex.map((p) => p.join(" ")).join("L")}Z`} className="fill-art-mint-1 stroke-art-mint-4" />
        <circle cx={cx} cy={cy} r={R / 2} className="stroke-art-mint-3" strokeWidth={1.5} />
        {vertex.map(([x, y]) => (
          <path key={`${x}`} d={`M${x} ${y}L${cx} ${cy}`} className="stroke-art-mint-3" strokeWidth={1.5} strokeDasharray="2 4" />
        ))}
        {vertex.map(([x, y]) => (
          <circle key={`v${x}`} cx={x} cy={y} r={3.5} stroke="none" className="fill-art-mint-4" />
        ))}
        <circle cx={cx} cy={cy} r={3} stroke="none" className="fill-art-line" />
      </OnHover>

      {/* Magic square */}
      <rect x={sx} y={sy} width={cell * 3} height={cell * 3} rx={5} className="fill-art-paper stroke-art-line" />
      <rect x={sx + cell} y={sy + cell} width={cell} height={cell} stroke="none" className="fill-art-mint-1" />
      <path
        d={`M${sx + cell} ${sy}V${sy + cell * 3}M${sx + cell * 2} ${sy}V${sy + cell * 3}M${sx} ${sy + cell}H${sx + cell * 3}M${sx} ${sy + cell * 2}H${sx + cell * 3}`}
        className="stroke-art-line"
        strokeWidth={1.5}
      />
      {magic.flatMap((row, r) =>
        row.map((n, c) => (
          <text
            key={n}
            x={sx + cell * c + cell / 2}
            y={sy + cell * r + cell / 2 + 4.5}
            textAnchor="middle"
            fontSize={13}
            fontWeight={600}
            stroke="none"
            className={n === 5 ? "fill-art-mint-4" : "fill-art-line"}
          >
            {n}
          </text>
        )),
      )}

      {/* Trophy */}
      <OnHover className="group-hover:-translate-y-2">
        <path d="M206 102C186 102 186 134 210 136M266 102C286 102 286 134 262 136" className="stroke-art-line" strokeWidth={2.5} />
        <path d="M204 92H268V110C268 132 254 146 236 146C218 146 204 132 204 110Z" className="fill-art-sun stroke-art-line" />
        <path d="M215 100V116" className="stroke-art-paper" strokeWidth={3} />
        <path d={star(236, 115, 10)} className="fill-art-sun-soft stroke-art-line" strokeWidth={1.5} />
        <rect x={229} y={146} width={14} height={16} className="fill-art-sun stroke-art-line" />
        <rect x={212} y={162} width={48} height={12} rx={3} className="fill-art-mint-4 stroke-art-line" />
        <rect x={204} y={174} width={64} height={18} rx={4} className="fill-art-mint-3 stroke-art-line" />
        <path d="M224 183H248" className="stroke-art-paper" strokeWidth={2} />
      </OnHover>

      {/* Medal */}
      <Bob delay={-2200}>
        <path d="M270 18L280 42M298 18L288 42" className="stroke-art-coral" strokeWidth={5} />
        <circle cx={284} cy={54} r={13} className="fill-art-sun stroke-art-line" />
        <text x={284} y={58.5} textAnchor="middle" fontSize={12} fontWeight={700} stroke="none" className="fill-art-line">
          1
        </text>
      </Bob>

      {/* Symbols */}
      <Bob delay={-900}>
        <text x={36} y={66} textAnchor="middle" fontSize={30} fontStyle="italic" stroke="none" className="fill-art-mint-4 font-math">
          π
        </text>
      </Bob>
      <Bob delay={-3800}>
        <text x={222} y={62} textAnchor="middle" fontSize={26} stroke="none" className="fill-art-mint-3 font-math">
          ∑
        </text>
      </Bob>

      <Twinkle x={194} y={128} r={6} />
      <Twinkle x={294} y={110} r={5} className="fill-art-mint-3" />
    </Art>
  );
}
