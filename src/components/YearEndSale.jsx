import { useEffect, useState } from 'react'

/* Years End Sales: kira detik sehingga 31/12 jam 11.59.59 malam (waktu Malaysia) */
const END = Date.parse('2026-12-31T23:59:59+08:00')
const pad = (n) => String(n).padStart(2, '0')
const left = () => Math.max(0, END - Date.now())

export default function YearEndSale() {
  const [ms, setMs] = useState(left)
  useEffect(() => {
    let id
    const tick = () => { setMs(left()); id = setTimeout(tick, 1000 - (Date.now() % 1000) + 5) }
    id = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    return () => clearTimeout(id)
  }, [])
  if (ms <= 0) return null
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  return (
    <div className="yes" role="timer" aria-label={`Years End Sales. ${h} jam ${m} minit lagi sehingga 31/12`}>
      <p className="yes__t">Years End Sales</p>
      <div className="yes__c" aria-hidden="true">
        <span className="yes__h">{h}</span>
        <span className="yes__u">jam lagi</span>
        <span className="yes__ms">{pad(m)}<i>:</i>{pad(sec)}</span>
      </div>
      <p className="yes__s" aria-hidden="true">sehingga 31/12</p>
    </div>
  )
}
