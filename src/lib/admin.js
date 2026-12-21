/* Fungsi sokongan untuk halaman admin: akses keupayaan Artifact, pengurai mesej WhatsApp,
   penjana dokumen untuk penerbitan semula, dan eksport CSV. */
import { useEffect, useState } from 'react'
import { fmtKod } from './promo'

/* ---------- Akses keupayaan (db, user, artifact, downloads) ---------- */
export function useRuntime() {
  const [rt, setRt] = useState({ ready: false, db: null, user: null, artifact: null, downloads: null, isAdmin: false })
  useEffect(() => {
    let dead = false
    ;(async () => {
      const c = typeof window !== 'undefined' ? window.claude : null
      if (!c || typeof c.use !== 'function') return !dead && setRt((r) => ({ ...r, ready: true }))
      const get = (n) => Promise.race([c.use(n).catch(() => null), new Promise((r) => setTimeout(() => r(null), 10000))])
      const [db, user, artifact, downloads] = await Promise.all([get('db'), get('user'), get('artifact'), get('downloads')])
      let isAdmin = false
      try { isAdmin = !!(await user?.canEdit()) } catch { /* bukan admin */ }
      if (!dead) setRt({ ready: true, db, user, artifact, downloads, isAdmin })
    })()
    return () => { dead = true }
  }, [])
  return rt
}

/* ---------- Pengurai mesej ---------- */
const num = (s) => parseFloat(String(s).replace(/,/g, '')) || 0
const one = (t, label) => {
  const m = t.match(new RegExp(`^[ \\t>*_-]*${label}:[ \\t]*(.*)$`, 'im'))
  return m ? m[1].replace(/[*_]/g, '').trim() : ''
}
const round2 = (n) => Math.round(n * 100) / 100

export function parseOrderMessage(raw) {
  const t = String(raw || '').replace(/\r/g, '')
  const errs = []
  const warns = []
  const ref = (t.match(/No\.?\s*Rujukan:\s*\*?([A-Za-z0-9-]+)/i) || [])[1] || ''
  const items = []
  const re = /^[ \t]*\d+\.[ \t]*(.+?)\s*\n[ \t]*(\d+)[ \t]*x[ \t]*RM[ \t]*([\d,.]+)[ \t]*=[ \t]*RM[ \t]*([\d,.]+)/gim
  let m
  while ((m = re.exec(t))) items.push({ nama: m[1].trim(), qty: parseInt(m[2], 10), harga: num(m[3]), jumlah: num(m[4]) })
  const subtotal = num((t.match(/Jumlah Kecil:\s*RM\s*([\d,.]+)/i) || [])[1])
  const kodM = t.match(/Kod Diskaun:\s*([A-Za-z0-9-]+)/i)
  const kod = kodM ? kodM[1].replace(/[^A-Za-z0-9]/g, '').toUpperCase() : ''
  const diskaun = num((t.match(/Diskaun:\s*-\s*RM\s*([\d,.]+)/i) || [])[1])
  const shM = t.match(/Penghantaran\s*\((.*?)\):\s*(PERCUMA|RM\s*[\d,.]+)/i)
  const shipping = shM ? (/PERCUMA/i.test(shM[2]) ? 0 : num(shM[2].replace(/[^\d.,]/g, ''))) : null
  const zon = shM ? shM[1].trim() : ''
  const total = num((t.match(/JUMLAH BAYARAN:\s*\*?\s*RM\s*([\d,.]+)/i) || [])[1])
  const al = t.match(/Alamat:\s*([\s\S]*?)\n[ \t>*_-]*Poskod:/i)
  const d = {
    ref: ref.toUpperCase(),
    nama: one(t, 'Nama'), telefon: one(t, 'No\\.? ?Telefon'), email: (one(t, 'Emel').match(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/) || [''])[0].toLowerCase(),
    alamat: al ? al[1].replace(/\s*\n+\s*/g, ', ').trim() : '', poskod: one(t, 'Poskod'), negeri: one(t, 'Negeri'),
    catatan: one(t, 'Catatan'), pilihBayar: one(t, 'Pilihan Bayaran'), items, subtotal, kod, diskaun, shipping, zon, total,
  }
  if (!ref) errs.push('No. rujukan tiada. Pastikan mesej disalin penuh dari atas.')
  if (!items.length) errs.push('Tiada item pesanan dijumpai.')
  if (!d.nama) errs.push('Nama penerima tiada.')
  if (!d.telefon) errs.push('No. telefon tiada.')
  if (!d.alamat) errs.push('Alamat tiada.')
  if (!/^\d{5}$/.test(d.poskod)) errs.push('Poskod tiada atau tidak 5 digit.')
  if (!d.negeri) errs.push('Negeri tiada.')
  if (!total) errs.push('Jumlah bayaran tiada.')
  if (!errs.length) {
    const sum = round2(items.reduce((a, i) => a + i.jumlah, 0))
    if (Math.abs(sum - subtotal) > 0.01) warns.push(`Jumlah item (RM ${sum.toFixed(2)}) tidak sama dengan Jumlah Kecil dalam mesej (RM ${subtotal.toFixed(2)}).`)
    const calc = round2(subtotal - diskaun + (shipping || 0))
    if (Math.abs(calc - total) > 0.01) warns.push(`Jumlah dikira RM ${calc.toFixed(2)} tetapi mesej tulis RM ${total.toFixed(2)}. Mesej mungkin diubah. Semak dengan pelanggan.`)
  }
  const dm = ref.match(/^QV(\d{2})(\d{2})(\d{2})-/i)
  d.tarikh = dm ? new Date(2000 + +dm[1], +dm[2] - 1, +dm[3]).getTime() : Date.now()
  return { d, errs, warns }
}

export function parseReviewMessage(raw) {
  const t = String(raw || '').replace(/\r/g, '')
  const errs = []
  const warns = []
  const name = one(t, 'Nama')
  const location = one(t, 'Lokasi')
  const rating = parseInt((t.match(/Penilaian:\s*(\d)\s*\/\s*5/i) || [])[1], 10) || 0
  const orderRef = one(t, 'No\\.? ?Pesanan')
  const tm = t.match(/Ulasan:\s*\n([\s\S]*?)(?:\n\s*Kebenaran paparan:|$)/i)
  const text = tm ? tm[1].trim() : ''
  const consent = /Kebenaran paparan:\s*YA/i.test(t)
  if (!name) errs.push('Nama tiada.')
  if (!rating) errs.push('Penilaian bintang tiada.')
  if (text.length < 10) errs.push('Teks ulasan tiada atau terlalu pendek.')
  if (!consent) warns.push('Pelanggan tidak menyatakan kebenaran paparan. Minta kebenaran dahulu sebelum menambah ke testimoni.')
  if (/\b(ubat|sembuh|rawat|penyakit|darah tinggi|tekanan darah|kencing manis|diabetes|kolesterol|kanser|jantung)\b/i.test(text)) warns.push('Ulasan menyebut tentang penyakit atau rawatan. Ini boleh dianggap dakwaan kesihatan. Pertimbangkan untuk tidak memaparkannya atau menyunting dengan kebenaran pelanggan.')
  return { d: { name, location, rating, orderRef, text, consent }, errs, warns }
}

/* ---------- Dokumen untuk penerbitan semula ---------- */
const RESET =
  ':root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}'

export function buildDocument(cfg) {
  const q = (sel, test) => Array.from(document.querySelectorAll(sel)).find(test)
  const title = document.querySelector('title')
  const link = q('link[rel="stylesheet"]', (e) => /fonts\.googleapis\.com/.test(e.href))
  const style = q('style', (e) => e.textContent.includes('--burgundy') && e.textContent.length > 5000)
  const script = q('script[type="module"]', (e) => !e.src && e.textContent.length > 50000)
  if (!style || !script) throw new Error('Struktur halaman tidak dikenali. Penerbitan dibatalkan.')
  const safe = (s) => s.replace(/<\/script/gi, '<\\/script')
  const json = JSON.stringify(cfg).replace(/</g, '\\u003c')
  return (
    '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' +
    RESET + '</style></head><body>' +
    `<title>${title ? title.textContent : 'QAVE Official'}</title>` +
    (link ? `<link rel="stylesheet" href="${link.getAttribute('href')}">` : '') +
    `<style>${style.textContent}</style>` +
    '<div id="root"></div>' +
    `<script id="qave-config" type="application/json">${json}</script>` +
    `<script type="module">${safe(script.textContent)}</script>` +
    '</body></html>'
  )
}

/* ---------- CSV ---------- */
export function ordersToCSV(orders) {
  const cols = ['No. rujukan', 'Tarikh', 'Nama', 'Telefon', 'Alamat', 'Poskod', 'Negeri', 'Item', 'Jumlah kecil', 'Kod diskaun', 'Diskaun', 'Penghantaran', 'Jumlah', 'Bayaran', 'Deposit', 'Status hantar', 'Kurier', 'No. tracking', 'Catatan pelanggan', 'Nota admin']
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const rows = orders.map((o) => [
    o.ref, new Date(o.tarikh || o.createdAt).toISOString().slice(0, 10), o.nama, o.telefon, o.alamat, o.poskod, o.negeri,
    (o.items || []).map((i) => `${i.qty} x ${i.nama}`).join('; '), o.subtotal, o.kod ? fmtKod(o.kod) : '', o.diskaun, o.shipping, o.total,
    o.bayar, o.deposit || '', o.hantar, o.kurier || '', o.tracking || '', o.catatan || '', o.nota || '',
  ])
  return '﻿' + [cols, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
}

export const rm = (n) => `RM ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
