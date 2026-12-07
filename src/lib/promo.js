/* Kod diskaun: kod sebenar tidak disimpan dalam halaman, hanya cap jari PBKDF2.
   Jenis: 'pct' (peratus), 'rm' (ringgit), 'ship' (penghantaran percuma).
   Syarat pilihan: min (pembelian minimum RM), on (senarai tarikh YYYY-MM-DD yang sah), exp (tarikh tamat). */
import { PROMOS, affActive } from '../config/store'

const SALT = 'qave-official-v1'
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // tiada I, L, O, 0, 1

export const normKod = (x) => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
export const fmtKod = (n) => (/^QVS/.test(n) ? `QVS-${n.slice(3)}` : n.length === 8 ? `${n.slice(0, 4)}-${n.slice(4)}` : n)
export const promoLabel = (p) => (p.t === 'aff' ? 'Harga affiliate' : p.t === 'ship' ? 'Penghantaran percuma' : p.t === 'pct' ? `${p.v}%` : `RM ${p.v}`)

export function genKod() {
  const a = new Uint32Array(8)
  crypto.getRandomValues(a)
  return Array.from(a, (n) => ALPHABET[n % ALPHABET.length]).join('')
}

export async function hashKod(norm) {
  if (!(window.crypto && crypto.subtle && window.TextEncoder)) throw new Error('nocrypto')
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(norm), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: 100000, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('')
}

/* Tarikh hari ini mengikut waktu Malaysia (UTC+8) */
export const myToday = () => new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10)
const dm = (iso) => `${parseInt(iso.slice(8), 10)}.${parseInt(iso.slice(5, 7), 10)}`
export const fmtDates = (on) => { const d = (on || []).map(dm); return d.length > 1 ? `${d.slice(0, -1).join(', ')} dan ${d[d.length - 1]}` : d[0] || '' }

/* Pulangkan { kod, t, v, min, on, exp } jika kod wujud, atau null */
export async function checkKod(raw) {
  const n = normKod(raw)
  if (n.length < 4 || n.length > 12) return null
  const e = PROMOS[await hashKod(n)]
  return e ? { kod: n, t: e.t, v: e.v || 0, min: e.min || 0, on: e.on || null, exp: e.exp || '' } : null
}

/* Nilai kod pada jumlah kecil semasa. Pulangkan { ok, discount, freeShip, msg } */
export function evalPromo(p, subtotal, shippingAlreadyFree = false, lines = []) {
  const today = myToday()
  if (p.exp && today > p.exp) return { ok: false, discount: 0, freeShip: false, msg: 'Kod ini telah tamat tempoh.' }
  if (p.on && p.on.length && !p.on.includes(today)) return { ok: false, discount: 0, freeShip: false, msg: `Kod ini hanya sah pada ${fmtDates(p.on)}.` }
  if (p.min && subtotal < p.min) return { ok: false, discount: 0, freeShip: false, msg: `Kod ini untuk pembelian RM ${p.min} ke atas. Tambah RM ${(p.min - subtotal).toFixed(2)} lagi.` }
  if (p.t === 'aff') {
    const d = Math.round(lines.reduce((n, l) => n + (affActive(l.variant) ? (l.variant.regular - l.variant.promo) * l.qty : 0), 0) * 100) / 100
    if (d <= 0) return { ok: false, discount: 0, freeShip: false, msg: 'Harga affiliate tidak tersedia untuk item dalam troli, atau tempoh telah tamat.' }
    return { ok: true, discount: d, freeShip: false, msg: '' }
  }
  if (p.t === 'ship') {
    if (shippingAlreadyFree) return { ok: false, discount: 0, freeShip: false, msg: 'Penghantaran anda sudah percuma. Kod ini tidak diperlukan.' }
    return { ok: true, discount: 0, freeShip: true, msg: '' }
  }
  const d = Math.round((p.t === 'pct' ? (subtotal * p.v) / 100 : Math.min(p.v, subtotal)) * 100) / 100
  return { ok: true, discount: d, freeShip: false, msg: '' }
}

export const discountFor = (sub, p) => evalPromo(p, sub).discount
