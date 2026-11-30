import { useEffect, useState } from 'react'
import { STORE } from '../config/store'

/* Jam bergerak, tarikh Masihi dan tarikh Hijrah, mengikut waktu Malaysia (Asia/Kuala_Lumpur) */
const TZ = 'Asia/Kuala_Lumpur'
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']
const HIJRI = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah']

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

/* Tarikh Hijrah bagi masa tertentu, dengan pelarasan hari (offset). Pulangkan { d, m, y } */
export function hijriFor(now, offset = 0) {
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
export const hijriText = (now, offset = 0) => { const h = hijriFor(now, offset); return `${h.d} ${HIJRI[h.m - 1]} ${h.y} H` }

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
    hijri: hijriText(now, STORE.hijriOffset || 0),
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
