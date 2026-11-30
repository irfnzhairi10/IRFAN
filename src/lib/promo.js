/* Kod diskaun: kod sebenar tidak disimpan dalam halaman, hanya cap jari PBKDF2. */
import { PROMOS } from '../config/store'

const SALT = 'qave-official-v1'
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // tiada I, L, O, 0, 1

export const normKod = (x) => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
export const fmtKod = (n) => (n.length === 8 ? `${n.slice(0, 4)}-${n.slice(4)}` : n)
export const promoLabel = (p) => (p.t === 'pct' ? `${p.v}%` : `RM ${p.v}`)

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

/* Pulangkan { kod, t, v } jika sah, 'expired' jika tamat tempoh, atau null */
export async function checkKod(raw) {
  const n = normKod(raw)
  if (n.length !== 8) return null
  const e = PROMOS[await hashKod(n)]
  if (!e) return null
  if (e.exp && new Date(e.exp + 'T23:59:59') < new Date()) return 'expired'
  return { kod: n, t: e.t, v: e.v }
}

export const discountFor = (sub, p) =>
  Math.round((p.t === 'pct' ? (sub * p.v) / 100 : Math.min(p.v, sub)) * 100) / 100
