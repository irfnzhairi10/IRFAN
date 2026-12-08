/* Statistik pesanan untuk admin: dikira daripada rekod pesanan; digunakan oleh paparan, PDF dan Excel. */
import { normStatus } from '../components/AdminShip'

export const PERIODS = [['semua', 'Semua masa'], ['7', '7 hari lepas'], ['30', '30 hari lepas'], ['bulan', 'Bulan ini'], ['tahun', 'Tahun ini']]
const BAYAR = { belum: 'Belum bayar', deposit: 'Deposit', sudah: 'Sudah bayar' }
const HANTAR = { diterima: 'Diterima', dipos: 'Dipos', penghantaran: 'Dalam penghantaran', selesai: 'Selesai', dibatal: 'Dibatalkan' }
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100
const ts = (o) => o.tarikh || o.createdAt || 0
/* tarikh mengikut waktu Malaysia (UTC+8), format TTTT-BB-HH */
const myDay = (t) => new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10)

export function periodRange(period, now = Date.now()) {
  const today = myDay(now)
  if (period === '7' || period === '30') return { from: myDay(now - (Number(period) - 1) * 86400000), to: today }
  if (period === 'bulan') return { from: today.slice(0, 8) + '01', to: today }
  if (period === 'tahun') return { from: today.slice(0, 5) + '01-01', to: today }
  return { from: '', to: '' }
}

export const kodLabel = (k) => (/^QVS/.test(k) ? `QVS-${k.slice(3)}` : k)

function group(list, keyOf) {
  const m = new Map()
  for (const o of list) {
    const k = keyOf(o)
    if (!m.has(k)) m.set(k, [])
    m.get(k).push(o)
  }
  return m
}
const sum = (list, f) => r2(list.reduce((a, o) => a + (Number(f(o)) || 0), 0))

export function computeStats(orders, period = 'semua', now = Date.now()) {
  const { from, to } = periodRange(period, now)
  const inRange = (orders || []).filter((o) => { const d = myDay(ts(o)); return (!from || d >= from) && (!to || d <= to) })
  const cancelled = inRange.filter((o) => normStatus(o.hantar) === 'dibatal')
  const list = inRange.filter((o) => normStatus(o.hantar) !== 'dibatal')
  const n = list.length
  const sales = sum(list, (o) => o.total)
  const paid = list.filter((o) => o.bayar === 'sudah')
  const phoneKey = (o) => String(o.telefon || '').replace(/\D/g, '').replace(/^6/, '') || o.nama
  const custs = group(list, phoneKey)

  const summary = {
    pesanan: n, jualan: sales, purata: n ? r2(sales / n) : 0,
    dibayar: sum(paid, (o) => o.total), bilDibayar: paid.length,
    belumBayar: n - paid.length, nilaiBelumBayar: r2(sales - sum(paid, (o) => o.total)),
    diskaun: sum(list, (o) => o.diskaun), penghantaran: sum(list, (o) => o.shipping),
    pelanggan: custs.size, berulang: [...custs.values()].filter((v) => v.length > 1).length,
    unit: list.reduce((a, o) => a + (o.items || []).reduce((b, i) => b + (Number(i.qty) || 0), 0), 0),
    dibatal: cancelled.length,
  }

  const share = (v) => (sales ? v / sales : 0)
  const negeri = [...group(list, (o) => o.negeri || 'Tiada negeri')].map(([k, v]) => ({ negeri: k, pesanan: v.length, jualan: sum(v, (o) => o.total), kongsi: share(sum(v, (o) => o.total)) }))
    .sort((a, b) => b.pesanan - a.pesanan || b.jualan - a.jualan)

  const prod = new Map()
  for (const o of list) for (const i of o.items || []) {
    const k = i.nama || 'Tanpa nama'
    const e = prod.get(k) || { produk: k, unit: 0, pesanan: 0, jualan: 0 }
    e.unit += Number(i.qty) || 0; e.pesanan += 1; e.jualan = r2(e.jualan + (Number(i.jumlah) || (Number(i.qty) || 0) * (Number(i.harga) || 0)))
    prod.set(k, e)
  }
  const produk = [...prod.values()].sort((a, b) => b.unit - a.unit || b.jualan - a.jualan)

  const kod = [...group(list.filter((o) => o.kod), (o) => o.kod)].map(([k, v]) => ({ kod: kodLabel(k), affiliate: /^QVS/.test(k) ? k.slice(3) : '', pesanan: v.length, jualan: sum(v, (o) => o.total), diskaun: sum(v, (o) => o.diskaun) }))
    .sort((a, b) => b.pesanan - a.pesanan || b.jualan - a.jualan)

  const hari = [...group(list, (o) => myDay(ts(o)))].map(([k, v]) => ({ tarikh: k, pesanan: v.length, jualan: sum(v, (o) => o.total) })).sort((a, b) => (a.tarikh < b.tarikh ? -1 : 1))
  const bulan = [...group(list, (o) => myDay(ts(o)).slice(0, 7))].map(([k, v]) => ({ bulan: `${BULAN[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`, key: k, pesanan: v.length, jualan: sum(v, (o) => o.total) })).sort((a, b) => (a.key < b.key ? -1 : 1))

  const bayar = Object.keys(BAYAR).map((k) => ({ status: BAYAR[k], pesanan: list.filter((o) => (o.bayar || 'belum') === k).length, jualan: sum(list.filter((o) => (o.bayar || 'belum') === k), (o) => o.total) }))
  const hantar = Object.keys(HANTAR).map((k) => ({ status: HANTAR[k], pesanan: inRange.filter((o) => normStatus(o.hantar) === k).length })).filter((x) => x.pesanan > 0)

  const pelanggan = [...custs.values()].map((v) => ({ nama: v[0].nama, telefon: v[0].telefon, negeri: v[0].negeri || '', pesanan: v.length, jualan: sum(v, (o) => o.total) }))
    .sort((a, b) => b.jualan - a.jualan).slice(0, 10)

  return { period, from, to, summary, negeri, produk, kod, hari, bulan, bayar, hantar, pelanggan, list }
}

export const periodLabel = (s) => {
  const p = PERIODS.find((x) => x[0] === s.period)
  return `${p ? p[1] : ''}${s.from ? ` (${s.from} hingga ${s.to})` : ''}`
}

/* Jadual generik untuk PDF/Excel. fmt: 'rm' | 'pct' | 'int' | undefined */
export function tablesOf(s) {
  const a = s.summary
  const ringkasan = [
    { k: 'Tempoh', v: periodLabel(s) },
    { k: 'Jumlah pesanan', v: a.pesanan, f: 'int' }, { k: 'Jumlah jualan', v: a.jualan, f: 'rm' }, { k: 'Purata setiap pesanan', v: a.purata, f: 'rm' },
    { k: 'Unit terjual', v: a.unit, f: 'int' }, { k: 'Jualan sudah dibayar', v: a.dibayar, f: 'rm' }, { k: 'Bil. pesanan belum dibayar penuh', v: a.belumBayar, f: 'int' },
    { k: 'Nilai belum dibayar', v: a.nilaiBelumBayar, f: 'rm' }, { k: 'Diskaun diberikan', v: a.diskaun, f: 'rm' }, { k: 'Kutipan penghantaran', v: a.penghantaran, f: 'rm' },
    { k: 'Pelanggan unik', v: a.pelanggan, f: 'int' }, { k: 'Pelanggan beli lebih sekali', v: a.berulang, f: 'int' }, { k: 'Pesanan dibatalkan (tidak dikira)', v: a.dibatal, f: 'int' },
  ]
  const T = (name, cols, rows) => ({ name, cols, rows: rows.map((r) => cols.map((c) => r[c.k])) })
  return [
    { name: 'Ringkasan', cols: [{ h: 'Perkara', w: 34 }, { h: 'Nilai', w: 30 }], rowFmt: ringkasan.map((r) => r.f || null), rows: ringkasan.map((r) => [r.k, r.v]) },
    T('Negeri', [{ h: 'Negeri', k: 'negeri', w: 24 }, { h: 'Pesanan', k: 'pesanan', w: 12, f: 'int' }, { h: 'Jualan (RM)', k: 'jualan', w: 16, f: 'rm' }, { h: 'Kongsi jualan', k: 'kongsi', w: 14, f: 'pct' }], s.negeri),
    T('Produk', [{ h: 'Produk / pakej', k: 'produk', w: 46 }, { h: 'Unit', k: 'unit', w: 10, f: 'int' }, { h: 'Dalam pesanan', k: 'pesanan', w: 14, f: 'int' }, { h: 'Jualan (RM)', k: 'jualan', w: 16, f: 'rm' }], s.produk),
    T('Kod & Affiliate', [{ h: 'Kod', k: 'kod', w: 18 }, { h: 'Affiliate', k: 'affiliate', w: 16 }, { h: 'Pesanan', k: 'pesanan', w: 12, f: 'int' }, { h: 'Jualan (RM)', k: 'jualan', w: 16, f: 'rm' }, { h: 'Diskaun (RM)', k: 'diskaun', w: 16, f: 'rm' }], s.kod),
    T('Bulanan', [{ h: 'Bulan', k: 'bulan', w: 16 }, { h: 'Pesanan', k: 'pesanan', w: 12, f: 'int' }, { h: 'Jualan (RM)', k: 'jualan', w: 16, f: 'rm' }], s.bulan),
    T('Harian', [{ h: 'Tarikh', k: 'tarikh', w: 14 }, { h: 'Pesanan', k: 'pesanan', w: 12, f: 'int' }, { h: 'Jualan (RM)', k: 'jualan', w: 16, f: 'rm' }], s.hari),
    T('Bayaran', [{ h: 'Status bayaran', k: 'status', w: 20 }, { h: 'Pesanan', k: 'pesanan', w: 12, f: 'int' }, { h: 'Nilai (RM)', k: 'jualan', w: 16, f: 'rm' }], s.bayar),
    T('Penghantaran', [{ h: 'Status', k: 'status', w: 24 }, { h: 'Pesanan', k: 'pesanan', w: 12, f: 'int' }], s.hantar),
    T('Pelanggan teratas', [{ h: 'Nama', k: 'nama', w: 28 }, { h: 'Telefon', k: 'telefon', w: 16 }, { h: 'Negeri', k: 'negeri', w: 18 }, { h: 'Pesanan', k: 'pesanan', w: 10, f: 'int' }, { h: 'Jualan (RM)', k: 'jualan', w: 16, f: 'rm' }], s.pelanggan),
  ]
}

/* Senarai pesanan penuh sebagai helaian Excel */
export function ordersSheet(list) {
  const cols = [['No. rujukan', 18], ['Tarikh', 12], ['Nama', 24], ['Telefon', 15], ['Negeri', 16], ['Poskod', 9], ['Item', 46], ['Jumlah kecil (RM)', 16, 'rm'], ['Kod', 16], ['Diskaun (RM)', 14, 'rm'], ['Penghantaran (RM)', 17, 'rm'], ['Jumlah (RM)', 14, 'rm'], ['Bayaran', 14], ['Status hantar', 18]]
  return {
    name: 'Pesanan',
    cols: cols.map(([h, w, f]) => ({ h, w, f })),
    rows: list.slice().sort((a, b) => ts(a) - ts(b)).map((o) => [o.ref, myDay(ts(o)), o.nama, o.telefon, o.negeri || '', o.poskod || '', (o.items || []).map((i) => `${i.qty} x ${i.nama}`).join('; '), Number(o.subtotal) || 0, o.kod ? kodLabel(o.kod) : '', Number(o.diskaun) || 0, Number(o.shipping) || 0, Number(o.total) || 0, BAYAR[o.bayar || 'belum'] || '', HANTAR[normStatus(o.hantar)] || '']),
  }
}
