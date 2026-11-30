import { TESTIMONIALS } from '../config/store'

export default function Testimonials() {
  const real = TESTIMONIALS.length > 0
  const list = real ? TESTIMONIALS : [0, 1, 2]
  return (
    <section className="sec testi" id="ulasan">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Suara Pelanggan</p>
          <h2 className="h2 reveal">Apa Kata <em>Pelanggan Kami.</em></h2>
        </div>
        <div className="testi__grid">
          {list.map((t, i) => (
            <figure className={`testi__card reveal ${real ? '' : 'is-ph'}`} key={i} style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="testi__q" aria-hidden="true">“</span>
              {real ? (
                <>
                  <blockquote>{t.text}</blockquote>
                  <figcaption><b>{t.name}</b>{t.location && <span> · {t.location}</span>}</figcaption>
                </>
              ) : (
                <>
                  <blockquote>Ruang untuk ulasan sebenar pelanggan anda. Edit di <code>src/config/store.js</code>.</blockquote>
                  <figcaption><b>Nama Pelanggan</b><span> · Bandar</span></figcaption>
                </>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
