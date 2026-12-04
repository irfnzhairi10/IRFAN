import { useState, useEffect, useRef } from 'react'
import { IMAGES } from '../config/store'
import info1 from '../assets/info-1.webp'
import info2 from '../assets/info-2.webp'
import info3 from '../assets/info-3.webp'
import info4 from '../assets/info-4.webp'
import cat01 from '../assets/cat-01.webp'
import cat02 from '../assets/cat-02.webp'
import cat03 from '../assets/cat-03.webp'
import cat04 from '../assets/cat-04.webp'
import cat05 from '../assets/cat-05.webp'
import cat06 from '../assets/cat-06.webp'
import cat07 from '../assets/cat-07.webp'
import cat08 from '../assets/cat-08.webp'
import cat09 from '../assets/cat-09.webp'
import cat10 from '../assets/cat-10.webp'

export const CATALOG_URL = 'katalog-qave-2026.pdf'
export const openBook = () => window.dispatchEvent(new Event('qave:book'))

const PAGES = [
  { src: info1, alt: 'Rajah bahagian pokok saffron: bunga, kelopak, stigma, tangkai putik, benang sari, daun, umbi dan akar' },
  { src: info2, alt: 'Bunga saffron (Crocus sativus): rempah daripada stigma merah bunga saffron' },
  { src: info3, alt: 'Struktur sebenar stigma saffron: stigma merah, bahagian pangkal dan tangkai putik' },
  { src: info4, alt: 'Proses penghasilan saffron dalam enam langkah, daripada memetik bunga hingga pembungkusan' },
]
const CAT = [cat01, cat02, cat03, cat04, cat05, cat06, cat07, cat08, cat09, cat10].map((src, i) => ({ src, alt: `Katalog QAVE 2026, halaman ${i + 1} daripada 10` }))
/* daun: kulit, 4 halaman info, halaman katalog (daun terakhir tidak diselak) */

export default function Book() {
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState(0)      // bilangan daun yang telah diselak
  const [zoom, setZoom] = useState(false)
  const [mode, setMode] = useState('info')   // 'info' | 'cat'
  const isCat = mode === 'cat'
  const N = isCat ? CAT.length + 1 : PAGES.length + 2
  const touchX = useRef(null)

  useEffect(() => {
    const on = () => { setMode('info'); setPage(0); setZoom(false); setOpen(true) }
    window.addEventListener('qave:book', on)
    return () => window.removeEventListener('qave:book', on)
  }, [])
  const next = () => setPage((p) => Math.min(p + 1, N - 1))
  const swap = (m) => { setZoom(false); setMode(m); setPage(0) }
  const prev = () => setPage((p) => Math.max(p - 1, 0))
  useEffect(() => {
    document.body.classList.toggle('lock', open)
    if (!open) return
    const k = (e) => {
      if (e.key === 'Escape') { zoom ? setZoom(false) : setOpen(false) }
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('lock') }
  }, [open, zoom, N])
  if (!open) return null

  const SET = isCat ? CAT : PAGES
  const zIdx = isCat ? page : page - 1      // halaman bergambar yang sedang terbuka
  const onInfo = zIdx >= 0 && zIdx < SET.length
  const dl = (
    <a className="btn btn--burgundy" href={CATALOG_URL} download="KATALOG QAVE 2026.pdf" target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>MUAT TURUN KATALOG (PDF)</a>
  )
  const leaves = isCat ? [
    ...CAT.map((p, i) => <img key={i} className="leaf__img" src={p.src} alt={p.alt} decoding="async" />),
    <div className="leaf__cat" key="e">
      <img src={IMAGES.logo} alt="" width="84" height="84" />
      <p className="eyebrow">Katalog</p>
      <h3>Katalog QAVE 2026</h3>
      <p>Simpan katalog ini dan kongsi dengan keluarga atau rakan.</p>
      {dl}
      <button type="button" className="leaf__link" onClick={(e) => { e.stopPropagation(); swap('info') }}>Kembali ke Info Saffron</button>
    </div>,
  ] : [
    <div className="leaf__cover" key="c">
      <img src={IMAGES.logo} alt="" width="110" height="110" />
      <h2>Kenali <em>Saffron</em></h2>
      <p>Info &amp; Katalog QAVE</p>
      <small>Selak untuk membuka</small>
    </div>,
    ...PAGES.map((p, i) => <img key={i} className="leaf__img" src={p.src} alt={p.alt} decoding="async" />),
    <div className="leaf__cat" key="k">
      <img src={IMAGES.logo} alt="" width="84" height="84" />
      <p className="eyebrow">Katalog</p>
      <h3>Katalog QAVE 2026</h3>
      <p>Lihat dahulu semua pakej, kandungan dan harga, kemudian muat turun.</p>
      <button type="button" className="btn btn--gold leaf__view" onClick={(e) => { e.stopPropagation(); swap('cat') }}>LIHAT KATALOG</button>
      {dl}
    </div>,
  ]

  return (
    <div className="bookov" role="dialog" aria-modal="true" aria-label="Info Saffron dan Katalog QAVE">
      <button type="button" className="bookov__x" aria-label="Tutup" onClick={() => setOpen(false)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
      </button>
      <div key={mode} className={`book ${isCat ? 'book--cat' : ''} ${page === 0 ? 'is-closed' : ''}`}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { const x0 = touchX.current; touchX.current = null; if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) (dx < 0 ? next() : prev()) }}>
        <div className="book__in">
          {leaves.map((c, i) => {
            const flipped = i < page
            return (
              <div key={i} className={`leaf ${flipped ? 'flip' : ''}`} style={{ zIndex: flipped ? i : N - i, transform: `translateZ(${flipped ? i * 0.4 : (N - i) * 0.4}px) rotateY(${flipped ? -180 : 0}deg)` }}
                onClick={() => i === page && i < N - 1 && next()} aria-hidden={i !== page}>
                <div className={`leaf__f ${i === 0 && !isCat ? 'is-cover' : ''}`}>{c}</div>
                <div className="leaf__b" />
              </div>
            )
          })}
        </div>
      </div>
      <div className="bookov__bar">
        <button type="button" className="bookov__btn" onClick={prev} disabled={page === 0}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Sebelumnya</span>
        </button>
        <span className="bookov__n" aria-live="polite">{page + 1} / {N}</span>
        <button type="button" className="bookov__btn" onClick={next} disabled={page === N - 1}>
          <span>Seterusnya</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      {isCat && <a className="bookov__dl" href={CATALOG_URL} download="KATALOG QAVE 2026.pdf" target="_blank" rel="noopener">Muat turun PDF</a>}
      <button type="button" className="bookov__zoom" onClick={() => setZoom(true)} disabled={!onInfo} style={{ visibility: onInfo ? 'visible' : 'hidden' }}>Besarkan gambar</button>
      {zoom && onInfo && (
        <div className="info__zoom" role="dialog" aria-modal="true" aria-label="Gambar dibesarkan" onClick={() => setZoom(false)}>
          <button type="button" className="info__x" aria-label="Tutup" onClick={() => setZoom(false)}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </button>
          <img src={SET[zIdx].src} alt={SET[zIdx].alt} />
        </div>
      )}
    </div>
  )
}
