import { Field, Visual } from './Art'
import sunset from '../assets/crocus-sunset.webp'
import pile from '../assets/crocus-pile.webp'
import dried from '../assets/threads-light.webp'

const STEPS = [
  ['Berbunga', 'Crocus saffron berkembang untuk tempoh yang singkat setiap tahun.', sunset, 'Bunga crocus saffron mekar ketika matahari terbenam', '50% 60%'],
  ['Dipetik', 'Bunga dipetik dengan tangan pada awal pagi, ketika masih tertutup.', pile, 'Bunga crocus saffron yang baru dipetik', '40% 60%'],
  ['Dikeringkan', 'Helaian merah diasingkan dan dikeringkan dengan teliti.', dried, 'Helaian saffron merah yang dikeringkan', '50% 50%'],
]

export default function Iran() {
  return (
    <section className="iran">
      <div className="iran__bg" aria-hidden="true">
        <Visual slot="iran" alt="Ladang bunga saffron di Iran ketika senja" className="iran__visual">
          <Field className="iran__field" />
        </Visual>
        <div className="iran__veil" />
      </div>
      <div className="wrap iran__in">
        <p className="eyebrow eyebrow--light reveal">Saffron Dari Iran</p>
        <h2 className="h2 h2--light reveal">Dari Tanah Iran, Untuk Pengalaman <em>Saffron Yang Istimewa.</em></h2>
        <div className="iran__steps">
          {STEPS.map(([t, d, img, alt, pos], i) => (
            <div className="iran__step reveal" key={t} style={{ transitionDelay: `${i * 100}ms` }}>
              <img className="iran__photo" src={img} alt={alt} loading="lazy" decoding="async" style={{ objectPosition: pos }} />
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
        <Visual slot="iranBand" alt="Petani memetik bunga saffron di ladang Iran" className="iran__band" />
      </div>
    </section>
  )
}
