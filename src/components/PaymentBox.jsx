import { useState } from 'react'
import { STORE, IMAGES } from '../config/store'
import { formatRM } from '../lib/utils'
import { useCart } from '../state/CartContext'

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'
    document.body.appendChild(ta); ta.select(); let ok = false
    try { ok = document.execCommand('copy') } catch { /* abaikan */ }
    ta.remove(); return ok
  }
}

/* Bayar dahulu, kemudian satu butang menghantar senarai pesanan penuh ke WhatsApp syarikat */
export default function PaymentBox({ amount, orderRef, url, mail }) {
  const { notify } = useCart()
  const [qr, setQr] = useState(false)
  const pay = STORE.payment

  const onCopy = async () => notify((await copyText(pay.accountNo)) ? 'No. akaun disalin' : 'Tidak dapat salin. Salin secara manual')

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
        <li>Buat pembayaran sebanyak <b>{formatRM(amount)}</b>. Letak <b>{orderRef}</b> sebagai rujukan pindahan jika boleh.</li>
        <li>Simpan gambar skrin <b>resit</b> pembayaran.</li>
        <li>Tekan butang di bawah. WhatsApp akan dibuka dengan senarai pesanan penuh anda, kemudian tekan <b>Hantar</b> dan lampirkan resit.</li>
      </ol>
      <a className="btn btn--wa btn--block" href={url} target="_blank" rel="noopener noreferrer">SAYA DAH BAYAR · HANTAR PESANAN</a>
      {mail && <a className="btn btn--outline btn--block pay__mail" href={mail} target="_blank" rel="noopener noreferrer">Hantar juga ke emel kami</a>}
      <p className="pay__note">Pesanan hanya sampai kepada kami selepas butang ini ditekan. Pesanan dibungkus dan dihantar selepas bayaran disahkan.</p>
    </section>
  )
}
