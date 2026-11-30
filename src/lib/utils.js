import { STORE, PRODUCTS, SHIPPING, STATES } from '../config/store'

export const formatRM = (n) =>
  `${STORE.currency} ${Number(n).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function findLine(line) {
  const product = PRODUCTS.find((p) => p.id === line.productId)
  const variant = product?.variants.find((v) => v.id === line.variantId)
  if (!product || !variant) return null
  return { ...line, product, variant, lineTotal: variant.price * line.qty }
}

export function shippingFor(subtotal, stateName) {
  if (!subtotal) return { fee: 0, label: '', free: false, zone: null }
  const st = STATES.find((s) => s.name === stateName)
  if (!st) return { fee: null, label: '', free: false, zone: null }
  const zone = SHIPPING.zones[st.zone]
  const free = SHIPPING.freeShippingThreshold > 0 && subtotal >= SHIPPING.freeShippingThreshold
  return { fee: free ? 0 : zone.fee, label: zone.label, free, zone: st.zone }
}

export function validate(f) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Sila masukkan nama penuh.'
  const phone = f.phone.replace(/[\s-]/g, '')
  if (!/^(\+?60|0)1\d{8,9}$/.test(phone)) e.phone = 'Masukkan nombor telefon Malaysia yang sah, cth: 012-345 6789.'
  if (f.address.trim().length < 8) e.address = 'Sila masukkan alamat penuh.'
  if (!/^\d{5}$/.test(f.postcode.trim())) e.postcode = 'Poskod mesti 5 digit.'
  if (!f.state) e.state = 'Sila pilih negeri.'
  return e
}

export function orderRef() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `QV${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

/* Mesej pesanan WhatsApp yang diformatkan */
export function buildWhatsAppMessage({ lines, subtotal, shipping, total, form, ref }) {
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
    shipLine,
    `*JUMLAH BAYARAN: ${formatRM(total)}*`,
    '',
    '*MAKLUMAT PENGHANTARAN*',
    `Nama: ${form.name.trim().toUpperCase()}`,
    `No. Telefon: ${form.phone.trim()}`,
    `Alamat: ${form.address.trim().toUpperCase()}`,
    `Poskod: ${form.postcode.trim()}`,
    `Negeri: ${form.state}`,
    form.notes.trim() ? `Catatan: ${form.notes.trim().toUpperCase()}` : null,
    '',
    'Terima kasih. Mohon sahkan pesanan dan cara pembayaran. 🙏',
  ]
    .filter((x) => x !== null)
    .join('\n')
}

export const whatsappLink = (text = '') =>
  `https://wa.me/${STORE.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`
