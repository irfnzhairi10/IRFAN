import { useEffect, useRef, useState } from 'react'

/* Years End Sales: kiraan detik gaya jam flip sehingga 31/12 jam 11.59.59 malam (waktu Malaysia) */
const END = Date.parse('2026-12-31T23:59:59+08:00')
const left = () => Math.max(0, END - Date.now())

/* satu kad digit: separuh atas/bawah dengan lipatan bila nilai berubah */
function Flip({ v }) {
  const prev = useRef(v)
  const [old, setOld] = useState(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (prev.current !== v) { setOld(prev.current); setN((x) => x + 1); prev.current = v }
  }, [v])
  const o = old == null ? v : old
  return (
    <span className="fl" aria-hidden="true">
      <span className="fl__h fl__u"><b>{v}</b></span>
      <span className="fl__h fl__l"><b>{o}</b></span>
      {old != null && <span key={'t' + n} className="fl__h fl__u fl__ft"><b>{old}</b></span>}
      {old != null && <span key={'b' + n} className="fl__h fl__l fl__fb"><b>{v}</b></span>}
    </span>
  )
}

const Group = ({ label, digits }) => (
  <span className="yes__g"><em>{label}</em><span className="yes__d">{digits.map((d, i) => <Flip key={i} v={d} />)}</span></span>
)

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
  const two = (n) => String(n).padStart(2, '0').split('')
  const hh = String(h).padStart(2, '0').split('')
  return (
    <div className="yes" role="timer" aria-label={`Years End Sales. ${h} jam ${m} minit lagi sehingga 31/12`}>
      <p className="yes__t">Years End Sales</p>
      <div className="yes__row">
        <Group label="Jam" digits={hh} /><i className="yes__c" aria-hidden="true" />
        <Group label="Minit" digits={two(m)} /><i className="yes__c" aria-hidden="true" />
        <Group label="Saat" digits={two(sec)} />
      </div>
      <p className="yes__s" aria-hidden="true">sehingga 31/12</p>
    </div>
  )
}
