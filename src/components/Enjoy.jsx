import { Dish, Visual } from './Art'

const ITEMS = [
  ['waterGlass', 'water', 'Air Saffron', 'Rendam beberapa helaian dalam air suam dan nikmati warna keemasan yang tenang.'],
  ['tea', 'tea', 'Teh Saffron', 'Tambah ke dalam teh kegemaran anda untuk aroma dan warna yang lebih istimewa.'],
]

export default function Enjoy() {
  return (
    <section className="sec enjoy" id="nikmati">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Cara Menikmati Saffron</p>
          <h2 className="h2 reveal">Dua Cara Mudah <em>Untuk Bermula.</em></h2>
        </div>
        <div className="enjoy__grid">
          {ITEMS.map(([slot, kind, t, d], i) => (
            <article className="enjoy__card reveal" key={kind} style={{ transitionDelay: `${(i % 2) * 90}ms` }}>
              <Visual slot={slot} alt={t} className="enjoy__img"><Dish kind={kind} /></Visual>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <Visual slot="enjoyBand" alt="Helaian saffron dalam mangkuk dan segelas air saffron berwarna keemasan" className="enjoy__band reveal">
          <Dish kind="water" />
        </Visual>
      </div>
    </section>
  )
}
