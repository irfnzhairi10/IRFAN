import { useEffect, useState } from 'react'
import { DAY_CODES } from '../config/store'
import { checkKod, fmtKod, myToday } from '../lib/promo'
import { useCart } from '../state/CartContext'
import { copyText } from './PaymentBox'

/* Kod umum untuk hari kembar (cth 12.12): dipaparkan automatik pada hari itu sahaja (waktu Malaysia).
   Pelanggan salin dan tampal sendiri di kotak kod. Dipaparkan hanya jika kod itu memang aktif. */
export default function DayCode({ tone = 'light' }) {
  const { notify, promo } = useCart()
  const today = myToday()
  const d = DAY_CODES.find((x) => x.on === today)
  const [live, setLive] = useState(false)
  useEffect(() => {
    let off = false
    setLive(false)
    if (d) checkKod(d.kod).then((r) => { if (!off) setLive(!!r) }).catch(() => {})
    return () => { off = true }
  }, [d && d.kod])
  if (!d || !live || promo) return null
  const copy = async () => notify((await copyText(d.kod)) ? 'Kod disalin. Tampal di kotak kod.' : 'Tidak dapat salin. Taip kod secara manual')
  return (
    <div className={`daycode daycode--${tone}`} role="note">
      <p className="daycode__t"><b>{d.title}</b> · Penghantaran PERCUMA, tanpa minimum pembelian</p>
      <div className="daycode__row">
        <code>{fmtKod(d.kod)}</code>
        <button type="button" className="daycode__copy" onClick={copy}>Salin kod</button>
      </div>
      <p className="daycode__n">Tampal kod ini di kotak "Ada kod diskaun?" dalam troli. Sah hari ini sahaja.</p>
    </div>
  )
}
