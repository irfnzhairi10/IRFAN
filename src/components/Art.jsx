/* Visual ilustrasi QAVE (SVG) — ringan, tajam di semua skrin.
   Ganti dengan foto sebenar melalui IMAGES dalam src/config/store.js */
import { IMAGES } from '../config/store'

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Slot gambar: guna foto jika ditetapkan, jika tidak paparkan ilustrasi */
export function Visual({ slot, alt, className = '', children }) {
  const src = IMAGES[slot]
  return (
    <div className={`visual ${className}`} role="img" aria-label={alt}>
      {src ? <img src={src} alt={alt} loading="lazy" decoding="async" /> : children}
    </div>
  )
}

/* Helaian saffron */
export function Threads({ count = 40, seed = 3, w = 400, h = 300, spread = 1, len = 1, tip = true, className = '', ...rest }) {
  const r = rng(seed)
  const paths = Array.from({ length: count }, (_, i) => {
    const cx = w / 2 + (r() - 0.5) * w * 0.7 * spread
    const cy = h / 2 + (r() - 0.5) * h * 0.6 * spread
    const ang = r() * Math.PI * 2
    const l = (60 + r() * 90) * len
    const bend = (r() - 0.5) * 70
    const x1 = cx - Math.cos(ang) * l / 2
    const y1 = cy - Math.sin(ang) * l / 2
    const x2 = cx + Math.cos(ang) * l / 2
    const y2 = cy + Math.sin(ang) * l / 2
    const mx = (x1 + x2) / 2 - Math.sin(ang) * bend
    const my = (y1 + y2) / 2 + Math.cos(ang) * bend
    return { d: `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, x2, y2, mx, my, ang, i, sw: 1.2 + r() * 1.1 }
  })
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice" {...rest}>
      <defs>
        <linearGradient id={`tg${seed}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5e0f1e" />
          <stop offset="0.7" stopColor="#8c1d28" />
          <stop offset="1" stopColor="#c0392b" />
        </linearGradient>
      </defs>
      {paths.map((p) => (
        <g key={p.i}>
          <path d={p.d} fill="none" stroke={`url(#tg${seed})`} strokeWidth={p.sw} strokeLinecap="round" opacity="0.95" />
          {tip && <path d={`M${(p.x2 - Math.cos(p.ang) * 14).toFixed(1)} ${(p.y2 - Math.sin(p.ang) * 14).toFixed(1)} L${p.x2.toFixed(1)} ${p.y2.toFixed(1)}`} stroke="#d4562f" strokeWidth={p.sw + 1.1} strokeLinecap="round" opacity="0.9" />}
        </g>
      ))}
    </svg>
  )
}

/* Balang saffron QAVE */
export function Jar({ className = '', id = 'j' }) {
  return (
    <svg viewBox="0 0 300 420" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fffdf8" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#f3ece0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e6dccb" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`${id}lid`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d7240" />
          <stop offset="0.3" stopColor="#d9c28a" />
          <stop offset="0.55" stopColor="#b99a59" />
          <stop offset="1" stopColor="#7a6234" />
        </linearGradient>
        <linearGradient id={`${id}label`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4d1426" />
          <stop offset="0.4" stopColor="#6f2338" />
          <stop offset="1" stopColor="#4a1225" />
        </linearGradient>
        <clipPath id={`${id}clip`}><rect x="62" y="112" width="176" height="268" rx="30" /></clipPath>
        <radialGradient id={`${id}shadow`}><stop offset="0" stopColor="#302820" stopOpacity="0.32" /><stop offset="1" stopColor="#302820" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="150" cy="398" rx="118" ry="14" fill={`url(#${id}shadow)`} />
      {/* badan kaca */}
      <rect x="62" y="112" width="176" height="268" rx="30" fill={`url(#${id}glass)`} stroke="#d8ccb6" strokeWidth="1.5" />
      {/* helaian di dalam */}
      <g clipPath={`url(#${id}clip)`}>
        <g transform="translate(40 232) scale(0.55 0.55)"><Threads width="400" height="260" count={140} seed={11} w={400} h={260} spread={1.2} len={0.9} tip={false} /></g>
        <rect x="62" y="112" width="176" height="268" fill={`url(#${id}glass)`} opacity="0.35" />
      </g>
      {/* leher & penutup */}
      <rect x="86" y="92" width="128" height="24" rx="6" fill="#e9dfcc" stroke="#d1c4a8" />
      <rect x="82" y="40" width="136" height="62" rx="9" fill={`url(#${id}lid)`} />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={92 + i * 9.7} y1="46" x2={92 + i * 9.7} y2="96" stroke="#5d4a22" strokeOpacity="0.22" strokeWidth="1" />)}
      <rect x="82" y="40" width="136" height="7" rx="3.5" fill="#fff" opacity="0.28" />
      {/* label */}
      <rect x="86" y="196" width="128" height="132" rx="3" fill={`url(#${id}label)`} />
      <rect x="92" y="202" width="116" height="120" rx="2" fill="none" stroke="#b99a59" strokeWidth="0.8" opacity="0.8" />
      <text x="150" y="246" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="30" letterSpacing="7" fill="#e5d3a2" fontWeight="500">QAVE</text>
      <line x1="126" y1="257" x2="174" y2="257" stroke="#b99a59" strokeWidth="0.8" />
      <text x="150" y="276" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="7.6" letterSpacing="2.6" fill="#e8dcc0">SUPER NEGIN</text>
      <text x="150" y="289" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="6.2" letterSpacing="2.2" fill="#c9b27a">IRANIAN SAFFRON</text>
      <text x="150" y="312" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="5.6" letterSpacing="2" fill="#c9b27a" opacity="0.85">OFFICIAL</text>
      {/* kilauan */}
      <rect x="76" y="128" width="11" height="228" rx="5.5" fill="#fff" opacity="0.5" />
      <rect x="222" y="140" width="4" height="190" rx="2" fill="#fff" opacity="0.28" />
    </svg>
  )
}

/* Bunga crocus (saffron) */
export function Crocus({ className = '', seed = 1 }) {
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`cp${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a98aa8" /><stop offset="1" stopColor="#6e4a74" />
        </linearGradient>
      </defs>
      <path d="M100 215 C98 170 102 150 100 120" stroke="#7d8560" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M100 205 C80 170 62 140 54 100" stroke="#8d9568" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M100 205 C120 168 140 140 148 98" stroke="#8d9568" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M100 124 C62 112 46 70 70 36 C96 52 104 90 100 124Z" fill={`url(#cp${seed})`} opacity="0.9" />
      <path d="M100 124 C138 112 154 70 130 36 C104 52 96 90 100 124Z" fill={`url(#cp${seed})`} opacity="0.9" />
      <path d="M100 126 C74 100 80 52 100 24 C120 52 126 100 100 126Z" fill="#8a6a8c" />
      <path d="M100 118 C92 90 94 60 100 40" stroke="#d8c7da" strokeWidth="1" fill="none" opacity="0.6" />
      <path d="M100 122 C94 98 90 82 84 70" stroke="#c4412f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M100 122 C100 96 100 80 100 66" stroke="#c4412f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M100 122 C106 98 110 82 116 70" stroke="#c4412f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="84" cy="70" r="2.6" fill="#e0603a" /><circle cx="100" cy="66" r="2.6" fill="#e0603a" /><circle cx="116" cy="70" r="2.6" fill="#e0603a" />
    </svg>
  )
}

/* Ladang crocus Iran saat senja */
export function Field({ className = '' }) {
  const r = rng(7)
  const rows = []
  for (let row = 0; row < 7; row++) {
    const y = 270 + row * row * 6 + row * 18
    const s = 0.22 + row * 0.2
    const n = 4 + row * 2
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 + (r() - 0.5) * 0.6) / n) * 640 - 20
      rows.push({ x, y, s, k: `${row}-${i}`, c: r() > 0.5 ? '#9b7a9f' : '#826089' })
    }
  }
  return (
    <svg viewBox="0 0 600 560" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efd7c4" /><stop offset="0.55" stopColor="#f6e4cf" /><stop offset="1" stopColor="#f7f3eb" />
        </linearGradient>
        <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9b48c" /><stop offset="1" stopColor="#8f7b57" />
        </linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#fff6dc" stopOpacity="0.95" /><stop offset="1" stopColor="#fff6dc" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="600" height="560" fill="url(#sky)" />
      <circle cx="400" cy="190" r="150" fill="url(#sun)" />
      <path d="M0 250 L90 170 L150 215 L250 120 L340 210 L420 160 L520 225 L600 175 V300 H0Z" fill="#b89a9a" opacity="0.55" />
      <path d="M0 280 L110 215 L200 255 L310 190 L420 258 L520 215 L600 250 V320 H0Z" fill="#8d5f6c" opacity="0.6" />
      <rect y="262" width="600" height="300" fill="url(#gnd)" />
      <rect y="262" width="600" height="300" fill="#641e32" opacity="0.08" />
      {rows.map((f) => (
        <g key={f.k} transform={`translate(${f.x} ${f.y}) scale(${f.s}) translate(-100 -215)`}>
          <path d="M100 215 C98 170 102 150 100 120" stroke="#6f7752" strokeWidth="6" fill="none" />
          <path d="M100 126 C74 100 80 52 100 24 C120 52 126 100 100 126Z" fill={f.c} />
          <path d="M100 124 C62 112 46 70 70 36 C96 52 104 90 100 124Z" fill={f.c} opacity="0.85" />
          <path d="M100 124 C138 112 154 70 130 36 C104 52 96 90 100 124Z" fill={f.c} opacity="0.85" />
          <circle cx="100" cy="80" r="7" fill="#c4412f" />
        </g>
      ))}
    </svg>
  )
}

/* Hidangan: air, teh, masakan, minuman kreatif */
export function Dish({ kind = 'water', className = '' }) {
  const bg = { water: '#efe4d0', tea: '#e8dcc6', cooking: '#ecdfc9', creative: '#e9d7d2' }[kind]
  return (
    <svg viewBox="0 0 400 480" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`d-${kind}-liq`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0b33d" /><stop offset="1" stopColor="#d9791c" />
        </linearGradient>
        <linearGradient id={`d-${kind}-gl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="1" stopColor="#fff" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`d-${kind}-lt`} cx="0.3" cy="0.2" r="0.9"><stop offset="0" stopColor="#fff8ea" stopOpacity="0.9" /><stop offset="1" stopColor="#fff8ea" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="480" fill={bg} />
      <rect width="400" height="480" fill={`url(#d-${kind}-lt)`} />
      <rect y="330" width="400" height="150" fill="#302820" opacity="0.05" />
      {kind === 'water' && (
        <g>
          <ellipse cx="200" cy="392" rx="96" ry="12" fill="#302820" opacity="0.18" />
          <path d="M138 150 H262 L252 385 Q250 395 240 395 H160 Q150 395 148 385Z" fill={`url(#d-${kind}-gl)`} stroke="#cfc3ac" strokeWidth="1.5" />
          <path d="M143 218 H257 L251 383 Q249 392 240 392 H160 Q151 392 149 383Z" fill={`url(#d-${kind}-liq)`} opacity="0.92" />
          <ellipse cx="200" cy="218" rx="57" ry="7" fill="#f7c65a" />
          <g transform="translate(150 250) scale(0.25)"><Threads width="400" height="400" count={24} seed={5} w={400} h={400} tip={false} /></g>
          <rect x="152" y="160" width="8" height="215" rx="4" fill="#fff" opacity="0.55" />
          <g transform="translate(262 372)"><ellipse rx="22" ry="5" fill="#302820" opacity="0.12" /><Threads width="60" height="20" count={9} seed={9} w={60} h={20} /></g>
        </g>
      )}
      {kind === 'tea' && (
        <g>
          <ellipse cx="200" cy="378" rx="150" ry="22" fill="#302820" opacity="0.14" />
          <ellipse cx="200" cy="366" rx="140" ry="24" fill="#fbf7ee" stroke="#ddd0b8" />
          <path d="M120 280 H280 Q278 355 200 362 Q122 355 120 280Z" fill="#fffdf8" stroke="#ddd0b8" strokeWidth="1.5" />
          <ellipse cx="200" cy="280" rx="80" ry="14" fill="#fbf4e3" stroke="#ddd0b8" />
          <ellipse cx="200" cy="282" rx="70" ry="10" fill="#e08a1d" />
          <path d="M280 296 q42 4 38 34 q-4 24 -40 18" fill="none" stroke="#e1d5bd" strokeWidth="7" strokeLinecap="round" />
          <path d="M170 235 q-8 -22 4 -42 M200 232 q8 -24 -4 -48 M230 235 q-8 -22 4 -38" stroke="#fff" strokeWidth="3.4" fill="none" opacity="0.65" strokeLinecap="round" />
          <g transform="translate(300 330)"><Threads width="70" height="30" count={8} seed={2} w={70} h={30} /></g>
        </g>
      )}
      {kind === 'cooking' && (
        <g>
          <ellipse cx="200" cy="388" rx="158" ry="24" fill="#302820" opacity="0.16" />
          <ellipse cx="200" cy="360" rx="156" ry="46" fill="#fbf7ee" stroke="#ddd0b8" strokeWidth="1.5" />
          <ellipse cx="200" cy="356" rx="112" ry="32" fill="#f4e8cc" />
          <path d="M92 352 Q130 270 200 262 Q272 270 308 352 Q200 388 92 352Z" fill="#f2cf72" />
          <path d="M120 340 Q150 290 200 284 Q250 290 280 340" fill="#f7dc8a" />
          {Array.from({ length: 34 }, (_, i) => { const r2 = rng(i + 40); return <ellipse key={i} cx={125 + r2() * 150} cy={296 + r2() * 46} rx="5" ry="1.8" fill="#fff7dc" opacity="0.7" transform={`rotate(${r2() * 180} ${125 + r2() * 150} ${296})`} /> })}
          <g transform="translate(100 250)"><Threads width="200" height="80" count={30} seed={21} w={200} h={80} len={0.55} spread={0.9} /></g>
          <circle cx="262" cy="305" r="8" fill="#9aa062" /><circle cx="140" cy="318" r="6" fill="#9aa062" />
        </g>
      )}
      {kind === 'creative' && (
        <g>
          <ellipse cx="200" cy="392" rx="84" ry="11" fill="#302820" opacity="0.18" />
          <path d="M142 130 H258 L246 388 H154Z" fill={`url(#d-${kind}-gl)`} stroke="#d6c8c0" strokeWidth="1.5" />
          <path d="M150 300 H250 L246 386 H154Z" fill="#f0b33d" opacity="0.9" />
          <path d="M148 236 H252 L250 300 H150Z" fill="#f7efe0" opacity="0.95" />
          <path d="M145 176 H255 L252 236 H148Z" fill="#e7a7a2" opacity="0.85" />
          {[[170, 190], [214, 206], [190, 262], [228, 276], [176, 330], [220, 350]].map(([x, y], i) => <rect key={i} x={x} y={y} width="26" height="26" rx="5" fill="#fff" opacity="0.4" transform={`rotate(${i * 13} ${x} ${y})`} />)}
          <path d="M214 90 L226 300" stroke="#641e32" strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(160 118)"><Threads width="90" height="30" count={9} seed={14} w={90} h={30} /></g>
          <rect x="152" y="142" width="8" height="230" rx="4" fill="#fff" opacity="0.5" />
        </g>
      )}
    </svg>
  )
}
