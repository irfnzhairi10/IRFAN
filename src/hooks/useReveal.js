import { useEffect } from 'react'

/* Animasi muncul perlahan apabila elemen .reveal masuk ke skrin.
   Ada dua lapis supaya kandungan TIDAK PERNAH kekal tersembunyi:
   1) IntersectionObserver, 2) pemeriksaan sandaran (tatal, lompatan pautan, selang masa)
   kerana sesetengah pelayar dalam-aplikasi tidak menghantar acara selepas lompatan. */
export default function useReveal() {
  useEffect(() => {
    const pending = () => Array.from(document.querySelectorAll('.reveal:not(.in)'))
    const show = (el) => el.classList.add('in')

    let io = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => entries.forEach((en) => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target) } }),
        { threshold: 0.05, rootMargin: '0px 0px -4% 0px' },
      )
      pending().forEach((e) => io.observe(e))
    }

    const sweep = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight
      const left = pending()
      left.forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom > -40 && r.top < vh * 1.02) { show(el); io && io.unobserve(el) }
      })
      return left.length
    }

    let raf = 0
    const onMove = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sweep) }
    window.addEventListener('scroll', onMove, { passive: true })
    window.addEventListener('hashchange', onMove)
    window.addEventListener('resize', onMove)
    document.addEventListener('click', () => { setTimeout(sweep, 120); setTimeout(sweep, 700); setTimeout(sweep, 1500) })
    const timer = setInterval(() => { if (!sweep()) clearInterval(timer) }, 500)
    sweep()

    return () => {
      io && io.disconnect(); clearInterval(timer); cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onMove); window.removeEventListener('hashchange', onMove); window.removeEventListener('resize', onMove)
    }
  }, [])
}
