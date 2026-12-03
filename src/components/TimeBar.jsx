import { useEffect, useState } from 'react'
import { STORE } from '../config/store'
import { JAKIM_STARTS } from '../config/hijri-jakim'

/* Jam bergerak, tarikh Masihi dan tarikh Hijrah, mengikut waktu Malaysia (Asia/Kuala_Lumpur) */
const TZ = 'Asia/Kuala_Lumpur'
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']
const HIJRI = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jamadil Awal', 'Jamadil Akhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah']

const fmtGreg = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false, weekday: 'long' })
let fmtHijri = null
try { fmtHijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' }) } catch { /* guna pengiraan sandaran */ }

/* Sandaran: kalendar Islam tabular (jika pelayar tiada sokongan Intl islamic) */
function hijriFallback(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3
  const jd = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045 - 0.5 + 0.5
  const i2j = (iy, im, id) => id + Math.ceil(29.5 * (im - 1)) + (iy - 1) * 354 + Math.floor((3 + 11 * iy) / 30) + 1948439.5 - 1
  const j = Math.floor(jd) + 0.5
  const iy = Math.floor((30 * (j - 1948439.5) + 10646) / 10631)
  const im = Math.min(12, Math.ceil((j - (29 + i2j(iy, 1, 1))) / 29.5) + 1)
  return { y: iy, m: im, d: Math.floor(j - i2j(iy, im, 1) + 1) }
}

const DAY = 86400000
const myParts = (now) => Object.fromEntries(fmtGreg.formatToParts(now).map((x) => [x.type, x.value]))

/* ---- Tarikh Hijrah mengikut jadual rasmi JAKIM ---- */
const dayNum = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY) }
const START_RE = /^(\d{4})-(\d{1,2})\s*=\s*(\d{4}-\d{2}-\d{2})$/

/* Jadual bulan: jadual JAKIM dibakar + bulan tambahan daripada admin (admin mengatasi jika bulan sama) */
export function allStarts(extra = STORE.hijriStarts || []) {
  const map = new Map(JAKIM_STARTS.map(([y, m, g]) => [`${y}-${m}`, [y, m, g]]))
  for (const line of extra) {
    const x = START_RE.exec(String(line).trim())
    if (x) map.set(`${+x[1]}-${+x[2]}`, [+x[1], +x[2], x[3]])
  }
  return Array.from(map.values()).sort((a, b) => (a[2] < b[2] ? -1 : 1))
}

/* Semak baris tambahan dari admin. Pulangkan senarai ralat (kosong jika sah) */
export function checkStarts(lines) {
  const errs = []
  const parsed = []
  lines.forEach((line, i) => {
    const x = START_RE.exec(String(line).trim())
    if (!x) return errs.push(`Baris ${i + 1}: format mesti seperti 1448-08 = 2027-01-09.`)
    const m = +x[2]
    const g = new Date(x[3] + 'T00:00:00Z')
    if (m < 1 || m > 12) errs.push(`Baris ${i + 1}: bulan Hijrah mesti 1 hingga 12.`)
    else if (isNaN(g) || g.toISOString().slice(0, 10) !== x[3]) errs.push(`Baris ${i + 1}: tarikh Masihi tidak sah.`)
    else parsed.push([+x[1], m, x[3]])
  })
  if (!errs.length) {
    const st = allStarts(lines)
    for (let i = 0; i < st.length - 1; i++) {
      const [y1, m1, g1] = st[i], [y2, m2, g2] = st[i + 1]
      const consecutive = (y1 === y2 && m2 === m1 + 1) || (m1 === 12 && y2 === y1 + 1 && m2 === 1)
      const len = dayNum(g2) - dayNum(g1)
      if (consecutive && (len < 29 || len > 30)) errs.push(`Bulan ${y1}-${String(m1).padStart(2, '0')} bermula ${g1} dan bulan seterusnya ${g2} (${len} hari). Satu bulan Hijrah mesti 29 atau 30 hari.`)
    }
  }
  return errs
}

/* Tarikh Hijrah daripada jadual (tepat). Pulangkan { y, m, d } atau null jika di luar julat jadual */
export function hijriFromTable(iso, extra) {
  const st = allStarts(extra)
  let i = -1
  for (let k = 0; k < st.length; k++) { if (st[k][2] <= iso) i = k; else break }
  if (i < 0) return null
  const [y, m, g] = st[i]
  const diff = dayNum(iso) - dayNum(g)
  const next = st[i + 1]
  if (next) {
    const len = dayNum(next[2]) - dayNum(g)
    return diff < len && len >= 29 && len <= 30 ? { y, m, d: diff + 1 } : null
  }
  return diff <= 28 ? { y, m, d: diff + 1 } : null // bulan terakhir yang diketahui: hari 1 hingga 29 pasti
}

const isoMY = (now) => { const p = myParts(now); return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}` }

/* Anggaran (Umm al-Qura + pelarasan hari) bila di luar julat jadual JAKIM */
function hijriEstimate(now, offset = 0) {
  const shifted = new Date(now.getTime() + offset * DAY)
  const p = myParts(shifted)
  let hj = null
  try {
    if (fmtHijri) {
      const q = Object.fromEntries(fmtHijri.formatToParts(shifted).map((x) => [x.type, x.value]))
      const v = { y: parseInt(q.year || q.relatedYear, 10), m: +q.month, d: +q.day }
      if (v.y > 1300 && v.m >= 1 && v.m <= 12 && v.d >= 1) hj = v
    }
  } catch { /* abaikan */ }
  return hj || hijriFallback(+p.year, +p.month, +p.day)
}

/* Pulangkan { y, m, d, source: 'jakim' | 'anggaran', text } */
export function hijriInfo(now, offset = STORE.hijriOffset || 0, extra) {
  const t = hijriFromTable(isoMY(now), extra)
  const h = t || hijriEstimate(now, offset)
  return { ...h, source: t ? 'jakim' : 'anggaran', text: `${h.d} ${HIJRI[h.m - 1]} ${h.y} H` }
}
export const hijriText = (now, offset = 0) => hijriInfo(now, offset).text

function snapshot(now) {
  const p = myParts(now)
  const y = +p.year, m = +p.month, d = +p.day
  const h = +p.hour % 24
  const mi = +p.minute, s = +p.second
  const period = h < 12 ? 'pagi' : h < 15 ? 'tengah hari' : h < 19 ? 'petang' : 'malam'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return {
    hh: String(h12).padStart(2, '0'), mm: String(mi).padStart(2, '0'), ss: String(s).padStart(2, '0'), period,
    greg: `${HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${BULAN[m - 1]} ${y}`,
    hijri: hijriInfo(now).text,
  }
}

export default function TimeBar() {
  const [t, setT] = useState(() => snapshot(new Date()))
  useEffect(() => {
    let id
    const tick = () => {
      setT(snapshot(new Date()))
      id = setTimeout(tick, 1000 - (Date.now() % 1000) + 5) // sejajar dengan saat sebenar
    }
    id = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    return () => clearTimeout(id)
  }, [])

  return (
    <div className="timebar" role="timer" aria-label={`${t.hh}:${t.mm}:${t.ss} ${t.period}, ${t.greg}, ${t.hijri}`}>
      <div className="timebar__clock" aria-hidden="true">
        <span className="timebar__hm">{t.hh}<i className="timebar__colon">:</i>{t.mm}</span>
        <span className="timebar__ss">{t.ss}</span>
        <span className="timebar__pd">{t.period}</span>
      </div>
      <div className="timebar__dates" aria-hidden="true">
        <span className="timebar__d">{t.greg}</span>
        <span className="timebar__dot" />
        <span className="timebar__d timebar__d--h">{t.hijri}</span>
      </div>
    </div>
  )
}
