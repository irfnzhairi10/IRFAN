import { useMemo, useState } from 'react'
import { STORE } from '../config/store'
import { rm } from '../lib/admin'
import { fmtKod } from '../lib/promo'
import { receiptFromOrder, receiptUrl, savePdf } from '../lib/receipt'

export const SHIP = [['diterima', 'Diterima'], ['dipos', 'Dipos'], ['penghantaran', 'Dalam penghantaran'], ['selesai', 'Selesai']]
export const KURIER = ['Pos Laju', 'J&T Express', 'Ninja Van', 'DHL eCommerce', 'Flash Express', 'Lain-lain']
/* Nilai lama (baru, dibungkus, dihantar) dipetakan kepada langkah baharu */
export const normStatus = (s) => ({ baru: 'diterima', dibungkus: 'diterima', dihantar: 'dipos' }[s] || s || 'diterima')
export const statusLabel = (s) => (s === 'dibatal' ? 'Dibatalkan' : (SHIP.find((x) => x[0] === s) || SHIP[0])[1])

const waPhone = (t) => {
  let d = String(t || '').replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('60')) return d
  if (d.startsWith('0')) return '6' + d
  if (d.startsWith('1') && d.length >= 9 && d.length <= 10) return '60' + d
  return d
}
const dt = (ts) => new Date(ts).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const phoneText = () => `+${STORE.whatsappNumber.slice(0, 2)} ${STORE.whatsappNumber.slice(2, 4)}-${STORE.whatsappNumber.slice(4, 8)} ${STORE.whatsappNumber.slice(8)}`

/* Mesej WhatsApp kepada pelanggan bagi setiap langkah (boleh disunting sebelum dihantar) */
export function shipMsg(o, status = normStatus(o.hantar)) {
  const head = `Salam ${o.nama} 🌿\n\n`
  const trk = `Kurier: ${o.kurier || '-'}\nNo. tracking: ${o.tracking || '-'}`
  const items = (o.items || []).map((i) => `- ${i.nama} × ${i.qty}`).join('\n')
  if (status === 'dipos') return `${head}Pesanan anda (${o.ref}) telah DIPOS 📦\n\n${trk}\n\nSila simpan no. tracking ini untuk semakan. Kami akan maklumkan bila bungkusan dalam penghantaran.${o.bayar === 'sudah' ? `\n\nResit pembelian anda (PDF): ${receiptUrl(receiptFromOrder(o))}` : ''}\n\nTerima kasih!`
  if (status === 'penghantaran') return `${head}Pesanan anda (${o.ref}) kini DALAM PENGHANTARAN 🚚\n\n${trk}\n\nSila pastikan ada orang di alamat untuk menerima bungkusan. Terima kasih!`
  if (status === 'selesai') {
    const link = STORE.shareUrl ? `\n\nJika sudi, kongsikan ulasan jujur anda di sini: ${STORE.shareUrl.split('#')[0]}#ulasan` : ''
    return `${head}Pesanan anda (${o.ref}) telah SELESAI ✅\n\nTerima kasih kerana memilih ${STORE.brand}. Semoga anda menikmati saffron ini. Jika ada sebarang pertanyaan, hubungi kami di ${phoneText()}.${link}\n\nTerima kasih. 🤍`
  }
  if (status === 'dibatal') return `${head}Pesanan anda (${o.ref}) telah DIBATALKAN. Jika ini tidak dijangka atau anda ingin bertanya, sila hubungi kami di ${phoneText()}.`
  const pay = o.bayar === 'sudah' ? 'Pembayaran anda telah kami terima ✅'
    : o.bayar === 'deposit' ? `Deposit ${rm(o.deposit)} telah kami terima. Baki ${rm(Math.max(0, (o.total || 0) - (o.deposit || 0)))} masih perlu dijelaskan.`
    : 'Pembayaran belum kami terima. Sila hantar gambar resit di sini selepas membuat bayaran.'
  return `${head}Terima kasih kerana membuat pesanan di ${STORE.brand}. Pesanan anda (No. rujukan: ${o.ref}) telah kami TERIMA ✅\n\n🛒 Pesanan:\n${items}\n\nJumlah: ${rm(o.total)}${o.kod ? ` (kod ${fmtKod(o.kod)}, diskaun ${rm(o.diskaun)})` : ''}\n${pay}\n\nKami akan maklumkan bila pesanan anda dipos. Terima kasih!`
}

export const receiptMsg = (o) => `Salam ${o.nama} 🌿\n\nTerima kasih. Pembayaran pesanan anda (${o.ref}) telah kami terima ✅\n\nBerikut resit pembelian anda. Buka pautan ini dan tekan MUAT TURUN PDF RESIT:\n${receiptUrl(receiptFromOrder(o))}\n\nTerima kasih kerana memilih ${STORE.brand}. 🤍`

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select()
    let ok = false; try { ok = document.execCommand('copy') } catch { /* abaikan */ }
    ta.remove(); return ok
  }
}

function ShipCard({ o, db, bad, ok }) {
  const paid = o.bayar === 'sudah'
  const st = normStatus(o.hantar)
  const idx = SHIP.findIndex((x) => x[0] === st)
  const [msg, setMsg] = useState(null) // mesej disunting (null = ikut templat)
  const text = msg ?? shipMsg(o, st)
  const upd = async (patch) => { try { await db.doc('orders/' + o.id).update(patch) } catch { bad('Perubahan tidak dapat disimpan.') } }
  const setStatus = (s) => { setMsg(null); upd({ hantar: s, statusAt: Date.now() }) }
  const needTrk = (st === 'dipos' || st === 'penghantaran') && !(o.tracking || '').trim()
  const href = `https://wa.me/${waPhone(o.telefon)}?text=${encodeURIComponent(text)}`
  const last = o.lastMsg

  return (
    <article className={`ad-order ${st === 'dibatal' ? 'is-off' : ''}`}>
      <header>
        <div><b>{o.nama}</b><span className="ad-muted"> · {o.ref}</span></div>
        <b className="ad-total">{rm(o.total)}</b>
      </header>
      <p className="ad-addr">{o.telefon} · {o.alamat}, {o.poskod} {o.negeri}</p>
      <ul className="ad-items">{(o.items || []).map((i, k) => <li key={k}><span>{i.qty} × {i.nama}</span><span>{rm(i.jumlah)}</span></li>)}</ul>

      {st !== 'dibatal' && (
        <div className="ad-steps" role="group" aria-label="Status penghantaran">
          {SHIP.map(([k, l], i) => (
            <button key={k} type="button" aria-pressed={st === k} className={`ad-stp ${i < idx ? 'is-done' : ''}`} onClick={() => st !== k && setStatus(k)}>{l}</button>
          ))}
        </div>
      )}
      {st === 'dibatal' && <p className="ad-alert ad-alert--bad">Pesanan ini dibatalkan.</p>}

      {(st === 'dipos' || st === 'penghantaran' || o.kurier || o.tracking) && (
        <div className="ad-ctrl">
          <label>Kurier
            <select value={o.kurier || ''} onChange={(e) => upd({ kurier: e.target.value })}>
              <option value="">Pilih kurier</option>{KURIER.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </label>
          <label>No. tracking
            <input defaultValue={o.tracking || ''} key={'t' + o.tracking} placeholder="No. tracking" autoCapitalize="characters" autoComplete="off"
              onBlur={(e) => { const v = e.target.value.trim().toUpperCase(); if (v !== (o.tracking || '')) upd({ tracking: v }) }} />
          </label>
        </div>
      )}
      {needTrk && <p className="ad-alert ad-alert--warn">No. tracking belum diisi. Isi dahulu sebelum hantar mesej.</p>}

      {st !== 'dibatal' && (
        <div className="ad-receipt">
          <b>Resit pelanggan (PDF)</b>
          {paid ? (
            <div className="ad-row">
              <button type="button" className="ad-btn ad-btn--ghost" onClick={async () => { try { await savePdf(receiptFromOrder(o)); ok('PDF resit disimpan.') } catch { bad('PDF tidak dapat disimpan.') } }}>Muat turun PDF</button>
              <a className="ad-btn ad-btn--wa" target="_blank" rel="noopener noreferrer" onClick={() => upd({ receiptAt: Date.now() })} href={`https://wa.me/${waPhone(o.telefon)}?text=${encodeURIComponent(receiptMsg(o))}`}>Hantar pautan resit via WhatsApp</a>
            </div>
          ) : (
            <p className="ad-muted ad-sub">Resit hanya boleh dijana selepas pembayaran ditandakan <b>Sudah bayar</b> (tab Pesanan).</p>
          )}
          {o.receiptAt && <p className="ad-muted ad-sub">Pautan resit dihantar pada {dt(o.receiptAt)}</p>}
        </div>
      )}

      <details className="ad-msgbox" open={st !== 'selesai' || undefined}>
        <summary>Mesej WhatsApp untuk pelanggan ({statusLabel(st)})</summary>
        <textarea rows="9" value={text} onChange={(e) => setMsg(e.target.value)} aria-label="Mesej untuk pelanggan" />
        <div className="ad-row">
          <a className="ad-btn ad-btn--wa" href={href} target="_blank" rel="noopener noreferrer" onClick={() => upd({ lastMsg: { s: st, at: Date.now() } })}>Buka WhatsApp pelanggan</a>
          <button type="button" className="ad-btn ad-btn--ghost" onClick={async () => ((await copyText(text)) ? ok('Mesej disalin.') : bad('Salin tidak berjaya.'))}>Salin mesej</button>
        </div>
      </details>
      {last && <p className="ad-muted ad-sub">Mesej “{statusLabel(last.s)}” dibuka pada {dt(last.at)}{last.s !== st ? ' · langkah sudah berubah, hantar mesej baharu' : ''}</p>}
      <footer>
        {st === 'dibatal'
          ? <button className="ad-link" onClick={() => setStatus('diterima')}>Pulihkan pesanan</button>
          : <button className="ad-link ad-link--bad" onClick={() => setStatus('dibatal')}>Batalkan pesanan</button>}
      </footer>
    </article>
  )
}

export default function ShipTab({ orders, db, ok, bad }) {
  const [f, setF] = useState('')
  const [q, setQ] = useState('')
  const list = useMemo(() => (orders || []).slice().sort((a, b) => (b.tarikh || b.createdAt || 0) - (a.tarikh || a.createdAt || 0)), [orders])
  const counts = { '': list.length, dibatal: list.filter((o) => normStatus(o.hantar) === 'dibatal').length }
  SHIP.forEach(([k]) => { counts[k] = list.filter((o) => normStatus(o.hantar) === k).length })
  const shown = list.filter((o) => (!f || normStatus(o.hantar) === f) && (!q || `${o.nama} ${o.telefon} ${o.ref}`.toLowerCase().includes(q.trim().toLowerCase())))
  return (
    <section className="ad-sec">
      <div className="ad-chips" role="group" aria-label="Tapis status">
        {[['', 'Semua'], ...SHIP, ['dibatal', 'Dibatalkan']].map(([k, l]) => (
          <button key={k} aria-pressed={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l} <b>{counts[k] || 0}</b></button>
        ))}
      </div>
      <input id="ad-sq" type="search" placeholder="Cari nama, telefon, no. rujukan…" value={q} onChange={(e) => setQ(e.target.value)} />
      {orders === null ? <p className="ad-muted">Memuatkan…</p> : shown.length === 0
        ? <p className="ad-empty">{list.length ? 'Tiada pesanan dalam penapis ini.' : 'Belum ada pesanan. Masukkan pesanan di tab Pesanan.'}</p>
        : <div className="ad-list">{shown.map((o) => <ShipCard key={o.id} o={o} db={db} ok={ok} bad={bad} />)}</div>}
    </section>
  )
}
