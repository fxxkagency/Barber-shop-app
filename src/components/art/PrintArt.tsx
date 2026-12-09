import type { ArtVariant } from "@/lib/content/types";

/**
 * Illustrative mockups of printed pieces, drawn as SVG. They are clearly
 * labeled on the site as illustrations, never as customer work. Replace with
 * real photography through the admin portfolio when available.
 */

const INK = "#0f0f0d";
const PAPER = "#faf8f3";
const CREAM = "#f3eee2";
const BLUE = "#2340ff";
const GREY = "#c9c2b1";
const SERIF = { fontFamily: "var(--font-serif)" };
const MONO = { fontFamily: "var(--font-mono)" };

/** Shared filters/gradients — render once per page (in the root layout). */
export function ArtDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <filter id="art-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="11" floodColor="#3b2f17" floodOpacity="0.16" />
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#3b2f17" floodOpacity="0.18" />
        </filter>
        <filter id="art-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0.07 0" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
        <radialGradient id="art-light" cx="25%" cy="15%" r="95%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-fold" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.07" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Surface({ w, h, tone = "#e4ddcd" }: { w: number; h: number; tone?: string }) {
  return (
    <>
      <rect width={w} height={h} fill={tone} />
      <rect width={w} height={h} fill="url(#art-light)" />
    </>
  );
}

function Lines({ x, y, w, n, gap = 9, h = 3, fill = GREY, ragged = true }: { x: number; y: number; w: number; n: number; gap?: number; h?: number; fill?: string; ragged?: boolean }) {
  return (
    <g fill={fill}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x} y={y + i * gap} width={ragged ? w * (i === n - 1 ? 0.55 : 0.82 + ((i * 37) % 18) / 100) : w} height={h} rx={h / 2} />
      ))}
    </g>
  );
}

function Crop({ x, y, w, h, c = INK, o = 0.45 }: { x: number; y: number; w: number; h: number; c?: string; o?: number }) {
  const m = 10;
  const L = 12;
  return (
    <g stroke={c} strokeOpacity={o} strokeWidth="0.75">
      <path d={`M${x - m - L} ${y}H${x - m} M${x} ${y - m - L}V${y - m}`} />
      <path d={`M${x + w + m} ${y}H${x + w + m + L} M${x + w} ${y - m - L}V${y - m}`} />
      <path d={`M${x - m - L} ${y + h}H${x - m} M${x} ${y + h + m}V${y + h + m + L}`} />
      <path d={`M${x + w + m} ${y + h}H${x + w + m + L} M${x + w} ${y + h + m}V${y + h + m + L}`} />
    </g>
  );
}

function Reg({ x, y, r = 9, c = INK }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g stroke={c} strokeWidth="0.8" fill="none">
      <circle cx={x} cy={y} r={r} />
      <circle cx={x} cy={y} r={r / 2.4} />
      <path d={`M${x - r - 5} ${y}H${x + r + 5} M${x} ${y - r - 5}V${y + r + 5}`} />
    </g>
  );
}

const variants: Record<ArtVariant | "hero", { vb: [number, number]; draw: () => React.ReactNode }> = {
  hero: {
    vb: [600, 750],
    draw: () => (
      <>
        <Surface w={600} h={750} tone="#e2dac8" />
        {/* blue sheet behind */}
        <g transform="rotate(-7 300 375)" filter="url(#art-shadow)">
          <rect x="120" y="70" width="380" height="520" fill={BLUE} />
          <text x="140" y="560" fill="#fff" style={MONO} fontSize="10" letterSpacing="2">SWATCH — 01</text>
        </g>
        {/* main poster */}
        <g transform="rotate(3 300 375)" filter="url(#art-shadow)">
          <rect x="95" y="110" width="400" height="540" fill={PAPER} filter="url(#art-grain)" />
          <text x="115" y="140" fill={INK} style={MONO} fontSize="9" letterSpacing="2">PRUEBA DE COLOR / PROOF Nº 01</text>
          <text x="455" y="140" fill={INK} style={MONO} fontSize="9" textAnchor="end">100% K</text>
          <line x1="115" y1="152" x2="475" y2="152" stroke={INK} strokeWidth="0.6" />
          <text x="100" y="440" fill={INK} style={SERIF} fontSize="330" letterSpacing="-18">Aa</text>
          <circle cx="425" cy="250" r="16" fill={BLUE} />
          <line x1="115" y1="480" x2="475" y2="480" stroke={INK} strokeWidth="0.6" />
          <Lines x={115} y={498} w={150} n={5} gap={10} h={2.6} fill="#b7af9c" />
          <g>
            {["#00a0e3", "#e6007e", "#ffed00", INK].map((c, i) => (
              <rect key={c} x={315 + i * 40} y="500" width="36" height="36" fill={c} />
            ))}
            <text x="315" y="552" fill={INK} style={MONO} fontSize="8" letterSpacing="1.5">C   ·   M   ·   Y   ·   K</text>
          </g>
          <Lines x={115} y={590} w={360} n={2} gap={12} h={2.6} fill="#cfc8b6" />
        </g>
        {/* business card on top */}
        <g transform="rotate(-11 175 615)" filter="url(#art-shadow)">
          <rect x="45" y="560" width="230" height="130" fill={INK} />
          <text x="65" y="640" fill={PAPER} style={SERIF} fontSize="46" fontStyle="italic">Hola.</text>
          <rect x="65" y="662" width="70" height="2.5" fill="#6d6a62" />
          <circle cx="250" cy="584" r="5" fill={BLUE} />
        </g>
        <Reg x={548} y={58} r={11} />
        <Reg x={50} y={58} r={11} />
      </>
    ),
  },
  "business-cards": {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} />
        <g transform="rotate(-9 200 205)" filter="url(#art-shadow)">
          <rect x="70" y="140" width="245" height="140" fill={INK} />
          <text x="92" y="236" fill={PAPER} style={SERIF} fontSize="64" fontStyle="italic">Aa</text>
          <circle cx="290" cy="164" r="6" fill={BLUE} />
          <rect x="92" y="252" width="80" height="2" fill="#5f5c55" />
        </g>
        <g transform="rotate(5 210 320)" filter="url(#art-shadow)">
          <rect x="90" y="250" width="245" height="140" fill={PAPER} filter="url(#art-grain)" />
          <text x="112" y="298" fill={INK} style={SERIF} fontSize="25">Nombre Apellido</text>
          <text x="112" y="316" fill="#6b675e" style={MONO} fontSize="7.5" letterSpacing="1.6">CARGO — NEGOCIO</text>
          <line x1="112" y1="332" x2="312" y2="332" stroke={INK} strokeWidth="0.5" />
          <Lines x={112} y={346} w={110} n={3} gap={9} h={2.4} />
          <rect x="296" y="346" width="16" height="16" fill={BLUE} />
          <Crop x={90} y={250} w={245} h={140} o={0.3} />
        </g>
      </>
    ),
  },
  flyers: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} />
        {/* trifold brochure */}
        <g transform="rotate(-6 150 250)" filter="url(#art-shadow)">
          <rect x="30" y="120" width="80" height="250" fill={CREAM} />
          <rect x="110" y="120" width="80" height="250" fill={PAPER} />
          <rect x="190" y="120" width="80" height="250" fill={CREAM} />
          <rect x="110" y="120" width="22" height="250" fill="url(#art-fold)" />
          <rect x="190" y="120" width="22" height="250" fill="url(#art-fold)" />
          <rect x="42" y="140" width="56" height="70" fill={BLUE} />
          <Lines x={42} y={226} w={52} n={8} gap={8} h={2.2} />
          <Lines x={122} y={140} w={56} n={12} gap={8} h={2.2} />
          <text x="202" y="200" fill={INK} style={SERIF} fontSize="30" fontStyle="italic">Info</text>
          <Lines x={202} y={220} w={56} n={6} gap={8} h={2.2} />
        </g>
        {/* flyer */}
        <g transform="rotate(4 270 270)" filter="url(#art-shadow)">
          <rect x="170" y="110" width="200" height="280" fill={PAPER} filter="url(#art-grain)" />
          <text x="186" y="136" fill={INK} style={MONO} fontSize="7" letterSpacing="1.6">VOL. 07 — SAN JUAN</text>
          <text x="180" y="262" fill={INK} style={SERIF} fontSize="150" letterSpacing="-6">N°7</text>
          <line x1="186" y1="292" x2="354" y2="292" stroke={INK} strokeWidth="0.6" />
          <Lines x={186} y={306} w={120} n={4} gap={9} h={2.4} />
          <circle cx="340" cy="356" r="14" fill={BLUE} />
        </g>
      </>
    ),
  },
  posters: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} tone="#ddd5c3" />
        <g filter="url(#art-shadow)">
          <rect x="85" y="45" width="230" height="330" fill={PAPER} filter="url(#art-grain)" />
        </g>
        <rect x="160" y="36" width="80" height="20" fill="#fff" opacity="0.55" transform="rotate(-3 200 46)" />
        <text x="100" y="72" fill={INK} style={MONO} fontSize="7" letterSpacing="1.6">AFICHE / POSTER</text>
        <text x="300" y="72" fill={INK} style={MONO} fontSize="7" textAnchor="end">2026</text>
        <text x="92" y="275" fill={INK} style={SERIF} fontSize="230" letterSpacing="-14">24</text>
        <circle cx="270" cy="120" r="26" fill={BLUE} />
        <line x1="100" y1="300" x2="300" y2="300" stroke={INK} strokeWidth="0.6" />
        <Lines x={100} y={314} w={130} n={4} gap={10} h={2.6} />
        <text x="300" y="356" fill={INK} style={SERIF} fontSize="20" fontStyle="italic" textAnchor="end">Expo</text>
        <rect x="70" y="400" width="260" height="1" fill={INK} opacity="0.2" />
        <text x="70" y="420" fill="#7a7466" style={MONO} fontSize="7" letterSpacing="1.4">GRAN FORMATO — LARGE FORMAT</text>
      </>
    ),
  },
  menus: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} />
        <g transform="rotate(-3 200 250)" filter="url(#art-shadow)">
          <rect x="85" y="55" width="230" height="350" fill={PAPER} filter="url(#art-grain)" />
          <text x="200" y="118" fill={INK} style={SERIF} fontSize="46" fontStyle="italic" textAnchor="middle">Menú</text>
          <line x1="170" y1="134" x2="230" y2="134" stroke={BLUE} strokeWidth="1.6" />
          {[0, 1].map((s) => (
            <g key={s} transform={`translate(0 ${s * 120})`}>
              <rect x="108" y="160" width="60" height="4" fill={INK} />
              {[0, 1, 2, 3].map((i) => (
                <g key={i}>
                  <rect x="108" y={180 + i * 20} width={70 + ((i * 29) % 40)} height="3" fill="#9e9686" />
                  <line x1={186 + ((i * 29) % 40)} y1={182 + i * 20} x2="270" y2={182 + i * 20} stroke="#b9b19f" strokeDasharray="1 3" />
                  <rect x="276" y={180 + i * 20} width="16" height="3" fill={INK} />
                </g>
              ))}
            </g>
          ))}
        </g>
      </>
    ),
  },
  stickers: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} tone="#e0d9c8" />
        <g transform="rotate(-4 200 250)" filter="url(#art-shadow)">
          <rect x="70" y="60" width="260" height="360" fill="#f7f4ec" />
          {[0, 1, 2].map((r) =>
            [0, 1].map((c) => {
              const cx = 140 + c * 120;
              const cy = 125 + r * 112;
              const fill = (r + c) % 3 === 0 ? BLUE : (r + c) % 3 === 1 ? INK : PAPER;
              const text = fill === PAPER ? INK : PAPER;
              return r === 1 && c === 0 ? (
                <rect key={`${r}${c}`} x={cx - 48} y={cy - 34} width="96" height="68" rx="10" fill={INK} stroke="#8a8476" strokeDasharray="3 3" strokeWidth="0.8" />
              ) : (
                <g key={`${r}${c}`}>
                  <circle cx={cx} cy={cy} r="44" fill={fill} />
                  <circle cx={cx} cy={cy} r="48" fill="none" stroke="#8a8476" strokeDasharray="3 3" strokeWidth="0.8" />
                  <text x={cx} y={cy + 9} fill={text} style={SERIF} fontSize="28" fontStyle="italic" textAnchor="middle">
                    {["Hola", "Aa", "PR", "★", "N°1", "&"][r * 2 + c]}
                  </text>
                </g>
              );
            }),
          )}
          <text x="140" y="250" fill={PAPER} style={MONO} fontSize="9" letterSpacing="2" textAnchor="middle">ETIQUETA</text>
        </g>
        <g transform="rotate(18 330 420)" filter="url(#art-shadow)">
          <circle cx="330" cy="420" r="40" fill={BLUE} />
          <text x="330" y="428" fill="#fff" style={SERIF} fontSize="24" fontStyle="italic" textAnchor="middle">¡Sí!</text>
        </g>
      </>
    ),
  },
  stationery: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} />
        <g transform="rotate(-5 190 220)" filter="url(#art-shadow)">
          <rect x="70" y="40" width="230" height="310" fill={PAPER} filter="url(#art-grain)" />
          <text x="90" y="82" fill={INK} style={SERIF} fontSize="26" fontStyle="italic">Ab</text>
          <rect x="230" y="66" width="50" height="2.4" fill="#a49c8a" />
          <rect x="230" y="74" width="38" height="2.4" fill="#a49c8a" />
          <line x1="90" y1="100" x2="280" y2="100" stroke={BLUE} strokeWidth="1.2" />
          <Lines x={90} y={128} w={170} n={4} gap={10} h={2.4} />
          <Lines x={90} y={186} w={170} n={6} gap={10} h={2.4} />
          <Lines x={90} y={262} w={170} n={3} gap={10} h={2.4} />
        </g>
        <g transform="rotate(6 250 380)" filter="url(#art-shadow)">
          <rect x="130" y="320" width="250" height="140" fill={CREAM} filter="url(#art-grain)" />
          <path d="M130 320 L255 400 L380 320" fill="none" stroke="#cfc6b2" strokeWidth="1" />
          <rect x="340" y="334" width="26" height="30" fill={BLUE} />
          <text x="148" y="346" fill={INK} style={SERIF} fontSize="14" fontStyle="italic">Ab</text>
          <Lines x={220} y={418} w={110} n={3} gap={9} h={2.4} />
        </g>
      </>
    ),
  },
  invitations: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} tone="#e6dfd0" />
        <g filter="url(#art-shadow)">
          <rect x="60" y="250" width="280" height="190" fill="#ece5d4" />
          <path d="M60 250 L200 150 L340 250 Z" fill={BLUE} />
          <path d="M72 250 L200 160 L328 250 Z" fill="#3552ff" opacity="0.6" />
        </g>
        <g transform="rotate(-4 200 250)" filter="url(#art-shadow)">
          <rect x="105" y="105" width="190" height="260" fill={PAPER} filter="url(#art-grain)" />
          <rect x="115" y="115" width="170" height="240" fill="none" stroke="#bfb6a2" strokeWidth="0.6" />
          <text x="200" y="152" fill="#6b675e" style={MONO} fontSize="7" letterSpacing="2.2" textAnchor="middle">CELEBREMOS</text>
          <text x="200" y="262" fill={INK} style={SERIF} fontSize="130" fontStyle="italic" textAnchor="middle">&amp;</text>
          <line x1="175" y1="290" x2="225" y2="290" stroke={INK} strokeWidth="0.5" />
          <Lines x={150} y={306} w={100} n={3} gap={10} h={2.4} ragged={false} />
        </g>
        <path d="M60 440 L200 330 L340 440 Z" fill="#e4dccb" filter="url(#art-shadow)" />
        <path d="M60 250 L60 440 L190 345 Z" fill="#e9e2d2" />
        <path d="M340 250 L340 440 L210 345 Z" fill="#e9e2d2" />
      </>
    ),
  },
  signs: {
    vb: [400, 500],
    draw: () => (
      <>
        <Surface w={400} h={500} tone="#d9d1bf" />
        <line x1="40" y1="0" x2="60" y2="170" stroke="#8f8878" strokeWidth="1" />
        <line x1="360" y1="0" x2="340" y2="170" stroke="#8f8878" strokeWidth="1" />
        <g filter="url(#art-shadow)">
          <rect x="30" y="160" width="340" height="170" fill={INK} />
          <rect x="30" y="296" width="340" height="34" fill={BLUE} />
          {[48, 352].map((x) =>
            [178, 312].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#d8d2c4" stroke="#777" strokeWidth="1" />),
          )}
          <text x="200" y="268" fill={PAPER} style={SERIF} fontSize="92" fontStyle="italic" textAnchor="middle" letterSpacing="-2">¡Hola!</text>
          <text x="200" y="318" fill="#fff" style={MONO} fontSize="9" letterSpacing="3" textAnchor="middle">GRAN APERTURA</text>
        </g>
        <text x="30" y="380" fill="#6b675e" style={MONO} fontSize="7" letterSpacing="1.6">BANNER — 6 × 3</text>
      </>
    ),
  },
};

export function PrintArt({ variant, label, className }: { variant: ArtVariant | "hero"; label: string; className?: string }) {
  const v = variants[variant] ?? variants.posters;
  return (
    <svg
      viewBox={`0 0 ${v.vb[0]} ${v.vb[1]}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      {label && <title>{label}</title>}
      <g aria-hidden="true">{v.draw()}</g>
    </svg>
  );
}
