import { useEffect, useRef, useState } from 'react'
import { SHIPPING, STATES, STORE } from '../config/store'
import { buildWhatsAppMessage, formatRM, orderRef, validate, whatsappLink } from '../lib/utils'
import { useCart } from '../state/CartContext'
import { Qty } from './Product'
import { Threads } from './Art'

const EMPTY = { name: '', phone: '', address: '', postcode: '', state: '', notes: '' }
const FORM_KEY = 'qave-form-v1'

function loadForm() {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(FORM_KEY) || '{}'), notes: '' } } catch { return EMPTY }
}

function Field({ k, label, children, errors }) {
  return (
    <div className={`field ${errors[k] ? 'err' : ''}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      {children}
      {errors[k] && <small role="alert">{errors[k]}</small>}
    </div>
  )
}

export default function CartDrawer() {
  const cart = useCart()
  const { open, view, setView, lines, subtotal, closeCart } = cart
  const [form, setForm] = useState(loadForm)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const panel = useRef(null)

  useEffect(() => {
    document.body.classList.toggle('lock', open)
    if (open) setTimeout(() => panel.current?.focus(), 50)
    const onKey = (e) => e.key === 'Escape' && closeCart()
    if (open) window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('lock') }
  }, [open, closeCart])

  const ship = cart.shippingFor(form.state)
  const total = subtotal + (ship.fee || 0)
  const toFree = SHIPPING.freeShippingThreshold > 0 ? Math.max(0, SHIPPING.freeShippingThreshold - subtotal) : 0

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector('.field.err input, .field.err select, .field.err textarea')?.focus())
      return
    }
    const ref = orderRef()
    const msg = buildWhatsAppMessage({ lines, subtotal, shipping: ship, total, form, ref })
    const url = whatsappLink(msg)
    try { localStorage.setItem(FORM_KEY, JSON.stringify({ ...form, notes: '' })) } catch { /* abaikan */ }
    setSent({ ref, url })
    setView('done')
    window.open(url, '_blank', 'noopener')
  }

  const finish = () => { cart.clear(); setSent(null); setForm((f) => ({ ...f, notes: '' })); setView('cart'); closeCart() }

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
            <div className="done__mark" aria-hidden="true"><Threads count={12} seed={4} w={160} h={100} /></div>
            <h3>Hampir siap!</h3>
            <p>WhatsApp telah dibuka dengan pesanan anda. Sila tekan <b>Hantar</b> dalam WhatsApp untuk melengkapkan pesanan.</p>
            <p className="done__ref">No. rujukan: <b>{sent.ref}</b></p>
            <a className="btn btn--burgundy" href={sent.url} target="_blank" rel="noopener noreferrer">BUKA WHATSAPP SEMULA</a>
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
                        <div className="lines__img" aria-hidden="true"><Threads count={14} seed={l.variant.price} w={100} h={100} spread={0.9} /></div>
                        <div className="lines__info">
                          <h3>{l.product.name}</h3>
                          <p>{l.variant.label} · {formatRM(l.variant.price)}</p>
                          <div className="lines__row">
                            <Qty value={l.qty} label={`Kuantiti ${l.variant.label}`} onChange={(d) => cart.changeQty(l.productId, l.variantId, d)} />
                            <button className="link" onClick={() => cart.remove(l.productId, l.variantId)}>Buang</button>
                          </div>
                        </div>
                        <strong>{formatRM(l.lineTotal)}</strong>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {lines.length > 0 && (
              <footer className="drawer__foot">
                <div className="sum"><span>Jumlah kecil</span><b>{formatRM(subtotal)}</b></div>
                <p className="muted">Kos penghantaran dikira semasa checkout.</p>
                <button className="btn btn--burgundy btn--block" onClick={() => setView('checkout')}>TERUSKAN KE CHECKOUT</button>
              </footer>
            )}
          </>
        )}

        {view === 'checkout' && (
          <form className="drawer__form" onSubmit={submit} noValidate>
            <div className="drawer__body">
              <h3 className="sub">Maklumat Penghantaran</h3>
              <Field errors={errors} k="name" label="Nama penuh">
                <input id="f-name" autoComplete="name" value={form.name} onChange={set('name')} placeholder="Nama penerima" />
              </Field>
              <Field errors={errors} k="phone" label="No. telefon">
                <input id="f-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} placeholder="012-345 6789" />
              </Field>
              <Field errors={errors} k="address" label="Alamat penuh">
                <textarea id="f-address" rows="3" autoComplete="street-address" value={form.address} onChange={set('address')} placeholder="No. rumah, jalan, taman, bandar" />
              </Field>
              <div className="field-row">
                <Field errors={errors} k="postcode" label="Poskod">
                  <input id="f-postcode" inputMode="numeric" maxLength={5} autoComplete="postal-code" value={form.postcode} onChange={set('postcode')} placeholder="43000" />
                </Field>
                <Field errors={errors} k="state" label="Negeri">
                  <select id="f-state" autoComplete="address-level1" value={form.state} onChange={set('state')}>
                    <option value="">Pilih negeri</option>
                    {STATES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </Field>
              </div>
              <Field errors={errors} k="notes" label="Catatan pesanan (pilihan)">
                <textarea id="f-notes" rows="2" value={form.notes} onChange={set('notes')} placeholder="Cth: Hantar waktu pejabat, hadiah, dan lain-lain" />
              </Field>

              <h3 className="sub">Ringkasan Pesanan</h3>
              <ul className="mini">
                {lines.map((l) => (
                  <li key={l.productId + l.variantId}>
                    <span>{l.qty} × {l.product.name} <em>({l.variant.label})</em></span>
                    <b>{formatRM(l.lineTotal)}</b>
                  </li>
                ))}
              </ul>
              <div className="totals">
                <div><span>Jumlah kecil</span><b>{formatRM(subtotal)}</b></div>
                <div>
                  <span>Penghantaran{ship.label && <em> ({ship.label})</em>}</span>
                  <b>{ship.fee === null ? 'Pilih negeri' : ship.free ? 'PERCUMA' : formatRM(ship.fee)}</b>
                </div>
                <div className="totals__t"><span>Jumlah</span><b>{ship.fee === null ? formatRM(subtotal) : formatRM(total)}</b></div>
              </div>
              <p className="muted">Pembayaran dimaklumkan oleh {STORE.brand} melalui WhatsApp selepas pesanan disahkan.</p>
            </div>
            <footer className="drawer__foot">
              <button type="submit" className="btn btn--wa btn--block" disabled={!lines.length}>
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
