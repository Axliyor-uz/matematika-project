import { Art, Bob, Book, Ground, OnHover, Twinkle } from "./shared";

/** Milliy sertifikat: a certificate with a seal, an exam checklist, a progress ring and books. */
export function CertificateArt() {
  const rows = [112, 136, 160];

  return (
    <Art>
      <Ground cx={164} rx={140} />

      {/* Books */}
      <Book x={202} y={172} w={96} fill="fill-art-sky-soft" />
      <Book x={212} y={154} w={78} fill="fill-art-mint-2" />

      {/* Certificate */}
      <OnHover className="group-hover:-rotate-2">
        <g transform="rotate(-5 174 92)">
          <rect x={96} y={34} width={156} height={112} rx={6} className="fill-art-paper stroke-art-line" />
          <rect x={104} y={42} width={140} height={96} rx={3} className="stroke-art-mint-2" strokeWidth={1.5} />
          <path d="M140 62H208" className="stroke-art-mint-4" strokeWidth={5} />
          <path d="M126 80H222M134 92H214" className="stroke-art-mint-2" strokeWidth={3} />
          <path d="M124 122C132 110 138 128 146 116S158 122 166 114" className="stroke-art-mint-3" strokeWidth={1.5} />
          <path d="M210 126L203 150L211 146L215 153L220 129ZM228 126L236 149L228 146L223 152L218 129Z" className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
          <circle cx={219} cy={118} r={15} className="fill-art-sun stroke-art-line" />
          <circle cx={219} cy={118} r={9} className="stroke-art-paper" strokeWidth={1.5} />
        </g>
      </OnHover>

      {/* Exam checklist; the last box ticks itself on hover */}
      <rect x={30} y={92} width={84} height={104} rx={8} className="fill-art-paper stroke-art-line" />
      <rect x={55} y={84} width={34} height={14} rx={4} className="fill-art-mint-3 stroke-art-line" />
      {rows.map((y, i) => {
        const last = i === rows.length - 1;
        return (
          <g key={y}>
            <rect
              x={42}
              y={y}
              width={14}
              height={14}
              rx={3}
              className={
                last
                  ? "fill-art-paper stroke-art-line transition-colors duration-300 group-hover:fill-art-mint-4 group-hover:stroke-art-mint-4"
                  : "fill-art-mint-4 stroke-art-mint-4"
              }
            />
            <path
              d={`M45.5 ${y + 7}L48.5 ${y + 10}L53 ${y + 4.5}`}
              className={last ? "stroke-art-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100" : "stroke-art-paper"}
              strokeWidth={2}
            />
            <path d={`M64 ${y + 7}H${last ? 92 : 102}`} className="stroke-art-mint-2" strokeWidth={3} />
          </g>
        );
      })}

      {/* Progress ring with a certificate grade */}
      <Bob delay={-2400}>
        <circle cx={284} cy={52} r={18} className="stroke-art-mint-1" strokeWidth={6} />
        <circle
          cx={284}
          cy={52}
          r={18}
          pathLength={100}
          transform="rotate(-90 284 52)"
          className="stroke-art-mint-4 transition-[stroke-dasharray] duration-700 ease-(--ease-out-quart) [stroke-dasharray:70_100] group-hover:[stroke-dasharray:92_100] motion-reduce:transition-none"
          strokeWidth={6}
        />
        <text x={284} y={56} textAnchor="middle" fontSize={11} fontWeight={700} stroke="none" className="fill-art-line">
          A+
        </text>
      </Bob>

      {/* Symbols */}
      <Bob delay={-1000}>
        <text x={56} y={62} textAnchor="middle" fontSize={28} fontStyle="italic" stroke="none" className="fill-art-mint-4 font-math">
          π
        </text>
      </Bob>
      <Bob delay={-3600}>
        <text x={298} y={128} textAnchor="middle" fontSize={18} fontStyle="italic" stroke="none" className="fill-art-mint-3 font-math">
          x²
        </text>
      </Bob>

      <Twinkle x={258} y={24} r={5} />
    </Art>
  );
}
