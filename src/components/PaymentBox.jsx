import { useState } from 'react'
import { STORE, IMAGES } from '../config/store'
import { formatRM, whatsappLink } from '../lib/utils'
import { useCart } from '../state/CartContext'

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'
    document.body.appendChild(ta); ta.select(); let ok = false
    try { ok = document.execCommand('copy') } catch { /* abaikan */ }
    ta.remove(); return ok
  }
}

/* Butiran bayaran selepas pesanan dihantar + hantar resit melalui WhatsApp */
export default function PaymentBox({ amount, orderRef }) {
  const { notify } = useCart()
  const [qr, setQr] = useState(false)
  const pay = STORE.payment
  const receiptMsg = `Resit pembayaran untuk pesanan ${orderRef}.\nJumlah: ${formatRM(amount)}\nSaya lampirkan gambar resit di bawah.`

  const onCopy = async () => notify((await copy(pay.accountNo)) ? 'No. akaun disalin' : 'Tidak dapat salin. Salin secara manual')

  return (
    <section className="pay" aria-label="Maklumat pembayaran">
      <h3 className="pay__h">Buat Pembayaran</h3>
      <p className="pay__amt">{formatRM(amount)}</p>
      <dl className="pay__dl">
        <dt>Bank</dt><dd>{pay.bank}</dd>
        <dt>Nama akaun</dt><dd>{pay.accountName}</dd>
        <dt>No. akaun</dt>
        <dd><b className="pay__no">{pay.accountNo}</b> <button type="button" className="pay__copy" onClick={onCopy}>Salin</button></dd>
      </dl>

      {IMAGES.duitnowQr && (
        <>
          <button type="button" className="pay__qrbtn" aria-expanded={qr} onClick={() => setQr(!qr)}>{qr ? 'Sembunyi kod QR' : 'Atau imbas kod QR DuitNow'}</button>
          {qr && (
            <figure className="pay__qr">
              <img src={IMAGES.duitnowQr} alt={`Kod QR DuitNow ${pay.accountName}`} width="320" />
              <figcaption>Imbas dengan app bank atau e-wallet anda. Tekan lama untuk simpan gambar.</figcaption>
            </figure>
          )}
        </>
      )}

      <ol className="pay__steps">
        <li>Buat pembayaran sebanyak <b>{formatRM(amount)}</b>.</li>
        <li>Ambil gambar skrin <b>resit</b> pembayaran.</li>
        <li>Hantar resit melalui WhatsApp di bawah untuk pengesahan.</li>
      </ol>
      <a className="btn btn--wa btn--block" href={whatsappLink(receiptMsg)} target="_blank" rel="noopener noreferrer">SAYA DAH BAYAR · HANTAR RESIT</a>
      <p className="pay__note">Pesanan anda disahkan selepas resit diterima.</p>
    </section>
  )
}

/* Pelanggan memilih sendiri: bayar sekarang (pindahan) atau bayar kemudian / tunai */
export function PayChoice({ amount, orderRef, initial = 'now' }) {
  const [mode, setMode] = useState(initial)
  const laterMsg = `Pesanan ${orderRef}: BELUM BAYAR.\nJumlah: ${formatRM(amount)}\nSaya belum bayar lagi. Saya akan bayar selepas ini dan hantar resit.`
  return (
    <div className="paychoice">
      <p className="paychoice__q">Status bayaran anda?</p>
      <div className="paychoice__seg" role="radiogroup" aria-label="Pilihan bayaran">
        <button type="button" role="radio" aria-checked={mode === 'now'} className={mode === 'now' ? 'on' : ''} onClick={() => setMode('now')}>Bayar sekarang</button>
        <button type="button" role="radio" aria-checked={mode === 'later'} className={mode === 'later' ? 'on' : ''} onClick={() => setMode('later')}>Belum bayar</button>
      </div>
      {mode === 'now' ? <PaymentBox amount={amount} orderRef={orderRef} /> : (
        <section className="pay pay--later" aria-label="Bayar kemudian atau tunai">
          <h3 className="pay__h">Pesanan direkodkan</h3>
          <p className="pay__amt">{formatRM(amount)}</p>
          <p className="pay__txt">Pesanan anda dicatat sebagai <b>belum bayar</b>. Anda boleh membuat bayaran bila-bila masa selepas ini. Pesanan hanya dibungkus dan dihantar selepas bayaran diterima.</p>
          <a className="btn btn--wa btn--block" href={whatsappLink(laterMsg)} target="_blank" rel="noopener noreferrer">MAKLUMKAN KAMI (WHATSAPP)</a>
          <p className="pay__note">Selepas bayar, hantar resit di WhatsApp untuk kami sahkan.</p>
          <button type="button" className="link pay__switch" onClick={() => setMode('now')}>Nak bayar sekarang? Tekan di sini</button>
        </section>
      )}
    </div>
  )
}
