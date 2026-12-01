import { useState } from 'react'
import { PRODUCTS } from '../config/store'
import { formatRM } from '../lib/utils'
import { useCart } from '../state/CartContext'
import Slider from './Slider'
import { Qty, QTY_MAX } from './Product'

function Card({ p }) {
  const { add, buyNow } = useCart()
  const [qty, setQty] = useState(1)
  const v = p.variants[0]
  return (
    <article className="addon reveal">
      <div className="addon__media"><Slider images={p.images} alt={p.alt || p.name} /></div>
      <div className="addon__body">
        <p className="addon__tag">{p.tagline}</p>
        <h3 className="addon__name">{p.name}</h3>
        <p className="addon__price">{formatRM(v.price)}</p>
        <ul className="addon__list">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
        <div className="addon__buy">
          <Qty value={qty} label={`Kuantiti ${p.name}`} onChange={(d) => setQty((q) => Math.max(1, Math.min(QTY_MAX, q + d)))} onSet={setQty} />
          <button className="btn btn--outline" onClick={() => add(p.id, v.id, qty)}>TAMBAH KE TROLI</button>
        </div>
        <button className="link addon__now" onClick={() => buyNow(p.id, v.id, qty)}>Beli sekarang · {formatRM(v.price * qty)}</button>
      </div>
    </article>
  )
}

export default function Addons() {
  const list = PRODUCTS.filter((p) => p.addon && !p.hidden)
  if (!list.length) return null
  return (
    <section className="sec addons" id="tambahan">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Tambahan</p>
          <h2 className="h2 reveal">Lengkapkan Pengalaman <em>Saffron Anda.</em></h2>
        </div>
        <div className="addons__grid">{list.map((p) => <Card key={p.id} p={p} />)}</div>
      </div>
    </section>
  )
}
