import { Art, Bob, Book, Ground, Laptop, OnHover, Twinkle } from "./shared";

/** Maktab: a laptop with a graph, a stack of books, a notebook, a formula, a triangle and a fraction. */
export function SchoolArt() {
  return (
    <Art>
      <Ground cx={160} rx={140} />

      {/* Notebook behind the laptop */}
      <g transform="rotate(8 266 132)">
        <rect x={236} y={94} width={58} height={78} rx={5} className="fill-art-paper stroke-art-line" />
        {[116, 128, 140, 152].map((y) => (
          <path key={y} d={`M246 ${y}H284`} className="stroke-art-mint-2" strokeWidth={2} />
        ))}
        {[246, 256, 266, 276, 286].map((x) => (
          <circle key={x} cx={x} cy={94} r={3} className="fill-art-plate stroke-art-line" strokeWidth={1.5} />
        ))}
      </g>

      {/* Books */}
      <Book x={18} y={170} w={86} fill="fill-art-mint-3" />
      <Book x={26} y={152} w={74} fill="fill-art-sun-soft" />
      <Book x={14} y={134} w={80} fill="fill-art-sky-soft" />

      {/* Laptop with a parabola */}
      <Laptop x={112} y={60} w={124} h={86}>
        <path d="M128 128H220M132 74V132" className="stroke-art-mint-3" strokeWidth={1.5} />
        <path d="M140 78Q174 160 208 78" className="stroke-art-mint-4" strokeWidth={2.5} />
        <circle cx={174} cy={119} r={3.5} stroke="none" className="fill-art-mint-4" />
      </Laptop>

      {/* Formula card */}
      <Bob delay={-1500}>
        <OnHover className="group-hover:-translate-y-1.5 group-hover:-rotate-3">
          <rect x={22} y={48} width={94} height={36} rx={10} className="fill-art-paper stroke-art-line" />
          <text x={69} y={72} textAnchor="middle" fontSize={16} fontStyle="italic" stroke="none" className="fill-art-line font-math">
            a² + b² = c²
          </text>
        </OnHover>
      </Bob>

      {/* Right triangle */}
      <Bob delay={-3600}>
        <OnHover className="group-hover:rotate-6">
          <path d="M254 22V72H302Z" className="fill-art-mint-2 stroke-art-line" />
          <path d="M254 63H263V72" className="stroke-art-line" strokeWidth={1.5} />
        </OnHover>
      </Bob>

      {/* Fraction: one quarter */}
      <Bob delay={-2600}>
        <OnHover className="group-hover:rotate-45">
          <circle cx={178} cy={30} r={16} className="fill-art-paper stroke-art-line" />
          <path d="M178 30V14A16 16 0 0 1 194 30Z" className="fill-art-mint-3 stroke-art-line" />
          <path d="M162 30H178V46" className="stroke-art-line" strokeWidth={1.5} />
        </OnHover>
      </Bob>

      <Twinkle x={126} y={30} r={5} />
    </Art>
  );
}
