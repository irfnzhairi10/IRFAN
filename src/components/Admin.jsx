import { useEffect, useMemo, useRef, useState } from 'react'
import { snapshotConfig } from '../config/store'
import { fmtKod, fmtDates, genKod, hashKod, myToday, normKod, promoLabel } from '../lib/promo'
import { hijriInfo, allStarts, checkStarts } from './TimeBar'
import { buildDocument, ordersToCSV, parseOrderMessage, parseReviewMessage, rm } from '../lib/admin'
import './admin.css'

const BAYAR = { belum: 'Belum bayar', deposit: 'Deposit', sudah: 'Sudah bayar' }
import StatsTab from './AdminStats'
import SalesTab from './AdminSales'
import ShipTab, { SHIP, normStatus, statusLabel, receiptMsg } from './AdminShip'
import { STORE } from '../config/store'
const HANTAR = Object.fromEntries([...SHIP, ['dibatal', 'Dibatalkan']])
const clone = (x) => JSON.parse(JSON.stringify(x))
const waPhone = (p) => { const d = String(p).replace(/\D/g, ''); return d.startsWith('0') ? '6' + d : d }
const fmtDate = (ts) => new Date(ts).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select()
    let ok = false; try { ok = document.execCommand('copy') } catch { /* abaikan */ }
    ta.remove(); return ok
  }
}

function cfgErrors(c) {
  const e = []
  if (!/^60\d{8,10}$/.test(String(c.store.whatsappNumber))) e.push('No. WhatsApp mesti format antarabangsa tanpa + (cth: 601123103231).')
  if (!/^\S+@\S+\.\S+$/.test(c.store.email)) e.push('E-mel tidak sah.')
  if (![-2, -1, 0, 1, 2].includes(Number(c.store.hijriOffset || 0))) e.push('Pelarasan hari Hijrah mesti antara -2 dan +2.')
  checkStarts(c.store.hijriStarts || []).forEach((x) => e.push('Jadual Hijrah JAKIM: ' + x))
  if (!/^\d{8,20}$/.test(c.store.payment?.accountNo || '')) e.push('No. akaun bank mesti nombor sahaja (8–20 digit).')
  if (!(c.store.payment?.accountName || '').trim() || !(c.store.payment?.bank || '').trim()) e.push('Nama bank dan nama akaun mesti diisi.')
  if (!/^https:\/\/\S+$/.test(c.store.shareUrl || '')) e.push('Pautan laman untuk dikongsi mesti bermula dengan https://')
  ;(c.store.tiktokVideos || []).forEach((v, i) => { if (!/^https:\/\/(www\.|vt\.|vm\.)?tiktok\.com\/\S+$/.test(v.url)) e.push(`Video TikTok ${i + 1}: pautan tidak sah (mesti dari tiktok.com).`) })
  const f = c.shipping
  if (!(f.zones.west.fee >= 0) || !(f.zones.east.fee >= 0) || !(f.freeShippingThreshold >= 0)) e.push('Kadar penghantaran mesti nombor 0 atau lebih.')
  c.variants.forEach((v) => {
    if (!v.name.trim()) e.push(`Nama pakej ${v.id} kosong.`)
    if (!(v.regular > 0)) e.push(`Harga biasa ${v.name || v.id} mesti lebih daripada 0.`)
    if (v.stok !== undefined && v.stok !== '' && !(Number.isInteger(v.stok) && v.stok >= 0 && v.stok <= 99999)) e.push(`Stok ${v.name || v.id} mesti nombor bulat 0 atau lebih.`)
    if (v.sale && !(v.sale > 0 && v.sale < v.regular)) e.push(`Harga promosi ${v.name || v.id} mesti kurang daripada harga biasa.`)
    if (v.sale && !/^\d{4}-\d{2}-\d{2}$/.test(v.saleUntil || '')) e.push(`Tarikh tamat harga promosi ${v.name || v.id} mesti format TTTT-BB-HH.`)
    if (v.promo && !(v.promo > 0 && v.promo < (v.sale || v.regular))) e.push(`Harga affiliate ${v.name || v.id} mesti kurang daripada harga jualan.`)
    if (v.promo && !/^\d{4}-\d{2}-\d{2}$/.test(v.promoUntil || '')) e.push(`Tarikh tamat harga affiliate ${v.name || v.id} mesti format TTTT-BB-HH.`)
    if (!v.includes.length) e.push(`${v.name || v.id}: senarai kandungan kosong.`)
  })
  ;(c.addons || []).forEach((a) => { if (!(a.price > 0)) e.push(`Harga ${a.name} mesti lebih daripada 0.`); if (!a.name.trim()) e.push('Nama produk tambahan kosong.') })
  c.testimonials.forEach((t, i) => {
    if (!t.name.trim()) e.push(`Testimoni ${i + 1}: nama kosong.`)
    if (!(Array.isArray(t.text) ? t.text.join('') : t.text).trim()) e.push(`Testimoni ${i + 1}: teks kosong.`)
  })
  return e
}

export default function Admin({ rt }) {
  const { ready, db, artifact, downloads, isAdmin } = rt
  const [tab, setTab] = useState('pesanan')
  const [cfg, setCfg] = useState(() => snapshotConfig())
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)
  const [orders, setOrders] = useState(null)
  const [reviews, setReviews] = useState(null)
  const [kods, setKods] = useState(null)
  const [sales, setSales] = useState(null)
  const [loadWarn, setLoadWarn] = useState(false)

  const ok = (text) => setNote({ kind: 'ok', text })
  const bad = (text) => setNote({ kind: 'bad', text })
  const edit = (fn) => { setCfg((c) => { const n = clone(c); fn(n); return n }); setDirty(true) }

  useEffect(() => {
    if (!db || !isAdmin) return
    const timer = setTimeout(() => setLoadWarn(true), 10000)
    const clear = () => { clearTimeout(timer); setLoadWarn(false) }
    const err = () => bad('Data tidak dapat dimuatkan. Cuba muat semula halaman.')
    const u1 = db.collection('orders').onSnapshot((s) => { if (!s.metadata.fromCache) clear(); setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() }))) }, err)
    const u2 = db.collection('reviews').onSnapshot((s) => setReviews(s.docs.map((d) => ({ id: d.id, ...d.data() }))), err)
    const u3 = db.collection('kod').onSnapshot((s) => setKods(s.docs.map((d) => ({ id: d.id, ...d.data() }))), err)
    const u4 = db.collection('jualan').onSnapshot((s) => setSales(s.docs.map((d) => ({ id: d.id, ...d.data() }))), err)
    return () => { clearTimeout(timer); u1(); u2(); u3(); u4() }
  }, [db, isAdmin])

  async function publish(next = cfg) {
    const errs = cfgErrors(next)
    if (errs.length) { setNote({ kind: 'bad', text: 'Tidak dapat menerbitkan:', list: errs }); return false }
    if (!artifact) { bad('Penerbitan tidak tersedia dalam paparan ini.'); return false }
    setBusy(true)
    try {
      await artifact.publish(buildDocument(next))
      ok('Berjaya diterbitkan. Halaman akan dimuat semula sebentar lagi.')
      setDirty(false)
      return true
    } catch (e) {
      const msg = {
        conflict: 'Versi yang lebih baharu telah diterbitkan oleh orang lain. Halaman akan dimuat semula, sila ulang perubahan anda.',
        not_writer: 'Akaun anda tidak mempunyai kebenaran menerbitkan halaman ini.',
        not_granted: 'Akaun anda tidak mempunyai kebenaran menerbitkan halaman ini.',
        too_large: 'Halaman terlalu besar untuk diterbitkan.',
        rate_limited: 'Terlalu kerap menerbitkan. Tunggu sebentar dan cuba lagi.',
      }[e?.code] || e?.message || 'Penerbitan gagal. Cuba lagi.'
      bad(msg)
      return false
    } finally { setBusy(false) }
  }

  if (!ready) return <div className="ad ad--center"><p>Memuatkan…</p></div>
  if (!db || !isAdmin) {
    return (
      <div className="ad ad--center">
        <h1>Halaman Admin</h1>
        <p>{!db && !isAdmin
          ? 'Halaman ini hanya berfungsi apabila dibuka sebagai admin melalui pautan Artifact (pangkalan data diperlukan).'
          : 'Hanya admin yang dibenarkan membuka halaman ini. Sila log masuk dengan akaun admin.'}</p>
        <a className="ad-btn" href="#atas">← Kembali ke kedai</a>
      </div>
    )
  }

  const tabs = [['pesanan', 'Pesanan'], ['hantar', 'Penghantaran'], ['ulasan', 'Ulasan'], ['kod', 'Kod diskaun'], ['saluran', 'Saluran jualan'], ['statistik', 'Statistik'], ['tetapan', 'Tetapan']]
  const toShip = (orders || []).filter((o) => ['diterima', 'dipos'].includes(normStatus(o.hantar))).length
  const newReviews = (reviews || []).filter((r) => (r.status || 'baru') === 'baru').length

  return (
    <div className="ad">
      <header className="ad-head">
        <div>
          <h1>QAVE Admin</h1>
          <a href="#atas" className="ad-exit"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>Kembali ke kedai</a>
        </div>
        <nav className="ad-tabs" role="tablist">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {l}{k === 'ulasan' && newReviews > 0 ? <b>{newReviews}</b> : null}{k === 'hantar' && toShip > 0 ? <b>{toShip}</b> : null}
            </button>
          ))}
        </nav>
      </header>

      {note && (
        <div className={`ad-note ad-note--${note.kind}`} role={note.kind === 'bad' ? 'alert' : 'status'}>
          <span>{note.text}</span>
          {note.list && <ul>{note.list.map((x) => <li key={x}>{x}</li>)}</ul>}
          <button onClick={() => setNote(null)} aria-label="Tutup">×</button>
        </div>
      )}
      {loadWarn && <div className="ad-note ad-note--warn">Data belum dapat dicapai. Mungkin tidak terkini.</div>}

      {tab === 'pesanan' && <OrdersTab db={db} orders={orders} downloads={downloads} kods={kods} ok={ok} bad={bad} />}
      {tab === 'hantar' && <ShipTab db={db} orders={orders} ok={ok} bad={bad} />}
      {tab === 'ulasan' && <ReviewsTab db={db} reviews={reviews} cfg={cfg} edit={edit} publish={publish} busy={busy} ok={ok} bad={bad} />}
      {tab === 'kod' && <CodesTab db={db} kods={kods} orders={orders} cfg={cfg} setCfg={setCfg} publish={publish} busy={busy} ok={ok} bad={bad} />}
      {tab === 'saluran' && <SalesTab db={db} sales={sales} orders={orders} ok={ok} bad={bad} />}
      {tab === 'statistik' && <StatsTab orders={orders} downloads={downloads} ok={ok} bad={bad} />}
      {tab === 'tetapan' && <SettingsTab cfg={cfg} edit={edit} />}

      {dirty && (
        <div className="ad-bar" role="region" aria-label="Perubahan belum diterbitkan">
          <span>Ada perubahan yang belum diterbitkan ke laman pelanggan.</span>
          <div>
            <button className="ad-btn ad-btn--ghost" disabled={busy} onClick={() => { setCfg(snapshotConfig()); setDirty(false) }}>Buang</button>
            <button className="ad-btn" disabled={busy} onClick={() => publish()}>{busy ? 'Menerbitkan…' : 'Simpan & terbitkan'}</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* =====================  PESANAN  ===================== */
function OrdersTab({ db, orders, downloads, kods, ok, bad }) {
  const [text, setText] = useState('')
  const [prev, setPrev] = useState(null)
  const [q, setQ] = useState('')
  const [fb, setFb] = useState('')
  const [fh, setFh] = useState('')

  const list = useMemo(() => (orders || []).slice().sort((a, b) => (b.tarikh || 0) - (a.tarikh || 0)), [orders])
  const shown = list.filter((o) => {
    if (fb && o.bayar !== fb) return false
    if (fh && normStatus(o.hantar) !== fh) return false
    if (q) {
      const hay = `${o.ref} ${o.nama} ${o.telefon} ${o.alamat} ${o.poskod} ${o.nota || ''}`.toLowerCase()
      if (!hay.includes(q.trim().toLowerCase())) return false
    }
    return true
  })
  const active = list.filter((o) => normStatus(o.hantar) !== 'dibatal')
  const stats = {
    n: active.length,
    all: active.reduce((a, o) => a + (o.total || 0), 0),
    paid: active.filter((o) => o.bayar === 'sudah').reduce((a, o) => a + (o.total || 0), 0),
    unpaid: active.filter((o) => o.bayar !== 'sudah').length,
    todo: active.filter((o) => ['diterima', 'dipos'].includes(normStatus(o.hantar))).length,
  }

  const check = () => {
    const r = parseOrderMessage(text)
    const dup = list.find((o) => o.ref === r.d.ref)
    const kodUsed = r.d.kod ? list.filter((o) => o.kod === r.d.kod) : []
    setPrev({ ...r, dup, kodUsed })
  }
  const save = async () => {
    try {
      const { d } = prev
      const ref = db.doc('orders/' + d.ref)
      const ex = await ref.get()
      if (ex.exists) { bad('Tempahan ini sudah ada. Tidak disimpan semula.'); return }
      await ref.set({ ...d, bayar: 'belum', deposit: 0, hantar: 'diterima', kurier: '', tracking: '', nota: '', createdAt: Date.now() })
      ok(`Tempahan ${d.ref} disimpan.`); setPrev(null); setText('')
    } catch { bad('Tempahan tidak dapat disimpan. Cuba lagi.') }
  }
  const exportCsv = async () => {
    if (!downloads) return bad('Muat turun tidak tersedia dalam paparan ini.')
    try { await downloads.save({ filename: `tempahan-qave-${new Date().toISOString().slice(0, 10)}.csv`, data: ordersToCSV(list) }) } catch (e) { if (e?.code !== 'declined') bad('Fail tidak dapat disimpan.') }
  }

  return (
    <section className="ad-sec">
      <details className="ad-card" open>
        <summary>Masukkan pesanan dari WhatsApp</summary>
        <p className="ad-muted">Salin mesej pesanan pelanggan dari WhatsApp, tampal di bawah, kemudian tekan Semak.</p>
        <textarea id="ad-imp" rows="8" value={text} onChange={(e) => { setText(e.target.value); setPrev(null) }} placeholder="Tampal mesej PESANAN BARU di sini" />
        <button className="ad-btn" disabled={!text.trim()} onClick={check}>Semak</button>
        {prev && (
          <div className="ad-prev">
            {prev.errs.length > 0 && <div className="ad-alert ad-alert--bad"><b>Tidak dapat disimpan:</b><ul>{prev.errs.map((e) => <li key={e}>{e}</li>)}</ul></div>}
            {prev.dup && <div className="ad-alert ad-alert--bad">No. rujukan {prev.d.ref} sudah ada dalam senarai. Tidak disimpan dua kali.</div>}
            {prev.warns.map((w) => <div key={w} className="ad-alert ad-alert--warn">{w}</div>)}
            {prev.kodUsed.length > 0 && <div className="ad-alert ad-alert--warn">Kod {fmtKod(prev.d.kod)} sudah digunakan dalam {prev.kodUsed.length} pesanan lain ({prev.kodUsed.map((o) => o.ref).join(', ')}). Satu kod sepatutnya sekali sahaja.</div>}
            {!prev.errs.length && (
              <>
                <dl className="ad-dl">
                  <dt>Rujukan</dt><dd>{prev.d.ref}</dd>
                  <dt>Penerima</dt><dd>{prev.d.nama} · {prev.d.telefon}</dd>
                  <dt>Alamat</dt><dd>{prev.d.alamat}, {prev.d.poskod} {prev.d.negeri}</dd>
                  <dt>Item</dt><dd>{prev.d.items.map((i) => `${i.qty} × ${i.nama}`).join('; ')}</dd>
                  <dt>Jumlah</dt><dd>{rm(prev.d.total)}{prev.d.kod ? ` (kod ${fmtKod(prev.d.kod)}, −${rm(prev.d.diskaun)})` : ''}</dd>
                </dl>
                <button className="ad-btn" disabled={!!prev.dup} onClick={save}>Simpan tempahan</button>
              </>
            )}
          </div>
        )}
      </details>

      <div className="ad-stats">
        <div><b>{stats.n}</b><span>Tempahan</span></div>
        <div><b>{rm(stats.all)}</b><span>Jumlah nilai</span></div>
        <div><b>{rm(stats.paid)}</b><span>Sudah dibayar</span></div>
        <div><b>{stats.unpaid}</b><span>Belum langsai</span></div>
        <div><b>{stats.todo}</b><span>Belum selesai dihantar</span></div>
      </div>

      <div className="ad-filters">
        <input id="ad-q" type="search" placeholder="Cari nama, telefon, no. rujukan…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select id="ad-fb" value={fb} onChange={(e) => setFb(e.target.value)} aria-label="Tapis bayaran"><option value="">Semua bayaran</option>{Object.entries(BAYAR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select id="ad-fh" value={fh} onChange={(e) => setFh(e.target.value)} aria-label="Tapis penghantaran"><option value="">Semua status hantar</option>{Object.entries(HANTAR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="ad-btn ad-btn--ghost" onClick={exportCsv} disabled={!list.length}>Muat turun CSV</button>
      </div>

      {orders === null ? <p className="ad-muted">Memuatkan tempahan…</p> : shown.length === 0 ? (
        <p className="ad-empty">{list.length ? 'Tiada tempahan sepadan dengan tapisan.' : 'Belum ada tempahan. Tampal pesanan WhatsApp pertama di atas.'}</p>
      ) : (
        <div className="ad-list">{shown.map((o) => <OrderCard key={o.id} o={o} db={db} used={o.kod ? list.filter((x) => x.kod === o.kod).length : 0} ok={ok} bad={bad} />)}</div>
      )}
    </section>
  )
}

function OrderCard({ o, db, used, bad }) {
  const [del, setDel] = useState(false)
  const upd = async (patch) => { try { await db.doc('orders/' + o.id).update(patch) } catch { bad('Perubahan tidak dapat disimpan.') } }
  return (
    <article className={`ad-order ${normStatus(o.hantar) === 'dibatal' ? 'is-off' : ''}`}>
      <header>
        <div><b>{o.ref}</b><span className="ad-muted"> · {fmtDate(o.tarikh || o.createdAt)}</span></div>
        <b className="ad-total">{rm(o.total)}</b>
      </header>
      <p className="ad-who"><b>{o.nama}</b> · <a href={`https://wa.me/${waPhone(o.telefon)}`} target="_blank" rel="noopener noreferrer">{o.telefon}</a></p>
      <p className="ad-addr">{o.alamat}, {o.poskod} {o.negeri}</p>
      {o.email ? (
        <p className="ad-sub">Emel: <a href={`mailto:${o.email}`}>{o.email}</a>{' '}
          <a className="ad-btn ad-btn--ghost ad-btn--sm" target="_blank" rel="noopener noreferrer" href={`mailto:${o.email}?subject=${encodeURIComponent(`Resit pesanan ${STORE.brand} ${o.ref}`)}&body=${encodeURIComponent(receiptMsg(o))}`}>Hantar resit melalui emel</a>
        </p>
      ) : <p className="ad-sub ad-muted">Pelanggan tidak beri emel.</p>}
      <ul className="ad-items">{(o.items || []).map((i, k) => <li key={k}><span>{i.qty} × {i.nama}</span><span>{rm(i.jumlah)}</span></li>)}</ul>
      <p className="ad-muted ad-sub">Kecil {rm(o.subtotal)}{o.kod ? ` · kod ${fmtKod(o.kod)} −${rm(o.diskaun)}` : ''} · hantar {o.shipping === 0 ? 'percuma' : rm(o.shipping)}</p>
      {o.kod && used > 1 && <p className="ad-alert ad-alert--warn">Kod {fmtKod(o.kod)} digunakan dalam {used} pesanan.</p>}
      {o.catatan && <p className="ad-sub"><b>Catatan pelanggan:</b> {o.catatan}</p>}
      {o.pilihBayar && <p className="ad-sub"><b>Pilihan bayaran pelanggan:</b> {o.pilihBayar}</p>}
      <div className="ad-ctrl">
        <label>Bayaran
          <select value={o.bayar || 'belum'} onChange={(e) => upd({ bayar: e.target.value })} className={`ad-pill ad-pill--${o.bayar || 'belum'}`}>
            {Object.entries(BAYAR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        {o.bayar === 'deposit' && (
          <label>Deposit (RM)
            <input type="number" min="0" step="0.01" defaultValue={o.deposit || ''} key={'d' + o.deposit} onBlur={(e) => { const v = parseFloat(e.target.value) || 0; if (v !== (o.deposit || 0)) upd({ deposit: v }) }} />
          </label>
        )}
        <p className="ad-sub ad-muted" style={{ gridColumn: '1 / -1', margin: 0 }}>Status penghantaran: <b>{statusLabel(normStatus(o.hantar))}</b>{o.tracking ? ` · ${o.kurier || ''} ${o.tracking}` : ''}. Urus di tab Penghantaran.</p>
      </div>
      <label className="ad-nota">Nota admin
        <textarea rows="2" defaultValue={o.nota || ''} key={'n' + o.nota} placeholder="Nota dalaman" onBlur={(e) => { const v = e.target.value.trim(); if (v !== (o.nota || '')) upd({ nota: v }) }} />
      </label>
      <footer>
        {del ? (
          <div className="ad-confirm" role="alertdialog" aria-label="Sahkan padam pesanan">
            <p><b>Padam pesanan {o.ref}?</b><br /><span className="ad-muted">Tindakan ini tidak boleh dibatalkan.</span></p>
            <div className="ad-confirm__row">
              <button className="ad-btn ad-btn--ghost" onClick={() => setDel(false)}>Batal</button>
              <button className="ad-btn ad-btn--danger" onClick={async () => { try { await db.doc('orders/' + o.id).delete() } catch { bad('Tidak dapat dipadam.') } }}>Ya, padam</button>
            </div>
          </div>
        ) : <button className="ad-link ad-link--bad" onClick={() => setDel(true)}>Padam pesanan</button>}
      </footer>
    </article>
  )
}

/* =====================  ULASAN  ===================== */
const textToParas = (t) => String(t || '').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)
const parasToText = (t) => (Array.isArray(t) ? t.join('\n\n') : t || '')

function ReviewsTab({ db, reviews, cfg, edit, publish, busy, ok, bad }) {
  const [text, setText] = useState('')
  const [prev, setPrev] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [man, setMan] = useState({ name: '', location: '', rating: 0, text: '' })
  const sorted = (reviews || []).slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const save = async () => {
    try {
      const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
      await db.doc('reviews/' + id).set({ ...prev.d, status: 'baru', createdAt: Date.now() })
      ok('Ulasan disimpan dalam peti masuk.'); setPrev(null); setText('')
    } catch { bad('Ulasan tidak dapat disimpan.') }
  }
  const addToTesti = async (r) => {
    if (!r.consent && confirmId !== r.id) { setConfirmId(r.id); return }
    const t = { name: r.name, location: r.location || '', rating: r.rating || 0, text: r.text }
    const next = clone(cfg); next.testimonials.push(t)
    try { await db.doc('reviews/' + r.id).update({ status: 'ditambah' }) } catch { return bad('Status ulasan tidak dapat dikemas kini.') }
    edit((c) => c.testimonials.push(t))
    await publish(next)
  }
  const setStatus = async (r, status) => { try { await db.doc('reviews/' + r.id).update({ status }) } catch { bad('Tidak dapat dikemas kini.') } }
  const addManual = () => {
    if (!man.name.trim() || man.text.trim().length < 10) return bad('Isi nama dan teks testimoni (sekurang-kurangnya 10 aksara).')
    edit((c) => c.testimonials.push({ name: man.name.trim(), location: man.location.trim(), rating: man.rating || 0, text: textToParas(man.text) }))
    setMan({ name: '', location: '', rating: 0, text: '' })
    ok('Testimoni ditambah. Tekan "Simpan & terbitkan" untuk memaparkannya.')
  }

  return (
    <section className="ad-sec">
      <details className="ad-card" open>
        <summary>Masukkan ulasan dari WhatsApp</summary>
        <p className="ad-muted">Pelanggan menghantar ulasan melalui butang "Tulis ulasan anda" di laman. Tampal mesej itu di sini.</p>
        <textarea id="ad-rimp" rows="7" value={text} onChange={(e) => { setText(e.target.value); setPrev(null) }} placeholder="Tampal mesej ULASAN PELANGGAN di sini" />
        <button className="ad-btn" disabled={!text.trim()} onClick={() => setPrev(parseReviewMessage(text))}>Semak</button>
        {prev && (
          <div className="ad-prev">
            {prev.errs.length > 0 && <div className="ad-alert ad-alert--bad"><b>Tidak dapat disimpan:</b><ul>{prev.errs.map((e) => <li key={e}>{e}</li>)}</ul></div>}
            {prev.warns.map((w) => <div key={w} className="ad-alert ad-alert--warn">{w}</div>)}
            {!prev.errs.length && (
              <>
                <blockquote className="ad-quote"><b>{prev.d.name}</b>{prev.d.location ? ` · ${prev.d.location}` : ''} · {'★'.repeat(prev.d.rating)}<p>{prev.d.text}</p></blockquote>
                <button className="ad-btn" onClick={save}>Simpan ke peti masuk</button>
              </>
            )}
          </div>
        )}
      </details>

      <h2 className="ad-h2">Peti masuk ulasan</h2>
      {reviews === null ? <p className="ad-muted">Memuatkan…</p> : sorted.length === 0 ? <p className="ad-empty">Tiada ulasan lagi.</p> : (
        <div className="ad-list">
          {sorted.map((r) => (
            <article key={r.id} className={`ad-order ${r.status === 'ditolak' ? 'is-off' : ''}`}>
              <header><div><b>{r.name}</b>{r.location ? <span className="ad-muted"> · {r.location}</span> : null} <span className="ad-stars">{'★'.repeat(r.rating || 0)}</span></div><span className={`ad-tag ad-tag--${r.status || 'baru'}`}>{r.status === 'ditambah' ? 'Sudah dipaparkan' : r.status === 'ditolak' ? 'Ditolak' : 'Baru'}</span></header>
              <p className="ad-body">{r.text}</p>
              {r.orderRef && <p className="ad-muted ad-sub">No. pesanan: {r.orderRef}</p>}
              {!r.consent && <p className="ad-alert ad-alert--warn">Tiada kebenaran paparan daripada pelanggan.</p>}
              <footer>
                {(r.status || 'baru') === 'baru' && <>
                  <button className="ad-btn" disabled={busy} onClick={() => addToTesti(r)}>{confirmId === r.id ? 'Tiada kebenaran. Tambah juga?' : 'Tambah ke testimoni'}</button>
                  <button className="ad-link" onClick={() => setStatus(r, 'ditolak')}>Tolak</button>
                </>}
                {r.status === 'ditolak' && <button className="ad-link" onClick={() => setStatus(r, 'baru')}>Pulihkan</button>}
                <button className="ad-link ad-link--bad" onClick={async () => { try { await db.doc('reviews/' + r.id).delete() } catch { bad('Tidak dapat dipadam.') } }}>Padam</button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <h2 className="ad-h2">Testimoni di laman ({cfg.testimonials.length})</h2>
      <p className="ad-muted">Ubah, susun atau buang testimoni. Tekan "Simpan & terbitkan" untuk mengemas kini laman pelanggan.</p>
      <div className="ad-list">
        {cfg.testimonials.map((t, i) => (
          <article className="ad-order" key={i}>
            <div className="ad-grid2">
              <label>Nama<input value={t.name} onChange={(e) => edit((c) => { c.testimonials[i].name = e.target.value })} /></label>
              <label>Lokasi / label<input value={t.location || t.label || ''} onChange={(e) => edit((c) => { c.testimonials[i].location = e.target.value; delete c.testimonials[i].label })} /></label>
              <label>Bintang<select value={t.rating || 0} onChange={(e) => edit((c) => { c.testimonials[i].rating = +e.target.value })}><option value={0}>Tiada</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
            </div>
            <label>Teks (asingkan perenggan dengan baris kosong)
              <textarea rows="5" value={parasToText(t.text)} onChange={(e) => edit((c) => { c.testimonials[i].text = textToParas(e.target.value).length > 1 ? textToParas(e.target.value) : e.target.value })} />
            </label>
            <footer>
              <button className="ad-link" disabled={i === 0} onClick={() => edit((c) => { const [x] = c.testimonials.splice(i, 1); c.testimonials.splice(i - 1, 0, x) })}>↑ Naik</button>
              <button className="ad-link" disabled={i === cfg.testimonials.length - 1} onClick={() => edit((c) => { const [x] = c.testimonials.splice(i, 1); c.testimonials.splice(i + 1, 0, x) })}>↓ Turun</button>
              <button className="ad-link ad-link--bad" onClick={() => edit((c) => { c.testimonials.splice(i, 1) })}>Buang</button>
            </footer>
          </article>
        ))}
      </div>

      <details className="ad-card">
        <summary>Tambah testimoni terus (tanpa WhatsApp)</summary>
        <div className="ad-grid2">
          <label>Nama<input id="ad-mn" value={man.name} onChange={(e) => setMan({ ...man, name: e.target.value })} /></label>
          <label>Lokasi (pilihan)<input value={man.location} onChange={(e) => setMan({ ...man, location: e.target.value })} /></label>
          <label>Bintang<select value={man.rating} onChange={(e) => setMan({ ...man, rating: +e.target.value })}><option value={0}>Tiada</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        </div>
        <label>Teks<textarea id="ad-mt" rows="5" value={man.text} onChange={(e) => setMan({ ...man, text: e.target.value })} /></label>
        <button className="ad-btn" onClick={addManual}>Tambah</button>
      </details>

      <label className="ad-nota">Nota di bawah testimoni (kosongkan untuk sembunyikan)
        <input value={cfg.testimonialNote} onChange={(e) => edit((c) => { c.testimonialNote = e.target.value })} />
      </label>
    </section>
  )
}

/* =====================  KOD DISKAUN  ===================== */
function CodesTab({ db, kods, orders, cfg, setCfg, publish, busy, ok, bad }) {
  const [f, setF] = useState({ t: 'aff', v: 10, n: 1, exp: '', note: '', min: '', name: '', dates: '' })
  const [err, setErr] = useState('')
  const usage = useMemo(() => {
    const m = {}
    ;(orders || []).forEach((o) => { if (o.kod) (m[o.kod] ||= []).push(o.ref); if (o.kod) m['$' + o.kod] = (m['$' + o.kod] || 0) + (Number(o.total) || 0) })
    return m
  }, [orders])
  const list = (kods || []).slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  const url = typeof location !== 'undefined' ? location.href.split('#')[0] : ''

  const parseDates = (txt) => String(txt || '').split(/[\s,;]+/).filter(Boolean)
  const entryOf = (k) => ({ t: k.t, v: k.v || 0, ...(k.min ? { min: k.min } : {}), ...(k.on && k.on.length ? { on: k.on } : {}), ...(k.exp ? { exp: k.exp } : {}) })

  const generate = async () => {
    const isAff = f.t === 'aff'
    const isShip = f.t === 'ship' || isAff
    const v = isShip ? 0 : Number(f.v)
    const nm = normKod(f.name).replace(/^QVS/, '')
    const custom = isAff ? (nm ? 'QVS' + nm : '') : normKod(f.name)
    if (isAff && (nm.length < 1 || nm.length > 9)) return setErr('Nama affiliate mesti 1 hingga 9 huruf atau nombor, cth AMIR.')
    const n = custom ? 1 : Number(f.n)
    const min = f.min === '' ? 0 : Number(f.min)
    const on = parseDates(f.dates)
    if (!isShip && !(v > 0)) return setErr('Nilai diskaun mesti lebih daripada 0.')
    if (f.t === 'pct' && v > 100) return setErr('Peratus tidak boleh melebihi 100.')
    if (f.t === 'rm' && v > 1000) return setErr('Nilai RM terlalu besar (maksimum RM 1,000).')
    if (!(min >= 0) || min > 100000) return setErr('Pembelian minimum tidak sah.')
    if (!isAff && f.name.trim() && (custom.length < 4 || custom.length > 12)) return setErr('Nama kod tersuai mesti 4 hingga 12 huruf atau nombor.')
    if (!custom && (!Number.isInteger(n) || n < 1 || n > 50)) return setErr('Bilangan kod mesti antara 1 dan 50.')
    if (on.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(new Date(d)))) return setErr('Tarikh mesti format TTTT-BB-HH, contoh 2026-12-12. Asingkan dengan koma.')
    if (on.length && on.every((d) => d < myToday())) return setErr('Semua tarikh sudah lepas.')
    if (f.exp && f.exp < myToday()) return setErr('Tarikh tamat sudah lepas.')
    setErr('')
    const have = new Set((kods || []).map((k) => k.id))
    if (custom && have.has(custom)) return setErr(`Kod ${fmtKod(custom)} sudah wujud.`)
    const codes = []
    if (custom) codes.push(custom)
    else while (codes.length < n) { const c = genKod(); if (!have.has(c) && !codes.includes(c)) codes.push(c) }
    try {
      const promos = clone(cfg.promos)
      const base = { t: f.t, v, ...(min ? { min } : {}), ...(on.length ? { on } : {}), ...(f.exp ? { exp: f.exp } : {}) }
      for (const c of codes) {
        promos[await hashKod(c)] = clone(base)
        await db.doc('kod/' + c).set({ code: c, t: f.t, v, min: min || 0, on, exp: f.exp || '', note: f.note.trim() || (isAff ? `Affiliate: ${nm}` : ''), active: true, createdAt: Date.now() })
      }
      const next = { ...clone(cfg), promos }
      setCfg(next)
      ok(`${codes.length} kod dijana dan sedang diterbitkan…`)
      await publish(next)
    } catch { bad('Kod tidak dapat dijana. Cuba lagi.') }
  }
  const toggle = async (k, active) => {
    try {
      const promos = clone(cfg.promos)
      const h = await hashKod(k.code)
      if (active) { promos[h] = entryOf(k) } else delete promos[h]
      await db.doc('kod/' + k.code).update({ active })
      const next = { ...clone(cfg), promos }
      setCfg(next)
      await publish(next)
    } catch { bad('Tidak dapat dikemas kini.') }
  }
  const remove = async (k) => {
    try {
      const promos = clone(cfg.promos); delete promos[await hashKod(k.code)]
      await db.doc('kod/' + k.code).delete()
      const next = { ...clone(cfg), promos }; setCfg(next); await publish(next)
    } catch { bad('Tidak dapat dipadam.') }
  }
  const copyMsg = async (k) => {
    const what = k.t === 'aff' ? 'harga istimewa affiliate' : k.t === 'ship' ? 'penghantaran percuma' : `diskaun ${promoLabel(k)}`
    const rules = [k.min ? `untuk pembelian RM ${k.min} ke atas` : '', k.on && k.on.length ? `sah pada ${fmtDates(k.on)}` : '', k.exp ? `sah sehingga ${k.exp}` : ''].filter(Boolean).join(', ')
    const okc = await copyText(`Kod QAVE anda: ${fmtKod(k.code)} (${what}${rules ? ', ' + rules : ''}). Masukkan kod ini di bahagian Troli semasa membuat pesanan: ${url}`)
    okc ? ok('Mesej disalin. Tampal kepada pelanggan.') : bad('Salin tidak berjaya. Salin kod secara manual.')
  }
  const status = (k) => {
    if (!k.active) return ['off', 'Dimatikan']
    if (k.exp && k.exp < myToday()) return ['off', 'Tamat']
    if (k.on && k.on.length && k.on.every((d) => d < myToday())) return ['off', 'Tamat']
    if (k.on && k.on.length && !k.on.includes(myToday())) return ['soon', 'Menunggu tarikh']
    return ['on', 'Aktif']
  }

  return (
    <section className="ad-sec">
      <div className="ad-card">
        <h2 className="ad-h2">Jana kod affiliate / diskaun</h2>
        <div className="ad-grid2">
          <label>Jenis<select value={f.t} onChange={(e) => setF({ ...f, t: e.target.value })}><option value="aff">Affiliate (harga istimewa)</option><option value="pct">Peratus (%)</option><option value="rm">Ringgit (RM)</option><option value="ship">Penghantaran percuma</option></select></label>
          {f.t !== 'ship' && f.t !== 'aff' && <label>Nilai {f.t === 'pct' ? '(%)' : '(RM)'}<input id="ad-kv" type="number" min="1" step="1" value={f.v} onChange={(e) => setF({ ...f, v: e.target.value })} /></label>}
          <label>Pembelian minimum (RM, pilihan)<input id="ad-kmin" type="number" min="0" step="1" value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} /></label>
          <label>{f.t === 'aff' ? 'Nama affiliate (cth AMIR, kod jadi QVS-AMIR)' : 'Nama kod tersuai (pilihan, cth QVSSALE)'}<input id="ad-kname" value={f.name} maxLength={13} onChange={(e) => setF({ ...f, name: e.target.value.toUpperCase() })} /></label>
          <label>Bilangan kod (abaikan jika nama tersuai)<input id="ad-kn" type="number" min="1" max="50" value={f.n} disabled={!!f.name.trim() || f.t === 'aff'} onChange={(e) => setF({ ...f, n: e.target.value })} /></label>
          <label>Tamat pada (pilihan)<input type="date" value={f.exp} onChange={(e) => setF({ ...f, exp: e.target.value })} /></label>
        </div>
        <label>Hanya sah pada tarikh (pilihan, TTTT-BB-HH dipisah koma)<input id="ad-kdates" value={f.dates} placeholder="2026-12-12, 2027-01-01, 2027-02-02" onChange={(e) => setF({ ...f, dates: e.target.value })} /></label>
        <label>Nota (pilihan, cth: hadiah giveaway TikTok)<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        {err && <p className="ad-alert ad-alert--bad" role="alert">{err}</p>}
        <button className="ad-btn" id="ad-kgen" disabled={busy} onClick={generate}>{busy ? 'Menerbitkan…' : 'Jana & terbitkan'}</button>
        <p className="ad-muted">Kod baharu aktif selepas diterbitkan ke laman. Satu kod boleh digunakan berulang kali sehingga anda mematikannya, atau sehingga tarikh/syaratnya tamat. Selepas pelanggan menggunakannya, tekan "Matikan" jika ia untuk sekali guna.</p>
      </div>

      <h2 className="ad-h2">Senarai kod ({list.length})</h2>
      {kods === null ? <p className="ad-muted">Memuatkan…</p> : list.length === 0 ? <p className="ad-empty">Belum ada kod.</p> : (
        <div className="ad-list">
          {list.map((k) => {
            const [cls, lbl] = status(k)
            const used = usage[k.code] || []
            return (
              <article key={k.id} className="ad-code">
                <div>
                  <code>{fmtKod(k.code)}</code>
                  <span className={`ad-tag ad-tag--${cls}`}>{lbl}</span>
                  <span className="ad-muted"> · {promoLabel(k)}{k.min ? ` · min RM ${k.min}` : ''}{k.on && k.on.length ? ` · sah ${fmtDates(k.on)}` : ''}{k.exp ? ` · tamat ${k.exp}` : ''}{k.note ? ` · ${k.note}` : ''}</span>
                  <div className={`ad-sub ${used.length ? 'ad-used' : 'ad-muted'}`}>{used.length ? `Digunakan ${used.length} kali${k.t === 'aff' ? ` · jualan RM ${(usage['$' + k.code] || 0).toFixed(2)}` : ''}: ${used.join(', ')}` : 'Belum digunakan'}</div>
                </div>
                <div className="ad-acts">
                  <button className="ad-link" onClick={() => copyMsg(k)}>Salin mesej</button>
                  {k.active ? <button className="ad-link" disabled={busy} onClick={() => toggle(k, false)}>Matikan</button> : <button className="ad-link" disabled={busy} onClick={() => toggle(k, true)}>Aktifkan</button>}
                  <button className="ad-link ad-link--bad" disabled={busy} onClick={() => remove(k)}>Padam</button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

/* =====================  TETAPAN  ===================== */
function SettingsTab({ cfg, edit }) {
  const num = (v) => (v === '' ? '' : Number(v))
  return (
    <section className="ad-sec">
      <div className="ad-card">
        <h2 className="ad-h2">Ayat promosi</h2>
        <label>Dipaparkan di atas bahagian produk dan di bahagian "Amalkan" (kosongkan untuk sembunyikan)
          <input id="ad-promo" maxLength={80} value={cfg.promoLine || ''} onChange={(e) => edit((c) => { c.promoLine = e.target.value })} />
        </label>
        <label>Ayat tambahan di bahagian "Amalkan" (satu baris satu ayat)
          <textarea id="ad-tags" rows="3" value={(cfg.taglines || []).join('\n')} onChange={(e) => edit((c) => { c.taglines = e.target.value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 6) })} />
        </label>
        <p className="ad-muted">Elakkan ayat yang mendakwa saffron merawat penyakit atau masalah kesihatan.</p>
      </div>

      <div className="ad-card">
        <h2 className="ad-h2">Hubungan</h2>
        <div className="ad-grid2">
          <label>No. WhatsApp (tanpa +)<input id="ad-wa" value={cfg.store.whatsappNumber} onChange={(e) => edit((c) => { c.store.whatsappNumber = e.target.value.replace(/\D/g, '') })} inputMode="numeric" /></label>
          <label>E-mel<input value={cfg.store.email} onChange={(e) => edit((c) => { c.store.email = e.target.value.trim() })} /></label>
          <label>TikTok<input value={cfg.store.social.tiktok} onChange={(e) => edit((c) => { c.store.social.tiktok = e.target.value.trim() })} /></label>
          <label>Instagram<input value={cfg.store.social.instagram} onChange={(e) => edit((c) => { c.store.social.instagram = e.target.value.trim() })} /></label>
          <label>Linktree<input value={cfg.store.social.linktree || ''} onChange={(e) => edit((c) => { c.store.social.linktree = e.target.value.trim() })} /></label>
          <label>Waktu operasi<input value={cfg.store.operatingHours} onChange={(e) => edit((c) => { c.store.operatingHours = e.target.value })} /></label>
          <label>Pautan laman untuk dikongsi<input id="ad-share" value={cfg.store.shareUrl || ''} onChange={(e) => edit((c) => { c.store.shareUrl = e.target.value.trim() })} /></label>
        </div>
        <label>Video TikTok dalam menu (satu baris satu video: pautan | tajuk pilihan)
          <textarea id="ad-vids" rows="6" placeholder="https://www.tiktok.com/@qave.official/video/1234567890 | Cara buat air saffron"
            value={(cfg.store.tiktokVideos || []).map((v) => (v.title ? `${v.url} | ${v.title}` : v.url)).join('\n')}
            onChange={(e) => edit((c) => { c.store.tiktokVideos = e.target.value.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [url, ...t] = l.split('|'); return { url: url.trim(), title: t.join('|').trim() } }) })} />
        </label>
        <p className="ad-muted">Pautan "Lihat semua video di TikTok" sentiasa ada di hujung senarai. Salin pautan setiap video dari TikTok (Kongsi → Salin pautan).</p>
      </div>

      <div className="ad-card">
        <h2 className="ad-h2">Tarikh Hijrah (JAKIM)</h2>
        {(() => {
          const info = hijriInfo(new Date(), cfg.store.hijriOffset || 0, cfg.store.hijriStarts || [])
          const st = allStarts(cfg.store.hijriStarts || [])
          const last = st[st.length - 1]
          return (
            <>
              <p className="ad-prevline">Hari ini di laman: <b id="ad-hprev">{info.text}</b></p>
              <p className={`ad-alert ${info.source === 'jakim' ? 'ad-alert--ok' : 'ad-alert--warn'}`} id="ad-hsrc">
                {info.source === 'jakim'
                  ? 'Sumber: jadual rasmi JAKIM (tepat).'
                  : 'Sumber: anggaran (Umm al-Qura + pelarasan). Tarikh ini di luar jadual JAKIM yang ada dan mungkin berbeza sehari. Tambah bulan baharu di bawah apabila JAKIM menerbitkannya.'}
              </p>
              <p className="ad-muted">Jadual JAKIM meliputi sehingga bulan {last[0]}-{String(last[1]).padStart(2, '0')} (mula {last[2]}). Tarikh Hijrah dalam jadual itu tepat dan tidak dipengaruhi pelarasan di bawah.</p>
            </>
          )
        })()}
        <label>Tambah bulan Hijrah daripada JAKIM (satu baris satu bulan: tahun-bulan = tarikh Masihi hari pertama)
          <textarea id="ad-hstarts" rows="4" placeholder={'1448-08 = 2027-01-09\n1448-09 = 2027-02-08'}
            value={(cfg.store.hijriStarts || []).join('\n')}
            onChange={(e) => edit((c) => { c.store.hijriStarts = e.target.value.split('\n').map((l) => l.trim()).filter(Boolean) })} />
        </label>
        <label>Pelarasan hari (hanya untuk tarikh di luar jadual JAKIM)
          <select id="ad-hoff" value={cfg.store.hijriOffset || 0} onChange={(e) => edit((c) => { c.store.hijriOffset = Number(e.target.value) })}>
            {[-2, -1, 0, 1, 2].map((n) => <option key={n} value={n}>{n === 0 ? 'Tiada pelarasan' : n > 0 ? `+${n} hari (lebih awal)` : `${n} hari (lebih lewat)`}</option>)}
          </select>
        </label>
        <p className="ad-muted">Contoh: jika JAKIM menetapkan 1 Syaaban 1448 jatuh pada 9 Januari 2027, tulis <code>1448-08 = 2027-01-09</code>. Tekan "Simpan &amp; terbitkan" untuk memaparkannya kepada pelanggan.</p>
      </div>

      <div className="ad-card">
        <h2 className="ad-h2">Pembayaran</h2>
        <div className="ad-grid2">
          <label>Bank<input value={cfg.store.payment?.bank || ''} onChange={(e) => edit((c) => { c.store.payment = { ...(c.store.payment || {}), bank: e.target.value } })} /></label>
          <label>Nama akaun<input value={cfg.store.payment?.accountName || ''} onChange={(e) => edit((c) => { c.store.payment = { ...(c.store.payment || {}), accountName: e.target.value } })} /></label>
          <label>No. akaun<input id="ad-acc" inputMode="numeric" value={cfg.store.payment?.accountNo || ''} onChange={(e) => edit((c) => { c.store.payment = { ...(c.store.payment || {}), accountNo: e.target.value.replace(/\D/g, '') } })} /></label>
        </div>
        <p className="ad-muted">Kod QR DuitNow ialah gambar tetap dalam laman. Hantar gambar QR baharu kepada Claude jika akaun bertukar.</p>
      </div>

      <div className="ad-card">
        <h2 className="ad-h2">Penghantaran</h2>
        <div className="ad-grid2">
          <label>{cfg.shipping.zones.west.label} (RM)<input id="ad-sw" type="number" min="0" step="0.5" value={cfg.shipping.zones.west.fee} onChange={(e) => edit((c) => { c.shipping.zones.west.fee = num(e.target.value) })} /></label>
          <label>{cfg.shipping.zones.east.label} (RM)<input type="number" min="0" step="0.5" value={cfg.shipping.zones.east.fee} onChange={(e) => edit((c) => { c.shipping.zones.east.fee = num(e.target.value) })} /></label>
          <label>Penghantaran percuma bagi pembelian (RM, 0 = tiada)<input type="number" min="0" step="1" value={cfg.shipping.freeShippingThreshold} onChange={(e) => edit((c) => { c.shipping.freeShippingThreshold = num(e.target.value) })} /></label>
          <label>Anggaran tempoh hantar<input value={cfg.store.deliveryEstimate} onChange={(e) => edit((c) => { c.store.deliveryEstimate = e.target.value })} /></label>
        </div>
      </div>

      <div className="ad-card">
        <h2 className="ad-h2">Produk tambahan</h2>
        <p className="ad-muted">Dijual berasingan di bahagian "Tambahan". Tandakan "Sembunyikan" jika kehabisan stok.</p>
        {(cfg.addons || []).map((a, i) => (
          <div className="ad-grid2 ad-addon" key={a.id}>
            <label>Nama<input value={a.name} onChange={(e) => edit((c) => { c.addons[i].name = e.target.value })} /></label>
            <label>Harga (RM)<input id={`ad-ap${i}`} type="number" min="0" step="1" value={a.price} onChange={(e) => edit((c) => { c.addons[i].price = num(e.target.value) })} /></label>
            <label className="ad-check"><input type="checkbox" checked={!!a.hidden} onChange={(e) => edit((c) => { c.addons[i].hidden = e.target.checked })} /> Sembunyikan (habis stok)</label>
          </div>
        ))}
      </div>

      {cfg.variants.map((v, i) => (
        <div className="ad-card" key={v.id}>
          <h2 className="ad-h2">Pakej: {v.name || v.id}</h2>
          <div className="ad-grid2">
            <label>Nama pakej<input value={v.name} onChange={(e) => edit((c) => { const x = c.variants[i]; x.name = e.target.value; x.label = `${x.name.replace(/^QAVE\s+/i, '')} · ${parseInt(x.weight, 10) || ''} gram` })} /></label>
            <label>Berat (gram)<input type="number" min="1" value={parseInt(v.weight, 10) || ''} onChange={(e) => edit((c) => { const x = c.variants[i]; x.weight = `${e.target.value}g`; x.label = `${x.name.replace(/^QAVE\s+/i, '')} · ${e.target.value} gram` })} /></label>
            <label>Harga biasa (RM)<input id={`ad-p${i}`} type="number" min="0" step="1" value={v.regular ?? ''} onChange={(e) => edit((c) => { c.variants[i].regular = num(e.target.value) })} /></label>
            <label>Stok tersedia (unit, kosongkan jika tak mahu papar)<input id={`ad-st${i}`} type="number" min="0" step="1" value={v.stok ?? ''} onChange={(e) => edit((c) => { const x = e.target.value; if (x === '') delete c.variants[i].stok; else c.variants[i].stok = Math.floor(Number(x)) })} /></label>
            <label>Harga promosi umum (RM, kosongkan jika tiada)<input id={`ad-ps${i}`} type="number" min="0" step="0.01" value={v.sale ?? ''} onChange={(e) => edit((c) => { c.variants[i].sale = num(e.target.value) })} /></label>
            <label>Harga promosi umum sah sehingga (termasuk hari itu)<input id={`ad-psu${i}`} type="date" value={v.saleUntil || ''} onChange={(e) => edit((c) => { c.variants[i].saleUntil = e.target.value })} /></label>
            <label>Harga affiliate (RM, hanya dengan kod affiliate)<input id={`ad-pp${i}`} type="number" min="0" step="0.01" value={v.promo ?? ''} onChange={(e) => edit((c) => { c.variants[i].promo = num(e.target.value) })} /></label>
            <label>Harga affiliate sah sehingga (termasuk hari itu)<input id={`ad-pu${i}`} type="date" value={v.promoUntil || ''} onChange={(e) => edit((c) => { c.variants[i].promoUntil = e.target.value })} /></label>
            <label>Ayat konsep<input value={v.concept || ''} onChange={(e) => edit((c) => { c.variants[i].concept = e.target.value })} /></label>
          </div>
          <label>Kandungan pakej (satu baris satu item)
            <textarea rows="6" value={v.includes.join('\n')} onChange={(e) => edit((c) => { c.variants[i].includes = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })} />
          </label>
        </div>
      ))}
    </section>
  )
}
