import { useState } from 'react'
import { STORE, IMAGES } from '../config/store'
import { decodeReceipt, receiptDate, rmText, savePdf } from '../lib/receipt'
import './receipt.css'

export default function Receipt({ code }) {
  const r = decodeReceipt(code)
  const [msg, setMsg] = useState('')
  if (!r) {
    return (
      <div className="rc rc--empty">
        <h1>Resit tidak sah</h1>
        <p>Pautan resit ini tidak lengkap atau telah rosak. Sila minta pautan baharu daripada kami melalui WhatsApp.</p>
        <a className="btn btn--burgundy" href="#atas">KE KEDAI</a>
      </div>
    )
  }
  const dl = async () => { setMsg(''); try { const s = await savePdf(r); setMsg(s === 'declined' ? '' : 'PDF resit disimpan.') } catch { setMsg('PDF tidak dapat disimpan. Cuba lagi, atau tangkap skrin resit ini.') } }
  return (
    <div className="rc">
      <article className="rc__paper">
        <header className="rc__head">
          <img src={IMAGES.logo} alt="" width="46" height="46" />
          <div><b>QAVE</b><span>PREMIUM IRANIAN SAFFRON SUPER NEGIN</span></div>
        </header>
        <h1>Resit Pembelian</h1>
        <dl className="rc__meta">
          <dt>No. rujukan</dt><dd>{r.ref}</dd>
          <dt>Tarikh</dt><dd>{receiptDate(r.d)}</dd>
          <dt>Nama</dt><dd>{String(r.n).toUpperCase()}</dd>
          {r.p && (<><dt>Telefon</dt><dd>{r.p}</dd></>)}
          {r.s && (<><dt>Negeri</dt><dd>{r.s}</dd></>)}
          <dt>Bayaran</dt><dd className="rc__paid">Sudah dibayar</dd>
        </dl>
        <ul className="rc__items">
          {r.items.map(([n, q, u, l], i) => (
            <li key={i}><div><b>{n}</b><span>{q} × {rmText(u)}</span></div><em>{rmText(l)}</em></li>
          ))}
        </ul>
        <div className="rc__tot">
          <div><span>Jumlah kecil</span><b>{rmText(r.sub)}</b></div>
          {r.disc > 0 && <div><span>Diskaun{r.kod ? ` (${r.kod})` : ''}</span><b>−{rmText(r.disc)}</b></div>}
          <div><span>Penghantaran</span><b>{r.ship === 0 ? 'PERCUMA' : rmText(r.ship)}</b></div>
          <div className="rc__grand"><span>Jumlah dibayar</span><b>{rmText(r.total)}</b></div>
        </div>
        <div className="rc__stamp" aria-hidden="true"><b>PAID</b><span>SUDAH DIBAYAR</span></div>
        <p className="rc__thanks">Terima kasih kerana memilih QAVE Official.</p>
        <p className="rc__co">QAVE ialah jenama daripada <b>{STORE.company.name}</b><br />{STORE.company.regNo}</p>
        <p className="rc__auto">This is an electronically generated receipt.</p>
      </article>
      <button className="btn btn--burgundy rc__dl" onClick={dl}>MUAT TURUN PDF RESIT</button>
      {msg && <p className="rc__msg" role="status">{msg}</p>}
      <p className="rc__help">Ada pertanyaan? <a href={`https://wa.me/${STORE.whatsappNumber}`} target="_blank" rel="noopener noreferrer">Hubungi kami di WhatsApp</a> · <a href="#atas">Ke kedai</a></p>
    </div>
  )
}
