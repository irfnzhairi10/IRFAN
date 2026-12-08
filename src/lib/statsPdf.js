/* PDF laporan statistik (A4, berbilang halaman) tanpa pustaka. Fon Helvetica terbina dalam PDF. */
import { tw, clean, esc, latin1 } from './receipt'
import { tablesOf, periodLabel } from './stats'
import { pieSlices } from '../components/Pie'

const PW = 595, PH = 842, M = 40
const BUR = '0.392 0.118 0.196', GOLD = '0.725 0.604 0.349', INK = '0.188 0.157 0.125', MUT = '0.427 0.384 0.337', LINEC = '0.88 0.86 0.82', TINT = '0.96 0.94 0.9'
const rmText = (n) => `RM ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fmtCell = (v, f) => (typeof v !== 'number' ? String(v ?? '') : f === 'rm' ? rmText(v) : f === 'pct' ? `${(v * 100).toFixed(1)}%` : v.toLocaleString('en-MY'))

export function buildStatsPdf(s, generated = new Date()) {
  const pages = []
  let ops, y
  const T = (x, yy, str, { f = 'F1', size = 9.5, col = INK, sp = 0 } = {}) => ops.push(`BT /${f} ${size} Tf ${col} rg ${sp} Tc 1 0 0 1 ${x} ${PH - yy} Tm (${esc(str)}) Tj ET`)
  const TR = (xr, yy, str, o = {}) => T(xr - tw(clean(str), o.size || 9.5), yy, str, o)
  const RECT = (x, yy, w, h, col) => ops.push(`${col} rg ${x} ${PH - yy - h} ${w} ${h} re f`)
  const LINE = (x1, yy, x2, col = LINEC, wd = 0.6) => ops.push(`${col} RG ${wd} w ${x1} ${PH - yy} m ${x2} ${PH - yy} l S`)
  const fit = (str, w, size) => { let t = clean(str); if (tw(t, size) <= w) return t; while (t.length > 1 && tw(t + '...', size) > w) t = t.slice(0, -1); return t + '...' }

  const newPage = (first) => {
    ops = []; pages.push(ops)
    if (first) {
      RECT(0, 0, PW, 92, BUR); RECT(0, 92, PW, 3, GOLD)
      T(M, 46, 'QAVE', { f: 'F3', size: 32, col: GOLD, sp: 9 })
      T(M, 66, 'PREMIUM IRANIAN SAFFRON SUPER NEGIN', { size: 7, col: '0.93 0.88 0.76', sp: 2 })
      TR(PW - M, 44, 'LAPORAN STATISTIK', { f: 'F2', size: 13, col: '0.97 0.95 0.9', sp: 1.4 })
      TR(PW - M, 62, periodLabel(s), { size: 8.5, col: GOLD })
      TR(PW - M, 77, `Dijana ${generated.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' })}`, { size: 8, col: '0.93 0.88 0.76' })
      y = 124
    } else y = 50
  }

  const need = (h) => { if (y + h > PH - 50) newPage(false) }
  const heading = (txt) => { need(210); y += 12; T(M, y, txt, { f: 'F3', size: 17, col: BUR }); y += 8; LINE(M, y, PW - M, GOLD, 0.8); y += 18 }

  newPage(true)
  const a = s.summary
  const kpis = [['PESANAN', String(a.pesanan)], ['JUMLAH JUALAN', rmText(a.jualan)], ['PURATA PESANAN', rmText(a.purata)], ['SUDAH DIBAYAR', rmText(a.dibayar)], ['UNIT TERJUAL', String(a.unit)], ['PELANGGAN UNIK', String(a.pelanggan)]]
  const bw = (PW - 2 * M - 2 * 10) / 3
  kpis.forEach(([k, v], i) => {
    const x = M + (i % 3) * (bw + 10), yy = y + Math.floor(i / 3) * 62
    RECT(x, yy, bw, 52, TINT)
    T(x + 12, yy + 18, k, { size: 7.5, col: MUT, sp: 1 })
    T(x + 12, yy + 40, v, { f: 'F2', size: 16, col: BUR })
  })
  y += 124

  const tables = tablesOf(s)
  const byName = Object.fromEntries(tables.map((t) => [t.name, t]))
  const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ')
  const pie = (rows, fmtV = (v) => String(v)) => {
    const sl = pieSlices(rows.filter((r) => r.value > 0))
    const total = sl.reduce((q, x) => q + x.value, 0)
    if (!total) return
    const R = 56, r = 30, h = Math.max(2 * R + 12, sl.length * 17 + 16)
    need(h + 30)
    const cx = M + R + 10, cy = y + R
    let a0 = 0
    sl.forEach((x) => {
      const a1 = a0 + (x.value / total) * Math.PI * 2
      const n = Math.max(2, Math.ceil((a1 - a0) / (Math.PI / 60)))
      const P = (rad, a) => `${(cx + rad * Math.sin(a)).toFixed(2)} ${(PH - (cy - rad * Math.cos(a))).toFixed(2)}`
      let d = `${P(R, a0)} m`
      for (let i = 1; i <= n; i++) d += ` ${P(R, a0 + (a1 - a0) * i / n)} l`
      for (let i = n; i >= 0; i--) d += ` ${P(r, a0 + (a1 - a0) * i / n)} l`
      ops.push(`${rgb(x.color)} rg 1 1 1 RG 1.2 w ${d} h B`)
      a0 = a1
    })
    const lx = cx + R + 30
    sl.forEach((x, i) => {
      const ly = y + 14 + i * 17
      RECT(lx, ly - 8, 9, 9, rgb(x.color))
      T(lx + 16, ly, fit(x.label, 200, 9), { size: 9 })
      TR(PW - M - 6, ly, `${fmtV(x.value)}  (${(x.value / total * 100).toFixed(x.value / total < 0.1 ? 1 : 0)}%)`, { size: 9, col: MUT })
    })
    y += h + 8
  }
  const draw = (t, { bar } = {}) => {
    if (!t.rows.length) { need(40); T(M, y, 'Tiada data untuk tempoh ini.', { size: 9, col: MUT }); y += 22; return }
    const tot = t.cols.reduce((x, c) => x + (c.w || 14), 0), W = PW - 2 * M
    const xs = []; let cx = M
    t.cols.forEach((c) => { xs.push(cx); cx += (c.w || 14) / tot * W })
    xs.push(PW - M)
    const head = () => {
      RECT(M, y - 12, W, 20, BUR)
      t.cols.forEach((c, i) => { const num = c.f; const lab = c.h; if (num) TR(xs[i + 1] - 6, y, lab, { f: 'F2', size: 8, col: '0.97 0.95 0.9' }); else T(xs[i] + 6, y, lab, { f: 'F2', size: 8, col: '0.97 0.95 0.9' }) })
      y += 20
    }
    need(60); head()
    const max = bar ? Math.max(...t.rows.map((r) => Number(r[bar]) || 0), 1) : 1
    t.rows.forEach((r, ri) => {
      if (y + 20 > PH - 50) { newPage(false); head() }
      if (ri % 2) RECT(M, y - 12, W, 19, '0.985 0.975 0.955')
      r.forEach((v, i) => {
        const c = t.cols[i], f = (t.rowFmt && i === 1 ? t.rowFmt[ri] : null) || c.f
        const w = xs[i + 1] - xs[i] - 12
        if (typeof v === 'number') TR(xs[i + 1] - 6, y, fmtCell(v, f), { size: 9 })
        else T(xs[i] + 6, y, fit(v, w, 9), { size: 9 })
      })
      if (bar) { const bwid = (Number(r[bar]) || 0) / max * (xs[1] - xs[0] - 12); if (bwid > 0) RECT(xs[0] + 6, y + 3, Math.max(1.5, bwid), 2.2, GOLD) }
      y += 19
    })
    LINE(M, y - 11, PW - M)
    y += 6
  }

  heading('Ringkasan'); draw(byName['Ringkasan'])
  heading('Pesanan mengikut negeri'); pie(s.negeri.map((r) => ({ label: r.negeri, value: r.pesanan })), (v) => `${v} pesanan`); draw(byName['Negeri'], { bar: 1 })
  heading('Produk & pakej'); pie(s.produk.map((r) => ({ label: r.produk, value: r.unit })), (v) => `${v} unit`); draw(byName['Produk'])
  heading('Kod & affiliate'); pie(s.kod.map((r) => ({ label: r.affiliate ? `${r.kod} (${r.affiliate})` : r.kod, value: r.pesanan })), (v) => `${v} pesanan`); draw(byName['Kod & Affiliate'])
  heading('Jualan bulanan'); pie(s.bulan.map((r) => ({ label: r.bulan, value: r.jualan })), rmText); draw(byName['Bulanan'])
  heading('Status bayaran'); pie(s.bayar.map((r) => ({ label: r.status, value: r.pesanan })), (v) => `${v} pesanan`); draw(byName['Bayaran'])
  heading('Status penghantaran'); draw(byName['Penghantaran'])
  heading('Pelanggan teratas'); draw(byName['Pelanggan teratas'])

  // nombor halaman
  pages.forEach((p, i) => { p.push(`BT /F1 8 Tf ${MUT} rg 1 0 0 1 ${M} ${30} Tm (${esc('QAVE OFFICIAL  |  Laporan statistik')}) Tj ET`); const t = `Halaman ${i + 1} / ${pages.length}`; p.push(`BT /F1 8 Tf ${MUT} rg 1 0 0 1 ${PW - M - tw(t, 8)} ${30} Tm (${esc(t)}) Tj ET`) })

  const n = pages.length
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] /Count ${n} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>']
  pages.forEach((p, i) => {
    const content = p.join('\n')
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${7 + i * 2} 0 R >>`)
    objs.push({ dict: `<< /Length ${content.length} >>`, data: latin1(content) })
  })
  const parts = []; let pos = 0; const off = []
  const push = (u8) => { parts.push(u8); pos += u8.length }
  push(latin1('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'))
  objs.forEach((o, i) => {
    off.push(pos)
    if (typeof o === 'string') push(latin1(`${i + 1} 0 obj\n${o}\nendobj\n`))
    else { push(latin1(`${i + 1} 0 obj\n${o.dict}\nstream\n`)); push(o.data); push(latin1('\nendstream\nendobj\n')) }
  })
  const xref = pos
  push(latin1(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`))
  const out = new Uint8Array(pos); let k = 0
  for (const p of parts) { out.set(p, k); k += p.length }
  return out
}
