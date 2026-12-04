import { useState, useEffect, useRef } from 'react'
import info1 from '../assets/info-1.webp'
import info2 from '../assets/info-2.webp'
import info3 from '../assets/info-3.webp'
import info4 from '../assets/info-4.webp'

const SLIDES = [
  { src: info1, alt: 'Rajah bahagian pokok saffron: bunga, kelopak, stigma, tangkai putik, benang sari, daun, umbi dan akar' },
  { src: info2, alt: 'Bunga saffron (Crocus sativus): rempah daripada stigma merah bunga saffron' },
  { src: info3, alt: 'Struktur sebenar stigma saffron: stigma merah, bahagian pangkal dan tangkai putik' },
  { src: info4, alt: 'Proses penghasilan saffron dalam enam langkah, daripada memetik bunga hingga pembungkusan' },
]
export const CATALOG_URL = 'katalog-qave-2026.pdf'

export default function Info() {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  const track = useRef(null)
  const go = (n) => {
    const k = (n + SLIDES.length) % SLIDES.length
    setI(k)
    const t = track.current
    if (t) t.scrollTo({ left: k * t.clientWidth, behavior: 'smooth' })
  }
  const onScroll = () => {
    const t = track.current
    if (t) setI(Math.round(t.scrollLeft / t.clientWidth))
  }
  useEffect(() => {
    document.body.classList.toggle('lock', zoom)
    if (!zoom) return
    const k = (e) => { if (e.key === 'Escape') setZoom(false) }
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('lock') }
  }, [zoom])

  return (
    <section className="sec info" id="kenali" aria-labelledby="info-h">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Info Saffron</p>
          <h2 className="h2 reveal" id="info-h">Kenali <em>Saffron</em></h2>
        </div>
        <div className="info__box reveal">
          <div className="info__track" ref={track} onScroll={onScroll}>
            {SLIDES.map((s, k) => (
              <button key={k} type="button" className="info__slide" onClick={() => setZoom(true)} aria-label={`Besarkan gambar ${k + 1}`}>
                <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
          <button type="button" className="info__nav info__nav--l" onClick={() => go(i - 1)} aria-label="Gambar sebelumnya"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button type="button" className="info__nav info__nav--r" onClick={() => go(i + 1)} aria-label="Gambar seterusnya"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
        <div className="info__dots" role="tablist" aria-label="Info saffron">
          {SLIDES.map((_, k) => (
            <button key={k} type="button" role="tab" aria-selected={i === k} aria-label={`Gambar ${k + 1}`} className={i === k ? 'on' : ''} onClick={() => go(k)} />
          ))}
        </div>

        <div className="catbar reveal">
          <div>
            <p className="eyebrow">Katalog</p>
            <h3 className="catbar__h">Katalog QAVE 2026</h3>
            <p className="catbar__p">Semua pakej, kandungan dan harga dalam satu fail PDF.</p>
          </div>
          <a className="btn btn--burgundy" href={CATALOG_URL} download="KATALOG QAVE 2026.pdf" target="_blank" rel="noopener">MUAT TURUN KATALOG (PDF)</a>
        </div>
      </div>
      {zoom && (
        <div className="info__zoom" role="dialog" aria-modal="true" aria-label="Gambar dibesarkan" onClick={() => setZoom(false)}>
          <button type="button" className="info__x" aria-label="Tutup" onClick={() => setZoom(false)}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <img src={SLIDES[i].src} alt={SLIDES[i].alt} />
        </div>
      )}
    </section>
  )
}
