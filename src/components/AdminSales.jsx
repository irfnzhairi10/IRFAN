import { useMemo, useState } from 'react'
import { STATES } from '../config/store'
import { PERIODS, periodRange } from '../lib/stats'
import { normStatus } from './AdminShip'
import { rm } from '../lib/admin'
import Pie from './Pie'

/* Rekod jualan di luar laman web: walk-in, WhatsApp, TikTok. Hanya nama + negeri (+ jumlah RM pilihan). */
export const CHANNELS = [['walkin', 'Walk-in'], ['whatsapp', 'WhatsApp'], ['tiktok', 'TikTok']]
const LABEL = { ...Object.fromEntries(CHANNELS), website: 'Laman web' }
const myDay = (t) => new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10)
const fmtDate = (ts) => new Date(ts).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100

export default function SalesTab({ db, sales, orders, ok, bad }) {
  const [f, setF] = useState({ saluran: 'walkin', nama: '', negeri: '', jumlah: '' })
  const [period, setPeriod] = useState('semua')
  const [fc, setFc] = useState('')
  const [busy, setBusy] = useState(false)
  const [delId, setDelId] = useState(null)

  const { from, to } = periodRange(period)
  const inR = (t) => { const d = myDay(t); return (!from || d >= from) && (!to || d <= to) }

  const rows = useMemo(() => {
    const manual = (sales || []).map((s) => ({ ...s, ts: s.tarikh || s.createdAt || 0 })).filter((s) => inR(s.ts))
    const web = (orders || []).filter((o) => normStatus(o.hantar) !== 'dibatal').map((o) => ({ id: 'w' + o.id, saluran: 'website', nama: o.nama, negeri: o.negeri, jumlah: Number(o.total) || 0, ts: o.tarikh || o.createdAt || 0 })).filter((s) => inR(s.ts))
    return { manual, web }
  }, [sales, orders, period]) // eslint-disable-line react-hooks/exhaustive-deps

  const all = [...rows.manual, ...rows.web]
  const per = ['website', ...CHANNELS.map((c) => c[0])].map((k) => {
    const l = all.filter((r) => r.saluran === k)
    return { k, label: LABEL[k], n: l.length, rm: r2(l.reduce((a, r) => a + (Number(r.jumlah) || 0), 0)), tanpa: l.filter((r) => !(Number(r.jumlah) > 0)).length }
  })
  const jumlahN = per.reduce((a, p) => a + p.n, 0)
  const jumlahRm = r2(per.reduce((a, p) => a + p.rm, 0))
  const negeriOf = (k) => {
    const m = new Map()
    all.filter((r) => r.saluran === k).forEach((r) => { const n = r.negeri || 'Tiada negeri'; m.set(n, (m.get(n) || 0) + 1) })
    return [...m].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))
  }

  const save = async (e) => {
    e.preventDefault()
    const nama = f.nama.trim()
    if (!nama) return bad('Sila isi nama pelanggan.')
    if (!f.negeri) return bad('Sila pilih negeri.')
    const jumlah = f.jumlah === '' ? 0 : Number(f.jumlah)
    if (!(jumlah >= 0) || jumlah > 100000) return bad('Jumlah RM tidak sah.')
    setBusy(true)
    try {
      const id = 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
      const now = Date.now()
      await db.doc('jualan/' + id).set({ saluran: f.saluran, nama, negeri: f.negeri, jumlah, tarikh: now, createdAt: now })
      ok(`Disimpan: ${nama} (${f.negeri}) · ${LABEL[f.saluran]}.`)
      setF({ ...f, nama: '', jumlah: '' })
    } catch { bad('Rekod tidak dapat disimpan. Cuba lagi.') }
    setBusy(false)
  }
  const del = async (id) => { try { await db.doc('jualan/' + id).delete(); setDelId(null) } catch { bad('Tidak dapat dipadam.') } }

  const list = rows.manual.filter((r) => !fc || r.saluran === fc).sort((a, b) => b.ts - a.ts)

  return (
    <section className="ad-sec">
      <form className="ad-card sl-form" onSubmit={save}>
        <h2 className="ad-h2 st-h">Rekod jualan baru</h2>
        <div className="sl-chan" role="radiogroup" aria-label="Saluran jualan">
          {CHANNELS.map(([k, l]) => <button type="button" key={k} role="radio" aria-checked={f.saluran === k} className={f.saluran === k ? 'on' : ''} onClick={() => setF({ ...f, saluran: k })}>{l}</button>)}
        </div>
        <input aria-label="Nama pelanggan" placeholder="Nama pelanggan" value={f.nama} maxLength={80} onChange={(e) => setF({ ...f, nama: e.target.value })} />
        <select aria-label="Negeri" value={f.negeri} onChange={(e) => setF({ ...f, negeri: e.target.value })}>
          <option value="">Pilih negeri</option>{STATES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
        </select>
        <input aria-label="Jumlah RM (pilihan)" inputMode="decimal" type="number" min="0" step="0.01" placeholder="Jumlah RM (pilihan)" value={f.jumlah} onChange={(e) => setF({ ...f, jumlah: e.target.value })} />
        <button className="ad-btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan rekod'}</button>
        <p className="ad-muted st-note">Hanya nama dan negeri direkod (tiada no. telefon atau alamat). Jumlah RM pilihan, isi jika mahu lihat nilai jualan.</p>
      </form>

      <div className="ad-card st-bar">
        <label>Tempoh
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>{PERIODS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </label>
      </div>

      <div className="ad-stats sl-stats">
        {per.map((p) => <div key={p.k}><b>{p.n}</b><span>{p.label}{p.rm ? ` · ${rm(p.rm)}` : ''}</span></div>)}
        <div><b>{jumlahN}</b><span>Jumlah semua{jumlahRm ? ` · ${rm(jumlahRm)}` : ''}</span></div>
      </div>
      {per.some((p) => p.k !== 'website' && p.tanpa > 0) && <p className="ad-muted st-note">Rekod tanpa jumlah RM dikira dalam bilangan sahaja, tidak dalam nilai RM.</p>}

      <div className="ad-card"><h2 className="ad-h2 st-h">Jualan mengikut saluran (bilangan)</h2>
        <Pie rows={per.map((p) => ({ label: p.label, value: p.n, note: p.rm ? rm(p.rm) : undefined }))} unit="jualan" centerLabel="Jualan" empty="Belum ada jualan." />
      </div>
      {CHANNELS.map(([k, l]) => {
        const r = negeriOf(k)
        return r.length ? <div className="ad-card" key={k}><h2 className="ad-h2 st-h">{l}: mengikut negeri</h2><Pie rows={r} unit="jualan" centerLabel="Jualan" /></div> : null
      })}

      <div className="ad-card">
        <h2 className="ad-h2 st-h">Senarai rekod</h2>
        <select aria-label="Tapis saluran" value={fc} onChange={(e) => setFc(e.target.value)}><option value="">Semua saluran</option>{CHANNELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {sales === null ? <p className="ad-muted">Memuatkan…</p> : !list.length ? <p className="ad-empty">Belum ada rekod.</p> : (
          <ul className="sl-list">
            {list.map((r) => (
              <li key={r.id}>
                <div><b>{r.nama}</b><span className="ad-muted"> · {r.negeri}</span><br /><span className="ad-muted">{LABEL[r.saluran]} · {fmtDate(r.ts)}{Number(r.jumlah) > 0 ? ` · ${rm(r.jumlah)}` : ''}</span></div>
                {delId === r.id
                  ? <span><button className="ad-link ad-link--bad" onClick={() => del(r.id)}>Ya, padam</button> <button className="ad-link" onClick={() => setDelId(null)}>Batal</button></span>
                  : <button className="ad-link ad-link--bad" onClick={() => setDelId(r.id)}>Padam</button>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
