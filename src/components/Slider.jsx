import { useRef, useState } from 'react'

/* Slaid gambar: leret pada telefon (scroll-snap), anak panah di desktop, titik penunjuk */
export default function Slider({ images, alt }) {
  const ref = useRef(null)
  const [i, setI] = useState(0)
  const n = images.length
  const onScroll = () => {
    const el = ref.current
    if (el) setI(Math.max(0, Math.min(n - 1, Math.round(el.scrollLeft / el.clientWidth))))
  }
  const go = (k) => {
    const el = ref.current
    if (!el) return
    const t = (k + n) % n
    el.scrollTo({ left: t * el.clientWidth, behavior: 'smooth' })
  }
  return (
    <div className="slider" role="group" aria-roledescription="slaid" aria-label={alt}>
      <div className="slider__track" ref={ref} onScroll={onScroll} tabIndex={n > 1 ? 0 : -1}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }}>
        {images.map((im, k) => {
          const o = typeof im === 'string' ? { src: im } : im
          return <img key={o.src} src={o.src} alt={k === 0 ? alt : `${alt} (gambar ${k + 1})`} loading="lazy" decoding="async" draggable="false" style={o.fit ? { objectFit: o.fit, background: o.bg } : undefined} />
        })}
      </div>
      {n > 1 && (
        <>
          <button type="button" className="slider__nav slider__nav--p" aria-label="Gambar sebelum" onClick={() => go(i - 1)}>‹</button>
          <button type="button" className="slider__nav slider__nav--n" aria-label="Gambar seterusnya" onClick={() => go(i + 1)}>›</button>
          <div className="slider__dots" aria-hidden="true">
            {images.map((_, k) => <i key={k} className={k === i ? 'on' : ''} onClick={() => go(k)} />)}
          </div>
        </>
      )}
    </div>
  )
}
