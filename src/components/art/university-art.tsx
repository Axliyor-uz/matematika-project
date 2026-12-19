import { Art, Bob, Ground, Laptop, OnHover, Twinkle } from "./shared";

/** Universitet: a research paper with a chart, a laptop with a normal distribution, an integral and a graduation cap. */
export function UniversityArt() {
  const bell = "M150 146C182 146 184 96 202 96C220 96 222 146 254 146";

  return (
    <Art>
      <Ground cx={164} rx={136} />

      {/* Research paper */}
      <g transform="rotate(-6 80 126)">
        <rect x={34} y={70} width={94} height={118} rx={6} className="fill-art-paper stroke-art-line" />
        <path d="M46 88H98" className="stroke-art-mint-4" strokeWidth={4} />
        <path d="M46 100H116M46 110H108M46 120H112" className="stroke-art-mint-2" strokeWidth={2.5} />
        <rect x={52} y={154} width={10} height={22} stroke="none" className="fill-art-mint-2" />
        <rect x={68} y={144} width={10} height={32} stroke="none" className="fill-art-mint-3" />
        <rect x={84} y={136} width={10} height={40} stroke="none" className="fill-art-mint-4" />
        <rect x={100} y={148} width={10} height={28} stroke="none" className="fill-art-mint-2" />
        <path d="M46 176H116" className="stroke-art-line" strokeWidth={1.5} />
      </g>

      {/* Laptop with a normal distribution */}
      <Laptop x={136} y={78} w={132} h={88}>
        <path d={`${bell}Z`} stroke="none" className="fill-art-mint-2" />
        <path d="M150 146H254" className="stroke-art-mint-3" strokeWidth={1.5} />
        <path d="M202 98V146" className="stroke-art-mint-4" strokeWidth={1.5} strokeDasharray="3 4" />
        <path d={bell} className="stroke-art-mint-4" strokeWidth={2.5} />
      </Laptop>

      {/* Integral */}
      <Bob delay={-1800}>
        <OnHover className="group-hover:-translate-y-1.5 group-hover:-rotate-3">
          <rect x={26} y={26} width={98} height={38} rx={10} className="fill-art-paper stroke-art-line" />
          <text x={75} y={51} textAnchor="middle" fontSize={17} fontStyle="italic" stroke="none" className="fill-art-line font-math">
            ∫ f(x) dx
          </text>
        </OnHover>
      </Bob>

      {/* Graduation cap */}
      <Bob delay={-3400}>
        <OnHover className="group-hover:-translate-y-2 group-hover:-rotate-8">
          <path d="M224 40V56C240 66 266 66 282 56V40" className="fill-art-mint-3 stroke-art-line" />
          <path d="M253 16L300 32L253 48L206 32Z" className="fill-art-mint-4 stroke-art-line" />
          <path d="M253 32L292 40V58" className="stroke-art-sun" strokeWidth={2} />
          <circle cx={292} cy={62} r={4} stroke="none" className="fill-art-sun" />
          <circle cx={253} cy={32} r={3} stroke="none" className="fill-art-sun" />
        </OnHover>
      </Bob>

      <Twinkle x={168} y={44} r={5} />
    </Art>
  );
}
