import { SITE } from '../config/store'
import PromoLine from './PromoLine'

const ITEMS = [
  ['Rutin Harian', 'Luangkan beberapa minit setiap hari untuk menyediakan secawan air saffron hangat. Satu rutin kecil yang cantik untuk diri sendiri.'],
  ['Warna & Aroma', 'Rendam 3 hingga 5 helaian dalam air suam selama 10 hingga 15 minit, dan nikmati warna keemasan serta aroma yang tersendiri.'],
  ['Mudah Disimpan dan Mudah Dibawa', 'Balang yang kemas dan kecil, sesuai disimpan di rumah, di pejabat atau dibawa bersama ke mana sahaja.'],
  ['Hadiah Bermakna', 'Setiap pakej dilengkapi kotak dan kad ucapan. Pakej Premium dan Luxury turut ada pouch, sesuai untuk dihadiahkan.'],
]

export default function Practice() {
  return (
    <section className="sec practice" id="amalkan">
      <div className="practice__pat" aria-hidden="true" />
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Amalkan QAVE Saffron</p>
          <h2 className="h2 reveal">Satu Kebiasaan Kecil, <em>Setiap Hari.</em></h2>
          <p className="lead practice__lead reveal">Jadikan saffron sebahagian daripada rutin harian anda. Mudah disediakan, wangi dan istimewa untuk dinikmati.</p>
        </div>
        {SITE.taglines?.length > 0 && (
          <ul className="practice__tags reveal">
            {SITE.taglines.map((t) => <li key={t}>{t}</li>)}
          </ul>
        )}
        <div className="practice__grid">
          {ITEMS.map(([t, d], i) => (
            <article className="practice__item reveal" key={t} style={{ transitionDelay: `${i * 80}ms` }}>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <div className="practice__cta reveal">
          {SITE.promoLine && <PromoLine text={SITE.promoLine} tone="light" />}
          <a href="#produk" className="btn btn--burgundy">AMALKAN QAVE SAFFRON</a>
        </div>
        <p className="fine reveal">Saffron ialah bahan makanan dan setiap orang berbeza. Untuk sebarang masalah kesihatan atau emosi yang berterusan, sila berjumpa doktor atau pakar.</p>
      </div>
    </section>
  )
}
