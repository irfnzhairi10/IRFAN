import { PRODUCTS, SHIPPING, isPromoActive } from '../config/store'
import { formatRM } from '../lib/utils'

const untilText = (iso) => new Date(iso + 'T12:00:00+08:00').toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' })

/* Tulisan bergerak (gaya berita) di bawah jam. Ubah ayat di bawah mengikut keperluan promosi. */
export default function Ticker() {
  const promo = PRODUCTS[0].variants.find(isPromoActive)
  const free = SHIPPING.freeShippingThreshold
  const items = [
    <span key="a">Dapatkan sekarang selagi promosi berjalan</span>,
    <span key="b">Dapatkan hadiah istimewa dengan harga promosi</span>,
    promo && <span key="c">Harga promosi sehingga <b>{untilText(promo.promoUntil)}</b></span>,
    free ? <span key="d">{`Penghantaran percuma untuk pembelian ${formatRM(free)} ke atas`}</span> : null,
    <span key="e">Stok terhad, jangan terlepas!</span>,
  ].filter(Boolean)
  const row = (hidden) => (
    <ul className="ticker__row" aria-hidden={hidden || undefined}>
      {items.map((it, i) => <li key={i}>{it}<i className="ticker__dia" aria-hidden="true" /></li>)}
    </ul>
  )
  return (
    <div className="ticker" role="marquee" aria-label="Promosi">
      <div className="ticker__track">{row(false)}{row(true)}</div>
    </div>
  )
}
