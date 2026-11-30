import { TESTIMONIALS, TESTIMONIAL_NOTE } from '../config/store'

export default function Testimonials() {
  const real = TESTIMONIALS.length > 0
  const list = real ? TESTIMONIALS : [0, 1, 2]
  const grid = real ? (list.length === 1 ? 'testi__grid--one' : 'testi__grid--two') : ''
  return (
    <section className="sec testi" id="ulasan">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Suara Pelanggan</p>
          <h2 className="h2 reveal">Apa Kata <em>Pelanggan Kami.</em></h2>
        </div>
        <div className={`testi__grid ${grid}`}>
          {list.map((t, i) => {
            const paras = real ? (Array.isArray(t.text) ? t.text : [t.text]) : []
            return (
              <figure className={`testi__card reveal ${real ? '' : 'is-ph'} ${real ? 'testi__card--long' : ''}`} key={i} style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="testi__q" aria-hidden="true">“</span>
                {real ? (
                  <>
                    <blockquote>{paras.map((p, j) => <p key={j}>{p}</p>)}</blockquote>
                    <figcaption><b>{t.name}</b>{(t.label || t.location) && <span>{t.label || t.location}</span>}</figcaption>
                  </>
                ) : (
                  <>
                    <blockquote>Ruang untuk ulasan sebenar pelanggan anda. Edit di <code>src/config/store.js</code>.</blockquote>
                    <figcaption><b>Nama Pelanggan</b><span> · Bandar</span></figcaption>
                  </>
                )}
              </figure>
            )
          })}
        </div>
        {real && TESTIMONIAL_NOTE && <p className="testi__note reveal">{TESTIMONIAL_NOTE}</p>}
      </div>
    </section>
  )
}
