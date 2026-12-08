import { useMemo, useState } from 'react'
import { PERIODS, computeStats, tablesOf, ordersSheet, periodLabel } from '../lib/stats'
import { buildStatsPdf } from '../lib/statsPdf'
import { buildXlsx } from '../lib/xlsx'
import { rm } from '../lib/admin'

const PDF_MIME = 'application/pdf'
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/* Simpan fail: guna keupayaan muat turun Artifact jika ada, jika tidak pautan muat turun biasa */
async function saveFile(downloads, filename, bytes, mime) {
  try {
    if (downloads) { await downloads.save({ filename, data: bytes }); return 'saved' }
  } catch (e) { if (e && e.code === 'declined') return 'declined' }
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }))
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'saved'
}

function Bars({ rows, label, value, fmt = (v) => v, max, empty = 'Belum ada data.' }) {
  if (!rows.length) return <p className="ad-muted">{empty}</p>
  const top = max || Math.max(...rows.map((r) => r[value]), 1)
  return (
    <ul className="st-bars">
      {rows.map((r, i) => (
        <li key={r[label] + i}>
          <span className="st-bars__l">{r[label]}</span>
          <span className="st-bars__t"><i style={{ width: `${Math.max(3, (r[value] / top) * 100)}%` }} /></span>
          <b>{fmt(r[value], r)}</b>
        </li>
      ))}
    </ul>
  )
}

export default function StatsTab({ orders, downloads, ok, bad }) {
  const [period, setPeriod] = useState('semua')
  const [busy, setBusy] = useState('')
  const s = useMemo(() => computeStats(orders, period), [orders, period])
  const a = s.summary
  const stamp = new Date().toISOString().slice(0, 10)

  const run = async (kind) => {
    setBusy(kind)
    try {
      const r = kind === 'pdf'
        ? await saveFile(downloads, `statistik-qave-${stamp}.pdf`, buildStatsPdf(s), PDF_MIME)
        : await saveFile(downloads, `statistik-qave-${stamp}.xlsx`, buildXlsx([...tablesOf(s), ordersSheet(s.list)]), XLSX_MIME)
      if (r === 'saved') ok(kind === 'pdf' ? 'PDF statistik disimpan.' : 'Fail Excel statistik disimpan.')
    } catch { bad('Fail tidak dapat dijana. Cuba lagi.') }
    setBusy('')
  }

  const top = s.negeri[0]
  const topProd = s.produk[0]
  const recent = s.hari.slice(-14)

  return (
    <section className="ad-sec">
      <div className="ad-card st-bar">
        <label>Tempoh
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <div className="st-dl">
          <button className="ad-btn" disabled={!!busy || !a.pesanan} onClick={() => run('pdf')}>{busy === 'pdf' ? 'Menjana…' : 'Muat turun PDF'}</button>
          <button className="ad-btn ad-btn--ghost" disabled={!!busy || !a.pesanan} onClick={() => run('xlsx')}>{busy === 'xlsx' ? 'Menjana…' : 'Muat turun Excel'}</button>
        </div>
        <p className="ad-muted st-note">{periodLabel(s)}. Pesanan dibatalkan tidak dikira{a.dibatal ? ` (${a.dibatal} dibatalkan)` : ''}. Fail Excel mengandungi semua jadual dan senarai pesanan penuh.</p>
      </div>

      {!a.pesanan ? <p className="ad-empty">Belum ada pesanan dalam tempoh ini.</p> : (
        <>
          <div className="ad-stats">
            <div><b>{a.pesanan}</b><span>Pesanan</span></div>
            <div><b>{rm(a.jualan)}</b><span>Jumlah jualan</span></div>
            <div><b>{rm(a.purata)}</b><span>Purata pesanan</span></div>
            <div><b>{rm(a.dibayar)}</b><span>Sudah dibayar ({a.bilDibayar})</span></div>
            <div><b>{a.belumBayar}</b><span>Belum dibayar penuh ({rm(a.nilaiBelumBayar)})</span></div>
            <div><b>{a.unit}</b><span>Unit terjual</span></div>
            <div><b>{a.pelanggan}</b><span>Pelanggan ({a.berulang} beli berulang)</span></div>
            <div><b>{rm(a.diskaun)}</b><span>Diskaun diberi</span></div>
          </div>

          <div className="ad-card st-hi">
            {top && <p><span>Negeri paling banyak pesanan</span><b>{top.negeri}</b> <em>{top.pesanan} pesanan · {rm(top.jualan)}</em></p>}
            {topProd && <p><span>Produk paling laku</span><b>{topProd.produk}</b> <em>{topProd.unit} unit</em></p>}
          </div>

          <div className="ad-card"><h2 className="ad-h2 st-h">Pesanan mengikut negeri</h2>
            <Bars rows={s.negeri} label="negeri" value="pesanan" fmt={(v, r) => `${v} · ${rm(r.jualan)}`} />
          </div>
          <div className="ad-card"><h2 className="ad-h2 st-h">Produk &amp; pakej</h2>
            <Bars rows={s.produk} label="produk" value="unit" fmt={(v, r) => `${v} unit · ${rm(r.jualan)}`} />
          </div>
          <div className="ad-card"><h2 className="ad-h2 st-h">Kod &amp; affiliate</h2>
            <Bars rows={s.kod.map((k) => ({ ...k, nama: k.affiliate ? `${k.kod} (${k.affiliate})` : k.kod }))} label="nama" value="pesanan" fmt={(v, r) => `${v} pesanan · ${rm(r.jualan)}`} empty="Tiada pesanan yang menggunakan kod." />
          </div>
          <div className="ad-card"><h2 className="ad-h2 st-h">Jualan bulanan</h2>
            <Bars rows={s.bulan} label="bulan" value="jualan" fmt={(v, r) => `${rm(v)} · ${r.pesanan} pesanan`} />
          </div>
          <div className="ad-card"><h2 className="ad-h2 st-h">14 hari terakhir yang ada pesanan</h2>
            <Bars rows={recent} label="tarikh" value="pesanan" fmt={(v, r) => `${v} · ${rm(r.jualan)}`} />
          </div>
          <div className="ad-card"><h2 className="ad-h2 st-h">Bayaran &amp; penghantaran</h2>
            <Bars rows={s.bayar} label="status" value="pesanan" fmt={(v, r) => `${v} · ${rm(r.jualan)}`} max={a.pesanan} />
            <Bars rows={s.hantar} label="status" value="pesanan" max={Math.max(a.pesanan + a.dibatal, 1)} />
          </div>
          <div className="ad-card"><h2 className="ad-h2 st-h">Pelanggan teratas</h2>
            <Bars rows={s.pelanggan} label="nama" value="jualan" fmt={(v, r) => `${rm(v)} · ${r.pesanan} pesanan`} />
          </div>
        </>
      )}
    </section>
  )
}
