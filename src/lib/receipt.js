/* Resit pembelian: pengekodan ke pautan, dan penjana PDF tanpa pustaka (fon Helvetica/Times terbina dalam PDF). */
import { STORE, IMAGES } from '../config/store'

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
export const tw = (s, size) => [...s].reduce((a, c) => a + (W[c] || 556), 0) * size / 1000
export const clean = (s) => String(s ?? '').replace(/[×✕]/g, 'x').replace(/[—–]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/·/g, '-').replace(/[^\x20-\x7E]/g, '')
export const esc = (s) => clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const BUR = '0.392 0.118 0.196', GOLD = '0.725 0.604 0.349', INK = '0.188 0.157 0.125', MUT = '0.427 0.384 0.337'

function wrap(text, max) {
  const out = []; let line = ''
  for (const w of clean(text).split(/\s+/)) {
    if ((line + ' ' + w).trim().length > max) { if (line) out.push(line); line = w } else line = (line + ' ' + w).trim()
  }
  if (line) out.push(line)
  return out.length ? out : ['']
}

export function buildReceiptPdf(r, imgs = {}) {
  const PW = 595, PH = 842, M = 48
  const ops = []
  const T = (x, y, s, { f = 'F1', size = 10, col = INK, sp = 0 } = {}) => ops.push(`BT /${f} ${size} Tf ${col} rg ${sp} Tc 1 0 0 1 ${x} ${PH - y} Tm (${esc(s)}) Tj ET`)
  const TR = (xr, y, s, o = {}) => T(xr - tw(clean(s), o.size || 10), y, s, o)
  const RECT = (x, y, w, h, col) => ops.push(`${col} rg ${x} ${PH - y - h} ${w} ${h} re f`)
  const LINE = (x1, y, x2, col = '0.88 0.86 0.82', wd = 0.6) => ops.push(`${col} RG ${wd} w ${x1} ${PH - y} m ${x2} ${PH - y} l S`)

  // kepala: gambar (fon laman + logo) jika ada, jika tidak teks biasa
  RECT(0, 0, PW, 120, BUR)
  if (imgs.banner) ops.push(`q ${PW} 0 0 120 0 ${PH - 120} cm /Im1 Do Q`)
  else {
    T(M, 66, 'QAVE', { f: 'F3', size: 40, col: GOLD, sp: 10 })
    T(M, 90, 'PREMIUM IRANIAN SAFFRON SUPER NEGIN', { size: 8, col: '0.93 0.88 0.76', sp: 2.4 })
    TR(PW - M, 62, 'RESIT PEMBELIAN', { f: 'F2', size: 13, col: '0.97 0.95 0.9', sp: 1.5 })
    TR(PW - M, 82, r.ref, { size: 10, col: GOLD, sp: 1 })
  }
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

  // cop PAID di tengah kertas (condong, lut sinar)
  {
    const cx = PW / 2, cy = PH - 560, ang = -14 * Math.PI / 180, c = Math.cos(ang).toFixed(4), sn = Math.sin(ang).toFixed(4)
    const word = 'PAID', ws = (tw(word, 70) * 1) + 7 * 3 * 0 // lebar anggaran tanpa jarak
    ops.push(`q /GS1 gs ${c} ${sn} ${-sn} ${c} ${cx} ${cy} cm ${BUR} RG ${BUR} rg`)
    ops.push('5 w -135 -52 270 104 re S 1.6 w -127 -44 254 88 re S')
    ops.push(`BT /F2 66 Tf 5 Tc 1 0 0 1 ${-(tw(word, 66) + 15) / 2} -14 Tm (${word}) Tj ET`)
    ops.push(`BT /F2 9 Tf 3 Tc 1 0 0 1 ${-(tw('SUDAH DIBAYAR', 9) + 36) / 2} -38 Tm (SUDAH DIBAYAR) Tj ET`)
    ops.push('Q')
    void ws
  }

  // kaki
  const fy = PH - 128
  LINE(M, fy, PW - M, GOLD, 0.8)
  if (imgs.thanks) ops.push(`q 330 0 0 30 ${M} ${PH - fy - 40} cm /Im2 Do Q`)
  else T(M, fy + 28, 'Terima kasih kerana memilih QAVE Official.', { f: 'F3', size: 15, col: BUR })
  const ph = STORE.whatsappNumber
  T(M, fy + 50, `WhatsApp +${ph.slice(0, 2)} ${ph.slice(2, 4)}-${ph.slice(4, 8)} ${ph.slice(8)}   |   ${STORE.email}   |   TikTok & Instagram @qave.official`, { size: 8.5, col: MUT })
  T(M, fy + 68, `${STORE.company.name}  |  ${STORE.company.regNo}`, { f: 'F2', size: 8.5, col: BUR })
  T(M, fy + 84, 'This is an electronically generated receipt.', { size: 8, col: MUT })
  T(M, fy + 97, 'Sila hubungi kami melalui WhatsApp jika ada pertanyaan tentang pesanan anda.', { size: 7.5, col: MUT })

  const content = ops.join('\n')
  const xo = (imgs.banner ? ' /Im1 8 0 R' : '') + (imgs.thanks ? ' /Im2 9 0 R' : '')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> /ExtGState << /GS1 << /ca 0.2 /CA 0.2 >> >>${xo ? ` /XObject <<${xo} >>` : ''} >> /Contents 7 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>',
    { dict: `<< /Length ${content.length} >>`, data: latin1(content) },
  ]
  if (imgs.banner) objs.push({ dict: `<< /Type /XObject /Subtype /Image /Width ${imgs.banner.w} /Height ${imgs.banner.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgs.banner.bytes.length} >>`, data: imgs.banner.bytes })
  if (imgs.thanks) objs.push({ dict: `<< /Type /XObject /Subtype /Image /Width ${imgs.thanks.w} /Height ${imgs.thanks.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgs.thanks.bytes.length} >>`, data: imgs.thanks.bytes })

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

export function latin1(str) { const b = new Uint8Array(str.length); for (let i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 255; return b }

/* ---------- gambar pengepala & ayat terima kasih, dilukis dengan fon laman (Cormorant Garamond / Inter) ---------- */
async function renderImages(r) {
  try {
    if (typeof document === 'undefined') return {}
    await Promise.all([
      document.fonts.load('500 40px "Cormorant Garamond"'), document.fonts.load('italic 500 20px "Cormorant Garamond"'), document.fonts.load('500 12px Inter'),
    ]).catch(() => {})
    const logo = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = IMAGES.logo })
    const S = 3
    const mk = (w, h, bg) => { const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.scale(S, S); x.textBaseline = 'alphabetic'; return { c, x } }
    const spaced = (x, text, px, y, sp, align = 'left') => {
      const chars = [...text]; const ws = chars.map((ch) => x.measureText(ch).width)
      const total = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1)
      let cx = align === 'right' ? px - total : px
      chars.forEach((ch, i) => { x.fillText(ch, cx, y); cx += ws[i] + sp })
    }
    const jpeg = async (c, q = 0.95) => { const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', q)); return { bytes: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height } }

    const b = mk(595, 120, '#641E32')
    if (logo) b.x.drawImage(logo, 48, 32, 58, 58)
    b.x.fillStyle = '#B99A59'; b.x.font = '500 40px "Cormorant Garamond", Georgia, serif'; spaced(b.x, 'QAVE', 118, 66, 13)
    b.x.fillStyle = '#EDE0C2'; b.x.font = '500 7.5px Inter, Arial, sans-serif'; spaced(b.x, 'PREMIUM IRANIAN SAFFRON SUPER NEGIN', 119, 88, 2.1)
    b.x.fillStyle = '#F7F3EB'; b.x.font = 'italic 500 21px "Cormorant Garamond", Georgia, serif'; spaced(b.x, 'Resit Pembelian', 547, 62, 0.4, 'right')
    b.x.fillStyle = '#D8C388'; b.x.font = '500 9.5px Inter, Arial, sans-serif'; spaced(b.x, r.ref, 547, 84, 1.2, 'right')

    const t = mk(330, 30, '#FFFFFF')
    t.x.fillStyle = '#641E32'; t.x.font = 'italic 500 19px "Cormorant Garamond", Georgia, serif'; t.x.fillText('Terima kasih kerana memilih QAVE Official.', 0, 22)
    return { banner: await jpeg(b.c), thanks: await jpeg(t.c, 1) }
  } catch { return {} }
}

/* Simpan PDF: guna keupayaan muat turun Artifact jika ada, jika tidak pautan muat turun biasa */
export async function savePdf(r) {
  const filename = `Resit-QAVE-${r.ref}.pdf`
  const bytes = buildReceiptPdf(r, await renderImages(r))
  try {
    const dl = typeof window !== 'undefined' && window.claude && (await window.claude.use('downloads'))
    if (dl) { await dl.save({ filename, data: bytes }); return 'saved' }
  } catch (e) { if (e && e.code === 'declined') return 'declined' }
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'saved'
}
