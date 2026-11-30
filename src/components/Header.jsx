import { useEffect, useState } from 'react'
import { useCart } from '../state/CartContext'

const LINKS = [
  ['#kisah', 'Kisah Kami'],
  ['#produk', 'Produk'],
  ['#kenapa', 'Super Negin'],
  ['#nikmati', 'Cara Nikmati'],
  ['#faq', 'Soalan Lazim'],
]

export default function Header() {
  const { count, openCart } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('lock', menu)
    return () => document.body.classList.remove('lock')
  }, [menu])

  return (
    <>
      <header className={`header ${scrolled ? 'is-scrolled' : ''} ${menu ? 'menu-open' : ''}`}>
        <div className="header__in">
          <button className="burger" aria-label={menu ? 'Tutup menu' : 'Buka menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <span /><span />
          </button>
          <nav className="nav nav--l" aria-label="Navigasi utama">
            {LINKS.slice(0, 2).map(([h, t]) => <a key={h} href={h}>{t}</a>)}
          </nav>
          <a href="#atas" className="logo" aria-label="QAVE Official — ke atas">QAVE</a>
          <nav className="nav nav--r" aria-label="Navigasi sekunder">
            {LINKS.slice(2, 4).map(([h, t]) => <a key={h} href={h}>{t}</a>)}
            <a href="#faq">FAQ</a>
          </nav>
          <button className="cartbtn" onClick={() => openCart('cart')} aria-label={`Troli, ${count} item`}>
            <span>Troli</span>
            <b className={count ? 'has' : ''}>{count}</b>
          </button>
        </div>
      </header>
      <div className={`mnav ${menu ? 'open' : ''}`} aria-hidden={!menu}>
        <nav aria-label="Menu mudah alih">
          {LINKS.map(([h, t], i) => (
            <a key={h} href={h} onClick={() => setMenu(false)} style={{ transitionDelay: `${i * 60}ms` }}>{t}</a>
          ))}
          <a href="#produk" className="btn btn--burgundy" onClick={() => setMenu(false)}>BELI SEKARANG</a>
        </nav>
        <p className="mnav__foot">Premium Iranian Super Negin Saffron</p>
      </div>
    </>
  )
}
