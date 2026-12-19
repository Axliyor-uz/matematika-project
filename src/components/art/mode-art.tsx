import { Art, Bob, Ground, OnHover, Twinkle } from "./shared";

/** Darslik: an open textbook with a counting picture and a bookmark. */
export function BookArt() {
  return (
    <Art>
      <Ground cx={160} rx={124} />
      <path d="M58 82V182C96 170 128 172 160 186C192 172 224 170 262 182V82Z" className="fill-art-mint-3 stroke-art-line" />
      <path d="M64 174V78C96 66 128 66 160 80V176C128 162 96 162 64 174Z" className="fill-art-paper stroke-art-line" />
      <path d="M160 80C192 66 224 66 256 78V174C224 162 192 162 160 176Z" className="fill-art-paper stroke-art-line" />
      <path d="M78 96H142M78 110H136M78 124H140M78 138H122" className="stroke-art-mint-2" strokeWidth={3} />
      <circle cx={186} cy={112} r={9} className="fill-art-coral-soft stroke-art-line" strokeWidth={1.5} />
      <circle cx={212} cy={112} r={9} className="fill-art-sun-soft stroke-art-line" strokeWidth={1.5} />
      <circle cx={238} cy={112} r={9} className="fill-art-sky-soft stroke-art-line" strokeWidth={1.5} />
      <path d="M182 150L196 132L210 150Z" className="fill-art-mint-2 stroke-art-line" strokeWidth={1.5} />
      <text x={232} y={152} textAnchor="middle" fontSize={20} fontWeight={700} stroke="none" className="fill-art-mint-4">
        3
      </text>
      <OnHover className="group-hover:translate-y-1">
        <path d="M232 64V98L239 91L246 98V64Z" className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
      </OnHover>
      <Bob delay={-1600}>
        <path d="M44 40L60 68H28Z" className="fill-art-sun-soft stroke-art-line" />
      </Bob>
      <Twinkle x={284} y={46} r={6} />
    </Art>
  );
}

/** Mashq daftari: a spiral workbook with a checklist and a pencil. */
export function WorkbookArt() {
  const rows = [76, 108, 140];
  return (
    <Art>
      <Ground cx={168} rx={112} />
      <rect x={96} y={42} width={124} height={150} rx={8} className="fill-art-paper stroke-art-line" />
      {[60, 82, 104, 126, 148, 170].map((y) => (
        <circle key={y} cx={96} cy={y} r={5} className="fill-art-plate stroke-art-line" strokeWidth={1.5} />
      ))}
      {rows.map((y, i) => {
        const last = i === rows.length - 1;
        return (
          <g key={y}>
            <rect
              x={116}
              y={y}
              width={18}
              height={18}
              rx={4}
              className={
                last
                  ? "fill-art-paper stroke-art-line transition-colors duration-300 group-hover:fill-art-mint-4 group-hover:stroke-art-mint-4"
                  : "fill-art-mint-4 stroke-art-mint-4"
              }
            />
            <path
              d={`M120 ${y + 9}L124 ${y + 13}L130 ${y + 6}`}
              className={last ? "stroke-art-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100" : "stroke-art-paper"}
              strokeWidth={2.5}
            />
            <path d={`M144 ${y + 9}H${last ? 184 : 200}`} className="stroke-art-mint-2" strokeWidth={3.5} />
          </g>
        );
      })}
      <path d="M116 174H200" className="stroke-art-mint-1" strokeWidth={3.5} />
      <OnHover className="group-hover:-translate-x-2 group-hover:translate-y-1">
        <g transform="rotate(32 256 112)">
          <rect x={246} y={46} width={20} height={104} rx={3} className="fill-art-sun stroke-art-line" />
          <rect x={246} y={46} width={20} height={16} rx={3} className="fill-art-coral stroke-art-line" />
          <path d="M246 150L256 172L266 150Z" className="fill-art-sun-soft stroke-art-line" />
          <path d="M253 165L256 172L259 165Z" stroke="none" className="fill-art-line" />
        </g>
      </OnHover>
      <Twinkle x={60} y={58} r={6} />
    </Art>
  );
}

/** Dice: front face with five pips, lit top and shaded side. */
function Die({ x, y, s }: { x: number; y: number; s: number }) {
  const d = Math.round(s * 0.24);
  const pip = (px: number, py: number) => <circle key={`${px}${py}`} cx={x + s * px} cy={y + s * py} r={s * 0.07} stroke="none" className="fill-art-line" />;
  return (
    <g>
      <path d={`M${x} ${y}L${x + d} ${y - d}H${x + s + d}L${x + s} ${y}Z`} className="fill-art-paper stroke-art-line" />
      <path d={`M${x + s} ${y}L${x + s + d} ${y - d}V${y + s - d}L${x + s} ${y + s}Z`} className="fill-art-mint-2 stroke-art-line" />
      <rect x={x} y={y} width={s} height={s} rx={6} className="fill-art-paper stroke-art-line" />
      {[pip(0.27, 0.27), pip(0.73, 0.27), pip(0.5, 0.5), pip(0.27, 0.73), pip(0.73, 0.73)]}
    </g>
  );
}

/** Oʻyinlar: two puzzle pieces that click together on hover, a die and a star. */
export function GamesArt() {
  const [x, y, w] = [62, 92, 64];
  const x2 = x + w;
  return (
    <Art>
      <Ground cx={164} rx={128} />
      <path
        d={`M${x} ${y}H${x + w}V${y + 22}A10 10 0 1 1 ${x + w} ${y + 42}V${y + w}H${x}Z`}
        className="fill-art-mint-2 stroke-art-line"
      />
      <OnHover className="translate-x-2 -translate-y-2 rotate-6 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:rotate-0">
        <path
          d={`M${x2} ${y}H${x2 + w}V${y + w}H${x2}V${y + 42}A10 10 0 1 0 ${x2} ${y + 22}Z`}
          className="fill-art-sky-soft stroke-art-line"
        />
      </OnHover>
      <OnHover className="group-hover:-rotate-12">
        <Die x={226} y={118} s={48} />
      </OnHover>
      <Bob delay={-2000}>
        <path
          d="M96 30L102 44L117 45L105 54L109 69L96 61L83 69L87 54L75 45L90 44Z"
          className="fill-art-sun stroke-art-line"
        />
      </Bob>
      <Bob delay={-3600}>
        <circle cx={262} cy={58} r={12} className="fill-art-coral-soft stroke-art-line" />
      </Bob>
      <Twinkle x={204} y={84} r={6} />
    </Art>
  );
}

/** Oʻqituvchi: a board with a graph and a sum, books and a set square. */
export function TeacherArt() {
  return (
    <Art>
      <Ground cx={164} rx={136} />
      <path d="M110 176L96 196M210 176L224 196" className="stroke-art-line" strokeWidth={3} />
      <rect x={70} y={34} width={180} height={124} rx={10} className="fill-art-paper stroke-art-line" />
      <rect x={80} y={44} width={160} height={104} rx={4} stroke="none" className="fill-art-mint-4" />
      <path d="M96 128H180M100 60V132" className="stroke-art-mint-2" strokeWidth={1.5} />
      <path d="M108 122Q140 50 172 118" className="stroke-art-paper" strokeWidth={2.5} />
      <text x={212} y={86} textAnchor="middle" fontSize={17} fontStyle="italic" stroke="none" className="fill-art-paper font-math">
        a+b
      </text>
      <path d="M196 102H228M196 116H220" className="stroke-art-mint-2" strokeWidth={2.5} />
      <rect x={70} y={158} width={180} height={18} rx={4} className="fill-art-mint-2 stroke-art-line" />
      <rect x={196} y={152} width={26} height={6} rx={2} stroke="none" className="fill-art-paper" />
      <g>
        <rect x={252} y={162} width={56} height={14} rx={3} className="fill-art-sun-soft stroke-art-line" />
        <rect x={258} y={148} width={46} height={14} rx={3} className="fill-art-coral-soft stroke-art-line" />
      </g>
      <Bob delay={-1800}>
        <OnHover className="group-hover:rotate-12">
          <path d="M22 70V120H72Z" className="fill-art-sky-soft stroke-art-line" />
          <path d="M32 96V110H46Z" className="fill-art-paper stroke-art-line" strokeWidth={1.5} />
        </OnHover>
      </Bob>
      <Twinkle x={276} y={44} r={6} />
      <Twinkle x={40} y={40} r={4} className="fill-art-mint-3" />
    </Art>
  );
}

/** Video dars: a screen with a play button and a progress bar whose knob runs on hover. */
export function VideoArt() {
  return (
    <Art>
      <Ground cx={160} rx={116} />
      <rect x={120} y={180} width={80} height={9} rx={4.5} className="fill-art-mint-2 stroke-art-line" />
      <rect x={152} y={162} width={16} height={20} className="fill-art-mint-1 stroke-art-line" />
      <rect x={58} y={34} width={204} height={130} rx={12} className="fill-art-paper stroke-art-line" />
      <rect x={70} y={46} width={180} height={92} rx={6} stroke="none" className="fill-art-sky-soft" />
      {/* what the lesson shows: a triangle, a circle and a formula line */}
      <path d="M86 124L104 94L122 124Z" className="fill-art-mint-2 stroke-art-line" strokeWidth={1.5} />
      <circle cx={222} cy={74} r={12} className="fill-art-sun-soft stroke-art-line" strokeWidth={1.5} />
      <path d="M196 122H236" className="stroke-art-paper" strokeWidth={4} />
      <OnHover className="group-hover:scale-110">
        <circle cx={160} cy={92} r={23} className="fill-art-coral stroke-art-line" />
        <path d="M153 81L171 92L153 103Z" stroke="none" className="fill-art-paper" />
      </OnHover>
      <path d="M78 151H242" className="stroke-art-mint-1" strokeWidth={5} />
      <path d="M78 151H134" className="stroke-art-mint-4" strokeWidth={5} />
      <OnHover className="group-hover:translate-x-8">
        <circle cx={136} cy={151} r={6} className="fill-art-paper stroke-art-line" />
      </OnHover>
      <Bob delay={-1200}>
        <text x={34} y={70} textAnchor="middle" fontSize={22} fontStyle="italic" stroke="none" className="fill-art-mint-4 font-math">
          π
        </text>
      </Bob>
      <Twinkle x={288} y={48} r={6} />
    </Art>
  );
}

/** Oʻzingizni sinang: a quiz card (one right answer lights up on hover) and a stopwatch. */
export function TestArt() {
  const options = [
    { y: 84, letter: "A", value: "4" },
    { y: 116, letter: "B", value: "5", right: true },
    { y: 148, letter: "C", value: "6" },
  ];
  return (
    <Art>
      <Ground cx={164} rx={118} />
      <rect x={70} y={30} width={150} height={162} rx={10} className="fill-art-paper stroke-art-line" />
      <text x={145} y={64} textAnchor="middle" fontSize={20} fontWeight={700} stroke="none" className="fill-art-line font-math">
        2 + 3 = ?
      </text>
      {options.map((o) => (
        <g key={o.letter}>
          <rect
            x={86}
            y={o.y}
            width={118}
            height={24}
            rx={12}
            className={
              o.right
                ? "fill-art-mint-1 stroke-art-line transition-colors duration-300 group-hover:fill-art-mint-2"
                : "fill-art-paper stroke-art-mint-2"
            }
            strokeWidth={1.5}
          />
          <circle cx={99} cy={o.y + 12} r={8} className={o.right ? "fill-art-mint-4 stroke-art-line" : "fill-art-plate stroke-art-mint-3"} strokeWidth={1.5} />
          <text x={99} y={o.y + 16} textAnchor="middle" fontSize={10} fontWeight={700} stroke="none" className={o.right ? "fill-art-paper" : "fill-art-mint-4"}>
            {o.letter}
          </text>
          <text x={124} y={o.y + 17} fontSize={14} fontWeight={600} stroke="none" className="fill-art-line font-math">
            {o.value}
          </text>
          {o.right && (
            <path
              d={`M182 ${o.y + 12}L187 ${o.y + 17}L195 ${o.y + 7}`}
              className="stroke-art-mint-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              strokeWidth={2.5}
            />
          )}
        </g>
      ))}
      {/* Stopwatch */}
      <rect x={244} y={56} width={14} height={9} rx={2} className="fill-art-coral stroke-art-line" strokeWidth={1.5} />
      <circle cx={251} cy={94} r={26} className="fill-art-sun-soft stroke-art-line" />
      <circle cx={251} cy={94} r={18} className="fill-art-paper stroke-art-line" strokeWidth={1.5} />
      <g
        className="transition-transform duration-700 ease-(--ease-out-quart) group-hover:rotate-[150deg] motion-reduce:transition-none"
        style={{ transformOrigin: "251px 94px", transformBox: "view-box" }}
      >
        <path d="M251 94V80" className="stroke-art-coral" strokeWidth={2.5} />
      </g>
      <circle cx={251} cy={94} r={2.5} stroke="none" className="fill-art-line" />
      <Bob delay={-2200}>
        <path d="M40 116L52 96L64 116Z" className="fill-art-sky-soft stroke-art-line" />
      </Bob>
      <Twinkle x={282} y={150} r={5} />
    </Art>
  );
}
