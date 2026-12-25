import { useState, useEffect, useRef } from 'react'
import { PRODUCTS, IMAGES, SITE, INCLUDE_IMAGES, VARIANT_PHOTOS, isPromoActive, stokOf } from '../config/store'

const untilText = (iso) => new Date(iso + 'T12:00:00+08:00').toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' })
import { formatRM } from '../lib/utils'
import { useCart } from '../state/CartContext'
import { Jar, Threads, Visual } from './Art'
import PromoLine from './PromoLine'
import DayCode from './DayCode'
import Slider from './Slider'

export const QTY_MAX = 999

/* Pemilih kuantiti: tekan + / − atau taip terus bilangan (cth. 28). onSet(n) menerima nombor sah 1..999 */
function Qty({ value, onChange, onSet, label = 'Kuantiti', min = 1, max = QTY_MAX }) {
  const [txt, setTxt] = useState(String(value))
  const [focus, setFocus] = useState(false)
  const shown = focus ? txt : String(value)
  const commit = (raw) => {
    const n = parseInt(String(raw).replace(/\D/g, ''), 10)
    const v = Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : value
    if (onSet) onSet(v); else onChange(v - value)
    setTxt(String(v))
  }
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(-1)} aria-label="Kurangkan" disabled={value <= min}>−</button>
      <input className="qty__in" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" aria-label={`${label}, taip bilangan`} value={shown}
        onFocus={(e) => { setFocus(true); setTxt(String(value)); e.target.select() }}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 3); setTxt(v); if (v !== '' && +v >= min && onSet) onSet(Math.min(max, +v)) }}
        onBlur={() => { setFocus(false); commit(txt) }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      <button type="button" onClick={() => onChange(1)} aria-label="Tambah" disabled={value >= max}>+</button>
    </div>
  )
}
export { Qty }

export default function Product({ product = PRODUCTS[0] }) {
  const { add, buyNow } = useCart()
  const [vid, setVid] = useState(product.variants[0].id)
  const [qty, setQty] = useState(1)
  const [slide, setSlide] = useState(0)
  const variant = product.variants.find((v) => v.id === vid)
  const qMax = stokOf(variant) == null ? QTY_MAX : Math.max(1, stokOf(variant))

  const slides = [
    { slot: 'productMain', alt: 'Balang QAVE Premium Iranian Saffron Super Negin', el: <div className="pslide pslide--jar"><Jar className="pjar" id="prod" /></div> },
    { slot: 'productSet', alt: 'Tiga balang QAVE Super Negin', el: <div className="pslide pslide--jar"><Jar className="pjar" id="prod2" /></div> },
    { slot: 'productBack', alt: 'Label belakang balang dengan cara guna saffron', el: <div className="pslide pslide--jar"><Jar className="pjar" id="prod3" /></div> },
    { slot: 'productThreads', alt: 'Helaian saffron merah dari dekat', el: <div className="pslide pslide--threads"><Threads count={70} seed={77} w={500} h={500} spread={1.1} /></div> },
  ].filter((s, i) => i === 0 || IMAGES[s.slot])
  /* Foto khas varian (cth. bekas 1g): gantikan gambar pertama dengan foto sebenar, kekalkan gambar helaian */
  const photos = VARIANT_PHOTOS[vid]
  const gallery = photos
    ? [...photos.map((ph) => ({ photo: ph.src, alt: ph.alt })), ...slides.filter((s) => s.slot === 'productThreads')]
    : slides
  const cur = gallery[Math.min(slide, gallery.length - 1)]

  /* Gambar bergerak sendiri; ditahan 10 saat selepas pelanggan memilih / meleret sendiri */
  const holdRef = useRef(0)
  const thumbsRef = useRef(null)
  const touchX = useRef(null)
  const n = gallery.length
  const pick = (i) => { holdRef.current = Date.now() + 10000; setSlide(((i % n) + n) % n) }
  useEffect(() => {
    if (n < 2 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return
    const id = setInterval(() => {
      if (document.hidden || Date.now() < holdRef.current) return
      setSlide((s) => (s + 1) % n)
    }, 3800)
    return () => clearInterval(id)
  }, [n, vid])
  useEffect(() => {
    const box = thumbsRef.current, b = box && box.children[Math.min(slide, n - 1)]
    if (box && b) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' })
  }, [slide, vid, n])

  return (
    <section className="sec product" id="produk">
      <div className="wrap">
        {SITE.promoLine && <div className="promostrip reveal"><PromoLine text={SITE.promoLine} tone="dark" /></div>}
        {IMAGES.collection && (
          <figure className="collection reveal">
            <Slider images={[].concat(IMAGES.collection)} alt="Koleksi QAVE Super Negin: bekas hitam 5g, maroon 3g dan perak 1g disusun bertingkat" />
          </figure>
        )}
        <div className="sec__head">
          <p className="eyebrow reveal">Koleksi</p>
          <h2 className="h2 reveal">{product.name}</h2>
        </div>

        <div className="product__grid">
          <div className="gallery reveal">
            <div className="gallery__stage"
              onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
              onTouchEnd={(e) => { const x0 = touchX.current; touchX.current = null; if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) pick(slide + (dx < 0 ? 1 : -1)) }}>
              {cur.photo
                ? <div className="visual gallery__main gallery__main--photo" key={vid + slide} role="img" aria-label={cur.alt}><img src={cur.photo} alt={cur.alt} decoding="async" /></div>
                : <Visual slot={cur.slot} alt={cur.alt} className="gallery__main" key={vid + slide}>{cur.el}</Visual>}
            </div>
            <div className="gallery__thumbs" role="tablist" aria-label="Gambar produk" ref={thumbsRef}>
              {gallery.map((s, i) => (
                <button key={i} role="tab" aria-selected={slide === i} aria-label={`Gambar ${i + 1}`} className={slide === i ? 'on' : ''} onClick={() => pick(i)}>
                  {s.photo ? <div className="visual thumb"><img src={s.photo} alt="" loading="lazy" /></div> : <Visual slot={s.slot} alt="" className="thumb">{s.el}</Visual>}
                </button>
              ))}
            </div>
          </div>

          <div className="buy reveal">
            <p className="buy__tag">{product.tagline}</p>
            <p className="buy__price" aria-live="polite">
              {isPromoActive(variant) && <s className="buy__was">{formatRM(variant.regular)}</s>}
              {formatRM(variant.price)} <small>/ {variant.name} · {variant.weight}</small>
            </p>
            {isPromoActive(variant) && (
              <p className="buy__promo"><b>Harga promosi</b> sehingga {untilText(variant.saleUntil)} · jimat {formatRM(variant.regular - variant.sale)}</p>
            )}
            {stokOf(variant) != null && (stokOf(variant) > 0
              ? <p className={`buy__stock ${stokOf(variant) <= 10 ? 'low' : ''}`}><i aria-hidden="true" />Stok tersedia: <b>{stokOf(variant)}</b> unit</p>
              : <p className="buy__stock out"><i aria-hidden="true" />Stok habis</p>)}
            <DayCode />
            <p className="buy__desc">{product.description}</p>

            <fieldset className="weights">
              <legend>Pilih pakej</legend>
              <div className="weights__row">
                {product.variants.map((v) => (
                  <label key={v.id} className={`chip ${vid === v.id ? 'on' : ''}`}>
                    <input type="radio" name="weight" value={v.id} checked={vid === v.id} onChange={() => { setVid(v.id); setSlide(0) }} />
                    <span className="chip__n">{v.name.replace('QAVE ', '')}</span>
                    <span className="chip__w">{v.weight}</span>
                    {isPromoActive(v) && <s className="chip__was">{formatRM(v.regular)}</s>}
                    <span className="chip__p">{formatRM(v.price)}</span>
                    {stokOf(v) != null && <span className={`chip__st ${stokOf(v) === 0 ? 'out' : ''}`}>{stokOf(v) > 0 ? <><span>Stok</span> {stokOf(v)}</> : <span>Habis</span>}</span>}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="pack" key={variant.id}>
              <p className="pack__t">Kandungan pakej {variant.name}</p>
              {variant.concept && <p className="pack__c">{variant.concept}</p>}
              <ul>{variant.includes.map((x) => <li key={x}>{x}</li>)}</ul>
              <div className="pack__imgs">
                {variant.includes.map((x) => { const m = INCLUDE_IMAGES.find((g) => g.re.test(x)); return m ? { m, x } : null }).filter(Boolean).filter((v, i, a) => a.findIndex((w) => w.m.src === v.m.src) === i).map(({ m, x }) => (
                  <figure key={m.src}><img src={m.src} alt={m.label} loading="lazy" /><figcaption>{x.replace(/^\d+\s*×\s*/, '')}</figcaption></figure>
                ))}
              </div>
            </div>

            <div className="buy__qty">
              <span>Kuantiti</span>
              <Qty value={qty} max={qMax} onChange={(d) => setQty((q) => Math.max(1, Math.min(qMax, q + d)))} onSet={(n) => setQty(Math.min(n, qMax))} />
              <strong className="buy__sub">{formatRM(variant.price * qty)}</strong>
            </div>

            <div className="buy__actions">
              <button className="btn btn--outline" disabled={stokOf(variant) === 0} onClick={() => add(product.id, vid, qty)}>{stokOf(variant) === 0 ? 'STOK HABIS' : 'TAMBAH KE TROLI'}</button>
              <button className="btn btn--burgundy" disabled={stokOf(variant) === 0} onClick={() => buyNow(product.id, vid, qty)}>BELI SEKARANG</button>
            </div>

            <ul className="buy__list">
              {product.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
