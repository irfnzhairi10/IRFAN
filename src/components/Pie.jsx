import { useState } from 'react'

/* Carta pai (donat) berwarna. Palet kategori tetap, mengikut susunan (tidak diulang); hirisan ke-7 dan seterusnya dilipat ke "Lain-lain".
   Semua nilai juga ditulis dalam legenda, jadi maklumat tidak bergantung pada warna sahaja. */
export const PIE_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17']
const OTHER = '#9c9c9c'

const pt = (cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)]
function sector(cx, cy, R, r, a0, a1) {
  const [x0, y0] = pt(cx, cy, R, a0), [x1, y1] = pt(cx, cy, R, a1), [x2, y2] = pt(cx, cy, r, a1), [x3, y3] = pt(cx, cy, r, a0)
  const big = a1 - a0 > Math.PI ? 1 : 0
  return `M${x0} ${y0}A${R} ${R} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${big} 0 ${x3} ${y3}Z`
}

/* rows: [{ label, value, note }]  - value > 0 sahaja dipaparkan. */
export function pieSlices(rows, max = 6) {
  const list = rows.filter((r) => r.value > 0)
  const top = list.slice(0, max)
  const rest = list.slice(max)
  const out = top.map((r, i) => ({ ...r, color: PIE_COLORS[i] }))
  if (rest.length) out.push({ label: `Lain-lain (${rest.length})`, value: rest.reduce((a, r) => a + r.value, 0), note: '', color: OTHER })
  return out
}

export default function Pie({ rows, unit = '', centerLabel = 'Jumlah', fmtValue = (v) => v, empty = 'Belum ada data.' }) {
  const [hi, setHi] = useState(-1)
  const slices = pieSlices(rows)
  const total = slices.reduce((a, s) => a + s.value, 0)
  if (!total) return <p className="ad-muted">{empty}</p>
  const S = 200, C = S / 2, R = 92, r = 56
  let a = 0
  const arcs = slices.map((s) => { const a0 = a; a += (s.value / total) * Math.PI * 2; return [a0, a] })
  const cur = hi >= 0 ? slices[hi] : null
  return (
    <div className="pie">
      <div className="pie__chart">
        <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={slices.map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`).join(', ')}>
          {slices.length === 1
            ? <circle cx={C} cy={C} r={(R + r) / 2} fill="none" stroke={slices[0].color} strokeWidth={R - r} />
            : slices.map((s, i) => (
              <path key={s.label} d={sector(C, C, hi === i ? R + 4 : R, r, arcs[i][0], arcs[i][1])} fill={s.color} stroke="#fff" strokeWidth="2" strokeLinejoin="round"
                opacity={hi >= 0 && hi !== i ? 0.45 : 1} onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(-1)} onClick={() => setHi(hi === i ? -1 : i)} style={{ cursor: 'pointer', transition: 'opacity .15s' }} />
            ))}
        </svg>
        <div className="pie__c" aria-hidden="true">
          <b>{cur ? `${((cur.value / total) * 100).toFixed(cur.value / total < 0.1 ? 1 : 0)}%` : fmtValue(total)}</b>
          <span>{cur ? cur.label : centerLabel}</span>
        </div>
      </div>
      <ul className="pie__leg">
        {slices.map((s, i) => (
          <li key={s.label} className={hi === i ? 'on' : ''} onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(-1)} onClick={() => setHi(hi === i ? -1 : i)}>
            <i style={{ background: s.color }} />
            <span className="pie__n">{s.label}</span>
            <b>{fmtValue(s.value)}{unit ? ` ${unit}` : ''} <em>{((s.value / total) * 100).toFixed(s.value / total < 0.1 ? 1 : 0)}%</em></b>
            {s.note ? <small>{s.note}</small> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
