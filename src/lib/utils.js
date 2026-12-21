import { STORE, PRODUCTS, SHIPPING, STATES } from '../config/store'
import { fmtKod, promoLabel } from './promo'

export const formatRM = (n) =>
  `${STORE.currency} ${Number(n).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function findLine(line) {
  const product = PRODUCTS.find((p) => p.id === line.productId)
  const variant = product?.variants.find((v) => v.id === line.variantId)
  if (!product || !variant) return null
  return { ...line, product, variant, lineTotal: variant.price * line.qty }
}

/* subtotal di sini = selepas diskaun (ambang penghantaran percuma dikira selepas diskaun) */
export function shippingFor(subtotal, stateName, forceFree = false) {
  if (!subtotal) return { fee: 0, label: '', free: false, zone: null }
  const st = STATES.find((s) => s.name === stateName)
  if (!st) return { fee: null, label: '', free: false, zone: null }
  const zone = SHIPPING.zones[st.zone]
  const free = forceFree || (SHIPPING.freeShippingThreshold > 0 && subtotal >= SHIPPING.freeShippingThreshold)
  return { fee: free ? 0 : zone.fee, label: zone.label, free, zone: st.zone }
}

/* ---------- Pengesahan borang ---------- */

/* Julat poskod Malaysia mengikut negeri (untuk amaran jika poskod tidak sepadan) */
const POSTCODE_RANGES = {
  'Perlis': [[1, 2]],
  'Kedah': [[5, 9]],
  'Pulau Pinang': [[10, 14]],
  'Kelantan': [[15, 18]],
  'Terengganu': [[20, 24]],
  'Pahang': [[25, 28], [39, 39], [49, 49], [69, 69]],
  'Perak': [[30, 36]],
  'Selangor': [[40, 48], [63, 68]],
  'W.P. Kuala Lumpur': [[50, 60]],
  'W.P. Putrajaya': [[62, 62]],
  'Negeri Sembilan': [[70, 73]],
  'Melaka': [[75, 78]],
  'Johor': [[79, 86]],
  'W.P. Labuan': [[87, 87]],
  'Sabah': [[88, 91]],
  'Sarawak': [[93, 98]],
}

export function stateForPostcode(pc) {
  if (!/^\d{5}$/.test(pc)) return null
  const n = parseInt(pc.slice(0, 2), 10)
  return Object.keys(POSTCODE_RANGES).find((s) => POSTCODE_RANGES[s].some(([a, b]) => n >= a && n <= b)) || null
}

export const normPhone = (v) => v.replace(/[\s-]/g, '')

/* Pulangkan { errors, warnings } — errors menghalang penghantaran, warnings hanya amaran. */
export function validate(f) {
  const errors = {}
  const warnings = {}

  const name = f.name.trim()
  if (!name) errors.name = 'Nama belum diisi.'
  else if (name.length < 3 || !/[A-Za-z]{3}/.test(name)) errors.name = 'Nama tidak lengkap. Sila masukkan nama penuh penerima.'
  else if (/\d/.test(name)) errors.name = 'Nama tidak boleh mengandungi nombor.'

  const phone = normPhone(f.phone)
  if (!phone) errors.phone = 'No. telefon belum diisi.'
  else if (!/^(\+?60|0)1\d{8,9}$/.test(phone)) errors.phone = 'No. telefon tidak betul. Contoh: 012-345 6789 atau 011-2310 3231.'

  const addr = f.address.trim()
  if (!addr) errors.address = 'Alamat belum diisi.'
  else if (addr.length < 12 || addr.split(/\s+/).length < 3) errors.address = 'Alamat tidak lengkap. Sila isi no. rumah, jalan, taman dan bandar.'

  const pc = f.postcode.trim()
  if (!pc) errors.postcode = 'Poskod belum diisi.'
  else if (!/^\d{5}$/.test(pc)) errors.postcode = 'Poskod mesti 5 digit nombor sahaja.'
  else if (!stateForPostcode(pc)) errors.postcode = 'Poskod ini tidak dikenali. Sila semak semula.'

  const em = (f.email || '').trim()
  if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) errors.email = 'Emel tidak betul. Contoh: nama@emel.com. Atau kosongkan.'

  if (!f.state) errors.state = 'Sila pilih negeri.'

  if (!errors.postcode && !errors.state && pc && f.state) {
    const guess = stateForPostcode(pc)
    if (guess && guess !== f.state) warnings.state = `Poskod ${pc} biasanya di ${guess}, tetapi anda pilih ${f.state}. Sila semak supaya barang tidak tersilap hantar.`
  }
  if (f.notes.length > 300) errors.notes = 'Catatan terlalu panjang (maksimum 300 aksara).'
  return { errors, warnings }
}

/* Penerangan kosong/tidak lengkap untuk kotak ringkasan */
export const FIELD_LABELS = { name: 'Nama', phone: 'No. telefon', email: 'Emel', address: 'Alamat', postcode: 'Poskod', state: 'Negeri', notes: 'Catatan' }

export function orderRef() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `QV${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

/* Mesej pesanan WhatsApp yang diformatkan */
export function buildWhatsAppMessage({ lines, subtotal, discount = 0, promo = null, freeShipPromo = false, shipping, total, form, ref }) {
  const items = lines
    .map(
      (l, i) =>
        `${i + 1}. ${l.product.name} (${l.variant.label})\n    ${l.qty} x ${formatRM(l.variant.price)} = ${formatRM(l.lineTotal)}`,
    )
    .join('\n')
  const shipLine = shipping.free
    ? `Penghantaran (${shipping.label}): PERCUMA`
    : `Penghantaran (${shipping.label}): ${formatRM(shipping.fee)}`
  return [
    `*PESANAN BARU — ${STORE.brand}*`,
    `No. Rujukan: ${ref}`,
    '',
    '*ITEM PESANAN*',
    items,
    '',
    `Jumlah Kecil: ${formatRM(subtotal)}`,
    promo && (discount > 0 || freeShipPromo) ? `Kod Diskaun: ${fmtKod(promo.kod)} (${promoLabel(promo)})` : null,
    promo && discount > 0 ? `Diskaun: -${formatRM(discount)}` : null,
    shipLine,
    `*JUMLAH BAYARAN: ${formatRM(total)}*`,
    '',
    '*MAKLUMAT PENGHANTARAN*',
    `Nama: ${form.name.trim().toUpperCase()}`,
    `No. Telefon: ${form.phone.trim()}`,
    form.email && form.email.trim() ? `Emel: ${form.email.trim().toLowerCase()}` : null,
    `Alamat: ${form.address.trim().toUpperCase()}`,
    `Poskod: ${form.postcode.trim()}`,
    `Negeri: ${form.state}`,
    form.notes.trim() ? `Catatan: ${form.notes.trim().toUpperCase()}` : null,
    'Pilihan Bayaran: SUDAH BAYAR (pindahan bank / DuitNow). Resit dilampirkan di bawah.',
    '',
    'Terima kasih. Saya dah bayar, mohon semak resit dan sahkan pesanan. 🙏',
  ]
    .filter((x) => x !== null)
    .join('\n')
}

/* Mesej ulasan pelanggan */
export function buildReviewMessage(r) {
  return [
    `*ULASAN PELANGGAN — ${STORE.brand}*`,
    '',
    `Nama: ${r.name.trim()}`,
    r.location.trim() ? `Lokasi: ${r.location.trim()}` : null,
    `Penilaian: ${r.rating}/5`,
    r.orderRef.trim() ? `No. Pesanan: ${r.orderRef.trim().toUpperCase()}` : null,
    'Ulasan:',
    r.text.trim(),
    '',
    'Kebenaran paparan: YA, saya benarkan ulasan ini dipaparkan di laman QAVE.',
  ]
    .filter((x) => x !== null)
    .join('\n')
}

/* Pautan mailto ke emel syarikat dengan senarai pesanan (tanpa penanda tebal WhatsApp) */
export const mailtoOrder = (msg, ref) =>
  `mailto:${STORE.email}?subject=${encodeURIComponent(`Pesanan ${STORE.brand} ${ref}`)}&body=${encodeURIComponent(String(msg).replace(/\*/g, '') + '\n\n(Sila lampirkan gambar resit pembayaran.)')}`

export const whatsappLink = (text = '') =>
  `https://wa.me/${STORE.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`
