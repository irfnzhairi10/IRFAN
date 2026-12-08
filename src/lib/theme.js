/* Mod cerah / gelap: pilihan pelanggan disimpan; kali pertama ikut tetapan peranti. Halaman admin, resit dan #live sentiasa cerah. */
import { useEffect, useState } from 'react'

const KEY = 'qave-theme-v1'
const COLORS = { light: '#F7F3EB', dark: '#15110E' }

export function savedTheme() {
  try { const v = localStorage.getItem(KEY); if (v === 'light' || v === 'dark') return v } catch { /* abaikan */ }
  try { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light' } catch { return 'light' }
}

export function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t)
  const m = document.querySelector('meta[name="theme-color"]')
  if (m) m.setAttribute('content', COLORS[t])
  window.dispatchEvent(new CustomEvent('qave:theme', { detail: t }))
}

export function setTheme(t) {
  try { localStorage.setItem(KEY, t) } catch { /* abaikan */ }
  applyTheme(t)
}

export function useTheme() {
  const [t, setT] = useState(() => document.documentElement.getAttribute('data-theme') || 'light')
  useEffect(() => {
    const on = (e) => setT(e.detail)
    window.addEventListener('qave:theme', on)
    return () => window.removeEventListener('qave:theme', on)
  }, [])
  return t
}

/* halaman yang tidak menyokong mod gelap */
export const lightOnly = (hash) => hash === '#admin' || hash === '#live' || hash.startsWith('#resit')
