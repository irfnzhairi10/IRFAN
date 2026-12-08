import { useEffect, useState } from 'react'
import { useCart } from '../state/CartContext'
import { STORE, IMAGES } from '../config/store'
import { LangSwitch } from '../i18n'
import { openBook } from './Book'
import ThemeToggle from './ThemeToggle'

const LINKS = [
  ['#kisah', 'Kisah Kami'],
  ['#produk', 'Produk'],
  ['#kenapa', 'Super Negin'],
  ['#nikmati', 'Cara Nikmati'],
  ['#wholesale', 'Wholesale'],
  ['#faq', 'Soalan Lazim'],
]

export default function Header({ isAdmin }) {
  const { count, openCart, notify } = useCart()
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

  const share = async () => {
    const url = STORE.shareUrl || location.href.split('#')[0]
    const data = { title: 'QAVE Official', text: 'Premium Iranian Super Negin Saffron', url }
    try {
      if (navigator.share) { await navigator.share(data); return }
    } catch (e) { if (e && e.name === 'AbortError') return }
    try { await navigator.clipboard.writeText(url); notify('Pautan disalin. Tampal untuk kongsi') } catch {
      window.prompt?.('Salin pautan ini:', url); notify(url)
    }
  }
  const videos = STORE.tiktokVideos || []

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
          <a href="#atas" className="logo logo--mark" aria-label="QAVE Official — ke atas"><img src={IMAGES.logo} alt="" width="40" height="40" /><span>QAVE</span></a>
          <nav className="nav nav--r" aria-label="Navigasi sekunder">
            {LINKS.slice(2, 4).map(([h, t]) => <a key={h} href={h}>{t}</a>)}
            <a href="#wholesale">Wholesale</a>
            <a href="#faq">FAQ</a>
          </nav>
          <ThemeToggle />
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
          <a href="#info" onClick={(e) => { e.preventDefault(); setMenu(false); setTimeout(openBook, 250) }} style={{ transitionDelay: `${LINKS.length * 60}ms` }}>Info Saffron &amp; Katalog</a>
          <a href="#produk" className="btn btn--burgundy" onClick={() => setMenu(false)}>BELI SEKARANG</a>
          {isAdmin && <a href="#admin" className="mnav__admin" onClick={() => setMenu(false)}>Buka halaman Admin →</a>}
        </nav>
        <div className="mnav__social">
          <p className="mnav__h">Ikuti &amp; kongsi</p>
          <div className="mnav__row">
            <a className="mnav__pill" href={STORE.social.tiktok} target="_blank" rel="noopener noreferrer"><span>TikTok</span><small>Follow &amp; like</small></a>
            <a className="mnav__pill" href={STORE.social.instagram} target="_blank" rel="noopener noreferrer"><span>Instagram</span><small>Follow</small></a>
          </div>
          <button className="mnav__pill mnav__share" type="button" onClick={share}><span>Kongsi laman ini</span><small>Kepada rakan &amp; keluarga</small></button>
          <p className="mnav__h">Video TikTok</p>
          <ul className="mnav__vids">
            {videos.map((v, i) => (
              <li key={v.url}><a href={v.url} target="_blank" rel="noopener noreferrer">{v.title || `Video ${i + 1}`}</a></li>
            ))}
            <li><a href={STORE.social.tiktok} target="_blank" rel="noopener noreferrer">Lihat semua video di TikTok →</a></li>
          </ul>
        </div>
        <div className="mnav__lang"><p className="mnav__h">Bahasa / Language</p><LangSwitch /></div>
        <p className="mnav__foot">Premium Iranian Super Negin Saffron</p>
      </div>
    </>
  )
}
