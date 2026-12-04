import { useEffect, useRef, useState } from 'react'
import { SHIPPING, STATES, STORE, CART_IMAGES, isPromoActive } from '../config/store'
import { buildWhatsAppMessage, formatRM, orderRef, validate, whatsappLink, FIELD_LABELS, stateForPostcode } from '../lib/utils'
import { fmtKod, promoLabel } from '../lib/promo'
import { useCart } from '../state/CartContext'
import { Qty } from './Product'
import { Threads } from './Art'
import saffronDone from '../assets/saffron-done.webp'
import { PayChoice } from './PaymentBox'

const EMPTY = { name: '', phone: '', address: '', postcode: '', state: '', notes: '' }
const FORM_KEY = 'qave-form-v1'
const ORDER_FIELDS = ['name', 'phone', 'address', 'postcode', 'state']

function loadForm() {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(FORM_KEY) || '{}'), notes: '' } } catch { return EMPTY }
}

function Field({ k, label, children, error, warn }) {
  return (
    <div className={`field ${error ? 'err' : ''} ${!error && warn ? 'warn' : ''}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {children}
      {error ? <small role="alert">{error}</small> : warn ? <small className="warnmsg" role="status">{warn}</small> : null}
    </div>
  )
}

function PromoBox() {
  const { promo, discount, subtotal, promoWarn, applyPromo, clearPromo } = useCart()
  const [val, setVal] = useState('')
  const [msg, setMsg] = useState(null) // { ok, text }
  const [busy, setBusy] = useState(false)

  if (promo) {
    return (
      <div className="promobox">
        <p className="promobox__ok" role="status">
          Kod <b>{fmtKod(promo.kod)}</b> diterima: {promo.t === 'ship' ? 'penghantaran percuma' : `diskaun ${promoLabel(promo)}`}
          {subtotal && discount > 0 ? <> (−{formatRM(discount)})</> : null}
        </p>
        {promoWarn && <p className="promobox__bad" role="alert">{promoWarn}</p>}
        <button type="button" className="link" onClick={() => { clearPromo(); setVal(''); setMsg(null) }}>Buang kod</button>
      </div>
    )
  }
  const submit = async () => {
    setBusy(true)
    const r = await applyPromo(val)
    setBusy(false)
    setMsg(r.ok ? null : { ok: false, text: r.msg })
  }
  return (
    <div className="promobox">
      <label htmlFor="f-promo">Ada kod diskaun?</label>
      <div className="promobox__row">
        <input id="f-promo" value={val} maxLength={14} autoCapitalize="characters" autoComplete="off" spellCheck="false" placeholder="XXXX-XXXX"
          onChange={(e) => { setVal(e.target.value); setMsg(null) }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit() } }} />
        <button type="button" className="btn btn--outline" onClick={submit} disabled={busy}>{busy ? '...' : 'GUNA'}</button>
      </div>
      {msg && <p className="promobox__bad" role="alert">{msg.text}</p>}
      <p className="promobox__wa">Dapatkan kod diskaun di WhatsApp kami. <a href={`https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent('Salam QAVE, saya nak tanya tentang kod diskaun.')}`} target="_blank" rel="noopener noreferrer">Minta kod di WhatsApp</a></p>
    </div>
  )
}

export default function CartDrawer() {
  const cart = useCart()
  const { open, view, setView, lines, subtotal, discount, promo, freeShipPromo, promoWarn, closeCart } = cart
  const [form, setForm] = useState(loadForm)
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [sent, setSent] = useState(null)
  const [payPref, setPayPref] = useState('now')
  const panel = useRef(null)

  useEffect(() => {
    document.body.classList.toggle('lock', open)
    if (open) setTimeout(() => panel.current?.focus(), 50)
    const onKey = (e) => e.key === 'Escape' && closeCart()
    if (open) window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('lock') }
  }, [open, closeCart])

  const { errors, warnings } = validate(form)
  const ship = cart.shippingFor(form.state)
  const total = subtotal - discount + (ship.fee || 0)
  const toFree = SHIPPING.freeShippingThreshold > 0 && !freeShipPromo ? Math.max(0, SHIPPING.freeShippingThreshold - subtotal) : 0
  const afterDisc = subtotal - discount
  const freeNow = freeShipPromo || (SHIPPING.freeShippingThreshold > 0 && subtotal >= SHIPPING.freeShippingThreshold)
  const westFee = SHIPPING.zones.west.fee
  const eastFee = SHIPPING.zones.east.fee
  const show = (k) => attempted || touched[k]
  const errOf = (k) => (show(k) ? errors[k] : undefined)
  const warnOf = (k) => (show('postcode') || show('state') ? warnings[k] : undefined)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }))
  const onPostcode = (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 5)
    setForm((f) => ({ ...f, postcode: v, state: f.state || (v.length === 5 && stateForPostcode(v)) || f.state }))
  }

  const errList = ORDER_FIELDS.concat('notes').filter((k) => errors[k])
  const emptyCart = lines.length === 0

  const submit = (e) => {
    e.preventDefault()
    setAttempted(true)
    if (emptyCart || errList.length) {
      requestAnimationFrame(() => {
        const el = document.querySelector('.field.err input, .field.err select, .field.err textarea')
        if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
        else document.querySelector('.problems')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      })
      return
    }
    const ref = orderRef()
    const msg = buildWhatsAppMessage({ lines, subtotal, discount, promo, freeShipPromo, shipping: ship, total, form, ref, payChoice: payPref })
    const url = whatsappLink(msg)
    try { localStorage.setItem(FORM_KEY, JSON.stringify({ ...form, notes: '' })) } catch { /* abaikan */ }
    setSent({ ref, url, amount: total, pay: payPref, jars: [...new Set(lines.map((l) => l.variantId))].filter((v) => CART_IMAGES[v]).slice(0, 3) })
    setView('done')
    window.open(url, '_blank', 'noopener')
  }

  const finish = () => {
    cart.clear(); cart.clearPromo(); setSent(null); setPayPref('now'); setAttempted(false); setTouched({})
    setForm((f) => ({ ...f, notes: '' })); setView('cart'); closeCart()
  }

  const DiscRow = () => (promo && discount > 0 ? (
    <div className="totals__d"><span>Diskaun <em>({fmtKod(promo.kod)})</em></span><b>−{formatRM(discount)}</b></div>
  ) : promo && freeShipPromo ? (
    <div className="totals__d"><span>Kod <em>({fmtKod(promo.kod)})</em></span><b>Penghantaran percuma</b></div>
  ) : null)

  return (
    <div className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="drawer__scrim" onClick={closeCart} />
      <aside className="drawer__panel" role="dialog" aria-modal="true" aria-label="Troli belian" tabIndex={-1} ref={panel}>
        <header className="drawer__head">
          {view === 'checkout' ? (
            <button className="link" onClick={() => setView('cart')}>← Troli</button>
          ) : (
            <h2>{view === 'done' ? 'Pesanan Anda' : 'Troli Anda'}</h2>
          )}
          {view === 'checkout' && <h2 className="drawer__title">Checkout</h2>}
          <button className="x" onClick={closeCart} aria-label="Tutup troli">×</button>
        </header>

        {view === 'done' && sent && (
          <div className="drawer__body done">
            <div className={`done__jars n${(sent.jars || []).length || 1}`} aria-hidden="true">
              {(sent.jars && sent.jars.length ? sent.jars : [null]).map((v, i) => <img key={v || 'x'} src={v ? CART_IMAGES[v] : saffronDone} alt="" style={{ zIndex: i + 1 }} />)}
            </div>
            <h3>Hampir siap!</h3>
            <p>WhatsApp telah dibuka dengan pesanan anda. Sila tekan <b>Hantar</b> dalam WhatsApp, kemudian buat pembayaran di bawah.</p>
            <p className="done__ref">No. rujukan: <b>{sent.ref}</b></p>
            <PayChoice amount={sent.amount} orderRef={sent.ref} initial={sent.pay} />
            <a className="btn btn--outline" href={sent.url} target="_blank" rel="noopener noreferrer">BUKA WHATSAPP PESANAN SEMULA</a>
            <button className="btn btn--outline" onClick={finish}>SELESAI</button>
            <button className="link" onClick={() => setView('checkout')}>Edit maklumat pesanan</button>
          </div>
        )}

        {view === 'cart' && (
          <>
            <div className="drawer__body">
              {lines.length === 0 ? (
                <div className="empty">
                  <p>Troli anda masih kosong.</p>
                  <a href="#produk" className="btn btn--burgundy" onClick={closeCart}>LIHAT PRODUK</a>
                </div>
              ) : (
                <>
                  {toFree > 0 && <p className="freebar">Tambah <b>{formatRM(toFree)}</b> lagi untuk penghantaran percuma.</p>}
                  {toFree === 0 && SHIPPING.freeShippingThreshold > 0 && <p className="freebar ok">Anda layak untuk penghantaran percuma.</p>}
                  <ul className="lines">
                    {lines.map((l) => (
                      <li key={l.productId + l.variantId}>
                        <div className="lines__img" aria-hidden="true">{CART_IMAGES[l.variantId] ? <img src={CART_IMAGES[l.variantId]} alt="" /> : l.product.images?.[0] ? <img src={typeof l.product.images[0] === 'string' ? l.product.images[0] : l.product.images[0].src} alt="" /> : <Threads count={14} seed={l.variant.price} w={100} h={100} spread={0.9} />}</div>
                        <div className="lines__info">
                          <h3>{l.product.name}</h3>
                          <p>{l.variant.label} · {isPromoActive(l.variant) && <s>{formatRM(l.variant.regular)}</s>} {formatRM(l.variant.price)}</p>
                          <div className="lines__row">
                            <Qty value={l.qty} label={`Kuantiti ${l.variant.label}`} onChange={(d) => cart.changeQty(l.productId, l.variantId, d)} onSet={(n) => cart.setQty(l.productId, l.variantId, n)} />
                            <button className="link" onClick={() => cart.remove(l.productId, l.variantId)}>Buang</button>
                          </div>
                        </div>
                        <strong>{formatRM(l.lineTotal)}</strong>
                      </li>
                    ))}
                  </ul>
                  <PromoBox />
                </>
              )}
            </div>
            {lines.length > 0 && (
              <footer className="drawer__foot">
                {discount > 0 && <div className="sum sum--d"><span>Diskaun</span><b>−{formatRM(discount)}</b></div>}
                <div className="sum"><span>Jumlah kecil</span><b>{formatRM(afterDisc)}</b></div>
                {freeNow ? (
                  <div className="sum sum--d"><span>Penghantaran</span><b>PERCUMA</b></div>
                ) : (
                  <div className="shipest">
                    <div className="sum"><span>Penghantaran</span><b>{westFee === eastFee ? formatRM(westFee) : `dari ${formatRM(westFee)}`}</b></div>
                    <p className="muted">{SHIPPING.zones.west.label}: {formatRM(westFee)}{westFee !== eastFee ? <> · {SHIPPING.zones.east.label}: {formatRM(eastFee)}</> : null}</p>
                  </div>
                )}
                <div className="sum sum--t"><span>{freeNow ? 'Jumlah' : 'Jumlah (dari)'}</span><b>{formatRM(afterDisc + (freeNow ? 0 : westFee))}</b></div>
                {!freeNow && <p className="muted">Kos tepat dikira mengikut negeri anda di checkout.</p>}
                <button className="btn btn--burgundy btn--block" onClick={() => setView('checkout')}>TERUSKAN KE CHECKOUT</button>
              </footer>
            )}
          </>
        )}

        {view === 'checkout' && (
          <form className="drawer__form" onSubmit={submit} noValidate>
            <div className="drawer__body">
              {emptyCart && (
                <p className="problems problems--warn" role="alert">Troli anda kosong. Sila tambah produk dahulu sebelum menghantar pesanan.</p>
              )}
              <h3 className="sub">Maklumat Penghantaran</h3>
              <Field k="name" label="Nama penuh" error={errOf('name')}>
                <input id="f-name" autoComplete="name" value={form.name} onChange={set('name')} onBlur={blur('name')} placeholder="Nama penerima" aria-invalid={!!errOf('name')} />
              </Field>
              <Field k="phone" label="No. telefon" error={errOf('phone')}>
                <input id="f-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} onBlur={blur('phone')} placeholder="012-345 6789" aria-invalid={!!errOf('phone')} />
              </Field>
              <Field k="address" label="Alamat penuh" error={errOf('address')}>
                <textarea id="f-address" rows="3" autoComplete="street-address" value={form.address} onChange={set('address')} onBlur={blur('address')} placeholder="No. rumah, jalan, taman, bandar" aria-invalid={!!errOf('address')} />
              </Field>
              <div className="field-row">
                <Field k="postcode" label="Poskod" error={errOf('postcode')}>
                  <input id="f-postcode" inputMode="numeric" maxLength={5} autoComplete="postal-code" value={form.postcode} onChange={onPostcode} onBlur={blur('postcode')} placeholder="43000" aria-invalid={!!errOf('postcode')} />
                </Field>
                <Field k="state" label="Negeri" error={errOf('state')} warn={warnOf('state')}>
                  <select id="f-state" autoComplete="address-level1" value={form.state} onChange={set('state')} onBlur={blur('state')} aria-invalid={!!errOf('state')}>
                    <option value="">Pilih negeri</option>
                    {STATES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </Field>
              </div>
              <Field k="notes" label="Catatan pesanan (pilihan)" error={errOf('notes')}>
                <textarea id="f-notes" rows="2" value={form.notes} onChange={set('notes')} placeholder="Cth: Hantar waktu pejabat, hadiah, dan lain-lain" />
              </Field>

              <h3 className="sub">Bayaran</h3>
              <div className="paypick" role="radiogroup" aria-label="Pilihan bayaran">
                <label className={payPref === 'now' ? 'on' : ''}>
                  <input type="radio" name="paypref" checked={payPref === 'now'} onChange={() => setPayPref('now')} />
                  <b>Dah / nak bayar sekarang</b><span>Pindahan bank atau DuitNow, kemudian hantar resit.</span>
                </label>
                <label className={payPref === 'later' ? 'on' : ''}>
                  <input type="radio" name="paypref" checked={payPref === 'later'} onChange={() => setPayPref('later')} />
                  <b>Belum bayar</b><span>Tempah dulu, bayar bila-bila selepas ini. Pesanan dihantar selepas bayaran diterima.</span>
                </label>
              </div>

              <h3 className="sub">Ringkasan Pesanan</h3>
              <ul className="mini">
                {lines.map((l) => (
                  <li key={l.productId + l.variantId}>
                    <span>{l.qty} × {l.product.name} <em>({l.variant.label})</em></span>
                    <b>{formatRM(l.lineTotal)}</b>
                  </li>
                ))}
              </ul>
              <PromoBox />
              <div className="totals">
                <div><span>Jumlah kecil</span><b>{formatRM(subtotal)}</b></div>
                <DiscRow />
                <div>
                  <span>Penghantaran{ship.label && <em> ({ship.label})</em>}</span>
                  <b>{ship.fee === null ? (freeNow ? 'PERCUMA' : (westFee === eastFee ? formatRM(westFee) : `${formatRM(westFee)} – ${formatRM(eastFee)}`)) : ship.free ? 'PERCUMA' : formatRM(ship.fee)}</b>
                </div>
                <div className="totals__t"><span>{ship.fee === null && !freeNow ? 'Jumlah (dari)' : 'Jumlah'}</span><b>{ship.fee === null ? formatRM(afterDisc + (freeNow ? 0 : westFee)) : formatRM(total)}</b></div>
                {ship.fee === null && !freeNow && <p className="muted">Pilih negeri untuk kos penghantaran yang tepat.</p>}
              </div>

              {/* Kotak amaran: apa yang belum lengkap / salah */}
              {errList.length > 0 && (attempted || Object.keys(touched).length > 0) ? (
                <div className="problems problems--bad" role="alert">
                  <b>Sila betulkan sebelum menghantar:</b>
                  <ul>{errList.map((k) => <li key={k}><button type="button" onClick={() => document.getElementById(`f-${k}`)?.focus()}>{FIELD_LABELS[k]}</button>: {errors[k]}</li>)}</ul>
                </div>
              ) : errList.length === 0 && !emptyCart ? (
                <div className="problems problems--ok" role="status">Semua maklumat lengkap. Sedia dihantar melalui WhatsApp.</div>
              ) : (
                <div className="problems problems--info">Sila isi nama, no. telefon, alamat penuh, poskod dan negeri.</div>
              )}
              {Object.values(warnings).length > 0 && errList.length === 0 && (
                <div className="problems problems--warn" role="status">{Object.values(warnings).join(' ')}</div>
              )}
              <p className="muted">Selepas pesanan dihantar, butiran bayaran dan kod QR akan dipaparkan. Hantar resit melalui WhatsApp untuk pengesahan.</p>
            </div>
            <footer className="drawer__foot">
              <button type="submit" className="btn btn--wa btn--block">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.4.2.5.3.1.3.1.8-.1 1.4Z" /></svg>
                HANTAR VIA WHATSAPP
              </button>
            </footer>
          </form>
        )}
      </aside>
    </div>
  )
}
