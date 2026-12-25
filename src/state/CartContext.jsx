import { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react'
import { findLine, shippingFor } from '../lib/utils'
import { checkKod, evalPromo } from '../lib/promo'
import { SHIPPING, PRODUCTS, maxQtyOf } from '../config/store'

const KEY = 'qave-cart-v1'
const Ctx = createContext(null)

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw.filter((l) => findLine(l)) : []
  } catch {
    return []
  }
}

const cap = (pid, vid) => maxQtyOf(PRODUCTS.find((p) => p.id === pid)?.variants.find((v) => v.id === vid))
function reducer(state, a) {
  switch (a.type) {
    case 'add': {
      const i = state.findIndex((l) => l.productId === a.productId && l.variantId === a.variantId)
      if (i >= 0) return state.map((l, j) => (j === i ? { ...l, qty: Math.min(cap(a.productId, a.variantId), l.qty + a.qty) } : l))
      if (cap(a.productId, a.variantId) < 1) return state
      return [...state, { productId: a.productId, variantId: a.variantId, qty: Math.min(cap(a.productId, a.variantId), a.qty) }]
    }
    case 'set':
      if (cap(a.productId, a.variantId) < 1) return state
      return [{ productId: a.productId, variantId: a.variantId, qty: Math.min(cap(a.productId, a.variantId), a.qty) }]
    case 'qty':
      return state
        .map((l) => (l.productId === a.productId && l.variantId === a.variantId ? { ...l, qty: Math.min(cap(a.productId, a.variantId), l.qty + a.delta) } : l))
        .filter((l) => l.qty > 0)
    case 'setqty':
      return state.map((l) => (l.productId === a.productId && l.variantId === a.variantId ? { ...l, qty: Math.max(1, Math.min(cap(a.productId, a.variantId), a.qty)) } : l))
    case 'remove':
      return state.filter((l) => !(l.productId === a.productId && l.variantId === a.variantId))
    case 'clear':
      return []
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, [], load)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState('cart') // 'cart' | 'checkout' | 'done'
  const [toast, setToast] = useState(null)
  const [promo, setPromo] = useState(null)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* abaikan */ }
  }, [items])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const lines = useMemo(() => items.map(findLine).filter(Boolean), [items])
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0)
  /* kod diskaun: nilai semula setiap kali jumlah/tarikh berubah */
  const baseFree = SHIPPING.freeShippingThreshold > 0 && subtotal >= SHIPPING.freeShippingThreshold
  const pr = promo && subtotal ? evalPromo(promo, subtotal, baseFree, lines) : null
  const discount = pr?.ok ? pr.discount : 0
  const freeShipPromo = !!pr?.ok && pr.freeShip
  const promoWarn = promo && subtotal && pr && !pr.ok ? pr.msg : ''

  const openCart = useCallback((v = 'cart') => { setView(v); setOpen(true) }, [])
  const closeCart = useCallback(() => setOpen(false), [])

  const value = {
    lines, count, subtotal, discount, promo, freeShipPromo, promoWarn, open, notify: (m) => setToast(m), view, setView, toast,
    openCart, closeCart,
    add: (productId, variantId, qty = 1, { silent } = {}) => {
      dispatch({ type: 'add', productId, variantId, qty })
      if (!silent) setToast('Ditambah ke troli')
    },
    buyNow: (productId, variantId, qty = 1) => {
      dispatch({ type: 'set', productId, variantId, qty })
      openCart('checkout')
    },
    changeQty: (productId, variantId, delta) => dispatch({ type: 'qty', productId, variantId, delta }),
    setQty: (productId, variantId, qty) => dispatch({ type: 'setqty', productId, variantId, qty }),
    remove: (productId, variantId) => dispatch({ type: 'remove', productId, variantId }),
    clear: () => dispatch({ type: 'clear' }),
    shippingFor: (stateName) => shippingFor(subtotal, stateName, freeShipPromo),
    /* pulangkan { ok, msg } */
    applyPromo: async (raw) => {
      if (!String(raw || '').trim()) return { ok: false, msg: 'Sila masukkan kod diskaun.' }
      try {
        const r = await checkKod(raw)
        if (!r) return { ok: false, msg: 'Kod tidak sah. Sila semak ejaan dan cuba lagi.' }
        const chk = evalPromo(r, subtotal, baseFree, lines)
        if (!chk.ok) return { ok: false, msg: chk.msg }
        setPromo(r)
        return { ok: true, promo: r }
      } catch {
        return { ok: false, msg: 'Kod diskaun tidak dapat disemak pada pelayar ini.' }
      }
    },
    clearPromo: () => setPromo(null),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useCart = () => useContext(Ctx)
