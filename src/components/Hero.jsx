import { useEffect, useRef } from 'react'
import { Jar, Threads, Visual } from './Art'

export default function Hero() {
  const ref = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900)
        ref.current?.style.setProperty('--py', y.toFixed(0))
      })
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section className="hero" id="atas" ref={ref}>
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__threads hero__threads--a" aria-hidden="true"><Threads count={26} seed={31} w={500} h={400} spread={1.1} /></div>
      <div className="hero__threads hero__threads--b" aria-hidden="true"><Threads count={18} seed={44} w={500} h={400} spread={1.1} /></div>

      <div className="hero__in">
        <p className="eyebrow hero__eyebrow hero__a1">Premium Iranian Super Negin Saffron</p>
        <h1 className="hero__h hero__a2">The Art<br />of Saffron.</h1>

        <div className="hero__art hero__a5">
          <Visual slot="hero" alt="Balang saffron QAVE Super Negin dengan helaian saffron merah" className="hero__visual">
            <Jar className="hero__jar" id="hero" />
          </Visual>
          <div className="hero__floor" aria-hidden="true" />
        </div>

        <p className="hero__tag hero__a3">Keindahan Saffron, Dalam Setiap Titis Keistimewaan.</p>
        <div className="hero__cta hero__a4">
          <a href="#produk" className="btn btn--burgundy">BELI SEKARANG</a>
          <a href="#kenali" onClick={(e) => { e.preventDefault(); document.getElementById('kisah')?.scrollIntoView() }} className="btn btn--ghost">KENALI QAVE</a>
        </div>
      </div>

      <a href="#kisah" className="hero__scroll" aria-label="Tatal ke bawah"><span /></a>
    </section>
  )
}
