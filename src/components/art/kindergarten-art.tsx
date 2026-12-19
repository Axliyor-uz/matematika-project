import { cn } from "@/lib/cn";
import { Art, Bob, Ground, OnHover, Twinkle } from "./shared";

/** A number block: front face, lit top, shaded side. */
function Block({ x, y, s = 44, face, side, glyph, ink }: { x: number; y: number; s?: number; face: string; side: string; glyph: string; ink: string }) {
  const d = Math.round(s * 0.22);
  return (
    <g>
      <path d={`M${x} ${y}L${x + d} ${y - d}H${x + s + d}L${x + s} ${y}Z`} className="fill-art-paper stroke-art-line" />
      <path d={`M${x + s} ${y}L${x + s + d} ${y - d}V${y + s - d}L${x + s} ${y + s}Z`} className={cn(side, "stroke-art-line")} />
      <rect x={x} y={y} width={s} height={s} rx={3} className={cn(face, "stroke-art-line")} />
      <text x={x + s / 2} y={y + s / 2 + 9} textAnchor="middle" fontSize={26} fontWeight={700} stroke="none" className={ink}>
        {glyph}
      </text>
    </g>
  );
}

/** Bogʻcha: an open picture book, number blocks, a puzzle piece and simple shapes. */
export function KindergartenArt() {
  return (
    <Art>
      <Ground cx={164} rx={136} />

      {/* Open picture book */}
      <path d="M22 150V190C44 182 62 183 80 192C98 183 116 182 138 190V150Z" className="fill-art-mint-3 stroke-art-line" />
      <path d="M26 186V146C44 138 62 138 80 146V186C62 178 44 178 26 186Z" className="fill-art-paper stroke-art-line" />
      <path d="M80 146C98 138 116 138 134 146V186C116 178 98 178 80 186Z" className="fill-art-paper stroke-art-line" />
      <path d="M36 157H70M36 165H66M36 173H60" className="stroke-art-mint-2" strokeWidth={3} />
      <circle cx={120} cy={156} r={5} stroke="none" className="fill-art-sun" />
      <path d="M88 178L100 161L109 171L115 165L126 178Z" stroke="none" className="fill-art-mint-2" />

      {/* Blocks */}
      <Block x={150} y={142} face="fill-art-coral-soft" side="fill-art-coral" glyph="1" ink="fill-art-coral" />
      <Block x={196} y={142} face="fill-art-sky-soft" side="fill-art-sky" glyph="2" ink="fill-art-sky" />
      <OnHover className="group-hover:-translate-y-2 group-hover:-rotate-6">
        <Block x={173} y={94} face="fill-art-mint-1" side="fill-art-mint-3" glyph="3" ink="fill-art-mint-4" />
      </OnHover>

      {/* Puzzle piece */}
      <Bob delay={-1200}>
        <OnHover className="group-hover:rotate-12">
          <path
            d="M40 52H52A6 6 0 1 1 64 52H76V64A6 6 0 1 1 76 76V88H40Z"
            className="fill-art-mint-2 stroke-art-line"
          />
        </OnHover>
      </Bob>

      {/* Shapes */}
      <Bob delay={-3200}>
        <path d="M262 46L285 86H239Z" className="fill-art-sun-soft stroke-art-line" />
      </Bob>
      <Bob delay={-2000}>
        <circle cx={288} cy={128} r={13} className="fill-art-sky-soft stroke-art-line" />
      </Bob>

      <Twinkle x={104} y={40} />
      <Twinkle x={244} y={112} r={5} className="fill-art-mint-3" />
    </Art>
  );
}
