import { Art, Bob, Ground, OnHover, Twinkle } from "./shared";

/** SAT: an answer sheet with bubbles (A–D), a small graph card and a pencil. */
export function SatArt() {
  const rows = [70, 96, 122, 148];
  const cols = [138, 160, 182, 204];
  const picked = [1, 3, 0, 2];

  return (
    <Art>
      <Ground cx={168} rx={136} />

      {/* Graph card behind */}
      <OnHover className="group-hover:-translate-y-1 group-hover:-rotate-3">
        <g transform="rotate(6 262 98)">
          <rect x={222} y={52} width={80} height={92} rx={8} className="fill-art-paper stroke-art-line" />
          <path d="M236 128H290M236 128V66" className="stroke-art-mint-3" strokeWidth={1.5} />
          <path d="M240 122L256 104L270 110L288 76" className="stroke-art-mint-4" strokeWidth={3} />
          <circle cx={288} cy={76} r={3.5} className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
        </g>
      </OnHover>

      {/* Answer sheet */}
      <rect x={96} y={36} width={140} height={152} rx={8} className="fill-art-paper stroke-art-line" />
      <path d="M112 52H170" className="stroke-art-mint-4" strokeWidth={4} />
      {cols.map((x, i) => (
        <text key={x} x={x} y={62} textAnchor="middle" fontSize={8} fontWeight={700} stroke="none" className="fill-art-mint-4">
          {"ABCD"[i]}
        </text>
      ))}
      {rows.map((y, r) => (
        <g key={y}>
          <text x={116} y={y + 4} textAnchor="middle" fontSize={9} fontWeight={700} stroke="none" className="fill-art-line">
            {r + 1}
          </text>
          {cols.map((x, c) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={7}
              strokeWidth={1.5}
              className={
                c === picked[r]
                  ? r === rows.length - 1
                    ? "fill-art-paper stroke-art-line transition-colors duration-300 group-hover:fill-art-mint-4"
                    : "fill-art-mint-4 stroke-art-line"
                  : "fill-art-paper stroke-art-mint-2"
              }
            />
          ))}
        </g>
      ))}
      <path d="M112 172H200" className="stroke-art-mint-2" strokeWidth={3} />

      {/* Pencil */}
      <OnHover className="group-hover:-translate-x-1 group-hover:translate-y-1">
        <g transform="rotate(-38 70 132)">
          <rect x={30} y={124} width={74} height={16} rx={3} className="fill-art-sun stroke-art-line" />
          <path d="M104 124L120 132L104 140Z" className="fill-art-paper stroke-art-line" />
          <path d="M115 129.5L120 132L115 134.5Z" stroke="none" className="fill-art-line" />
          <rect x={22} y={124} width={10} height={16} rx={3} className="fill-art-coral stroke-art-line" />
        </g>
      </OnHover>

      <Bob delay={-1400}>
        <text x={54} y={60} textAnchor="middle" fontSize={24} fontStyle="italic" stroke="none" className="fill-art-mint-4 font-math">
          ƒ(x)
        </text>
      </Bob>
      <Twinkle x={256} y={30} r={5} />
    </Art>
  );
}
