import { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react'
import { findLine, shippingFor } from '../lib/utils'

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

function reducer(state, a) {
  switch (a.type) {
    case 'add': {
      const i = state.findIndex((l) => l.productId === a.productId && l.variantId === a.variantId)
      if (i >= 0) return state.map((l, j) => (j === i ? { ...l, qty: Math.min(99, l.qty + a.qty) } : l))
      return [...state, { productId: a.productId, variantId: a.variantId, qty: a.qty }]
    }
    case 'set':
      return [{ productId: a.productId, variantId: a.variantId, qty: a.qty }]
    case 'qty':
      return state
        .map((l) => (l.productId === a.productId && l.variantId === a.variantId ? { ...l, qty: Math.min(99, l.qty + a.delta) } : l))
        .filter((l) => l.qty > 0)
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

  const openCart = useCallback((v = 'cart') => { setView(v); setOpen(true) }, [])
  const closeCart = useCallback(() => setOpen(false), [])

  const value = {
    lines, count, subtotal, open, view, setView, toast,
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
    remove: (productId, variantId) => dispatch({ type: 'remove', productId, variantId }),
    clear: () => dispatch({ type: 'clear' }),
    shippingFor: (stateName) => shippingFor(subtotal, stateName),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useCart = () => useContext(Ctx)
