/* Resit pembelian: pengekodan ke pautan, dan penjana PDF tanpa pustaka (fon Helvetica/Times terbina dalam PDF). */
import { STORE } from '../config/store'

/* ---------- pautan: #resit + base62 (hanya huruf & nombor, supaya selamat sebagai nama hash) ---------- */
const A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const B = (x) => BigInt(x)
export function encodeReceipt(r) {
  const bytes = [1].concat(Array.from(new TextEncoder().encode(JSON.stringify(r)))) // 1 = penanda supaya sifar di depan tidak hilang
  let n = B(0)
  for (const b of bytes) n = n * B(256) + B(b)
  let out = ''
  while (n > B(0)) { out = A62[Number(n % B(62))] + out; n = n / B(62) }
  return out
}
export function decodeReceipt(s) {
  try {
    let n = B(0)
    for (const ch of s) { const i = A62.indexOf(ch); if (i < 0) return null; n = n * B(62) + B(i) }
    const bytes = []
    while (n > B(0)) { bytes.unshift(Number(n % B(256))); n = n / B(256) }
    if (bytes.shift() !== 1) return null
    const r = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes)))
    return r && r.v === 1 && r.ref && Array.isArray(r.items) ? r : null
  } catch { return null }
}

/* Data resit daripada rekod pesanan (alamat penuh sengaja tidak disertakan; telefon disorok) */
export function receiptFromOrder(o) {
  const ph = String(o.telefon || '').replace(/\D/g, '')
  return {
    v: 1, ref: o.ref, d: o.tarikh || o.createdAt || Date.now(), n: o.nama, p: ph ? `${ph.slice(0, 3)}****${ph.slice(-3)}` : '', s: o.negeri || '',
    items: (o.items || []).map((i) => [i.nama, i.qty, i.harga, i.jumlah]),
    sub: o.subtotal, kod: o.kod || '', disc: o.diskaun || 0, ship: o.shipping || 0, total: o.total,
  }
}
export function receiptUrl(r) {
  const base = (STORE.shareUrl || (typeof location !== 'undefined' ? location.href : '')).split('#')[0]
  return `${base}#resit${encodeReceipt(r)}`
}
export const rmText = (n) => `RM ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const receiptDate = (ts) => new Date(ts).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' })

/* ---------- PDF ---------- */
const W = { ' ': 278, '.': 278, ',': 278, '-': 333, ':': 278, '/': 278, '(': 333, ')': 333, R: 722, M: 833, '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556, '8': 556, '9': 556 }
const tw = (s, size) => [...s].reduce((a, c) => a + (W[c] || 556), 0) * size / 1000
const clean = (s) => String(s ?? '').replace(/[×✕]/g, 'x').replace(/[—–]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/·/g, '-').replace(/[^\x20-\x7E]/g, '')
const esc = (s) => clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const BUR = '0.392 0.118 0.196', GOLD = '0.725 0.604 0.349', INK = '0.188 0.157 0.125', MUT = '0.427 0.384 0.337'

function wrap(text, max) {
  const out = []; let line = ''
  for (const w of clean(text).split(/\s+/)) {
    if ((line + ' ' + w).trim().length > max) { if (line) out.push(line); line = w } else line = (line + ' ' + w).trim()
  }
  if (line) out.push(line)
  return out.length ? out : ['']
}

export function buildReceiptPdf(r) {
  const PW = 595, PH = 842, M = 48
  const ops = []
  const T = (x, y, s, { f = 'F1', size = 10, col = INK, sp = 0 } = {}) => ops.push(`BT /${f} ${size} Tf ${col} rg ${sp} Tc 1 0 0 1 ${x} ${PH - y} Tm (${esc(s)}) Tj ET`)
  const TR = (xr, y, s, o = {}) => T(xr - tw(clean(s), o.size || 10), y, s, o)
  const RECT = (x, y, w, h, col) => ops.push(`${col} rg ${x} ${PH - y - h} ${w} ${h} re f`)
  const LINE = (x1, y, x2, col = '0.88 0.86 0.82', wd = 0.6) => ops.push(`${col} RG ${wd} w ${x1} ${PH - y} m ${x2} ${PH - y} l S`)

  // kepala
  RECT(0, 0, PW, 120, BUR)
  T(M, 66, 'QAVE', { f: 'F3', size: 40, col: GOLD, sp: 10 })
  T(M, 90, 'PREMIUM IRANIAN SAFFRON SUPER NEGIN', { size: 8, col: '0.93 0.88 0.76', sp: 2.4 })
  TR(PW - M, 62, 'RESIT PEMBELIAN', { f: 'F2', size: 13, col: '0.97 0.95 0.9', sp: 1.5 })
  TR(PW - M, 82, r.ref, { size: 10, col: GOLD, sp: 1 })
  RECT(0, 120, PW, 3, GOLD)

  let y = 160
  const row = (k, v) => { T(M, y, k, { size: 9, col: MUT, sp: 0.6 }); T(M + 110, y, v, { f: 'F2', size: 10.5 }); y += 21 }
  row('NO. RUJUKAN', r.ref); row('TARIKH', receiptDate(r.d)); row('NAMA', String(r.n || '').toUpperCase())
  if (r.p) row('TELEFON', r.p)
  if (r.s) row('NEGERI', r.s)
  row('STATUS BAYARAN', 'SUDAH DIBAYAR')

  // jadual
  y += 14
  RECT(M, y - 14, PW - 2 * M, 24, '0.96 0.94 0.9')
  T(M + 8, y + 2, 'ITEM', { f: 'F2', size: 8.5, col: BUR, sp: 1.2 }); TR(330, y + 2, 'KUANTITI', { f: 'F2', size: 8.5, col: BUR, sp: 1.2 })
  TR(425, y + 2, 'HARGA', { f: 'F2', size: 8.5, col: BUR, sp: 1.2 }); TR(PW - M - 18, y + 2, 'JUMLAH', { f: 'F2', size: 8.5, col: BUR, sp: 1.2 })
  y += 30
  for (const [name, qty, unit, line] of r.items) {
    const ls = wrap(name, 44)
    ls.forEach((l, i) => T(M + 8, y + i * 13, l, { size: 10 }))
    TR(330, y, String(qty), { size: 10 }); TR(430, y, rmText(unit), { size: 10 }); TR(PW - M - 8, y, rmText(line), { f: 'F2', size: 10 })
    y += ls.length * 13 + 8; LINE(M, y - 8, PW - M)
  }

  // jumlah
  y += 10
  const tot = (k, v, o = {}) => { TR(430, y, k, { size: 10, col: MUT, ...o }); TR(PW - M - 8, y, v, { size: 10, ...o }); y += 20 }
  tot('Jumlah kecil', rmText(r.sub))
  if (r.disc > 0) tot(`Diskaun${r.kod ? ' (' + r.kod + ')' : ''}`, '-' + rmText(r.disc))
  tot('Penghantaran', r.ship === 0 ? 'PERCUMA' : rmText(r.ship))
  LINE(300, y - 6, PW - M, GOLD, 1)
  y += 6
  TR(430, y + 4, 'JUMLAH DIBAYAR', { f: 'F2', size: 10.5, col: BUR, sp: 0.8 }); TR(PW - M - 8, y + 4, rmText(r.total), { f: 'F2', size: 17, col: BUR })

  // kaki
  const fy = PH - 110
  LINE(M, fy, PW - M, GOLD, 0.8)
  T(M, fy + 28, 'Terima kasih kerana memilih QAVE Official.', { f: 'F3', size: 15, col: BUR })
  const ph = STORE.whatsappNumber
  T(M, fy + 50, `WhatsApp +${ph.slice(0, 2)} ${ph.slice(2, 4)}-${ph.slice(4, 8)} ${ph.slice(8)}   |   ${STORE.email}   |   TikTok & Instagram @qave.official`, { size: 8.5, col: MUT })
  T(M, fy + 68, 'Resit ini dijana oleh QAVE Official. Sila hubungi kami melalui WhatsApp jika ada pertanyaan tentang pesanan anda.', { size: 7.5, col: MUT })

  const content = ops.join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ]
  let pdf = '%PDF-1.4\n'; const off = []
  objs.forEach((o, i) => { off.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const xref = pdf.length
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const bytes = new Uint8Array(pdf.length); for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 255
  return bytes
}

/* Simpan PDF: guna keupayaan muat turun Artifact jika ada, jika tidak pautan muat turun biasa */
export async function savePdf(r) {
  const filename = `Resit-QAVE-${r.ref}.pdf`
  const bytes = buildReceiptPdf(r)
  try {
    const dl = typeof window !== 'undefined' && window.claude && (await window.claude.use('downloads'))
    if (dl) { await dl.save({ filename, data: bytes }); return 'saved' }
  } catch (e) { if (e && e.code === 'declined') return 'declined' }
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'saved'
}
