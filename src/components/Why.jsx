import pile from '../assets/saffron-pile.webp'

const ITEMS = [
  ['01', 'Helaian Saffron Yang Menarik', 'Helaian panjang dan teratur, mudah dilihat dan dinikmati sejak pertama kali balang dibuka.', 3],
  ['02', 'Warna Merah Yang Menawan', 'Merah pekat yang cantik, memberikan warna keemasan yang indah apabila direndam.', 8],
  ['03', 'Aroma Saffron Yang Tersendiri', 'Aroma yang lembut dan khas, menjadikan setiap hidangan dan minuman lebih istimewa.', 12],
  ['04', 'Pengalaman Saffron Premium', 'Dikemas elegan dalam balang kaca, sesuai untuk kegunaan harian, jamuan atau hadiah.', 17],
]

export default function Why() {
  return (
    <section className="sec why" id="kenapa">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Kenapa Super Negin?</p>
          <h2 className="h2 reveal">Kualiti Yang Dapat <em>Dilihat &amp; Dirasai.</em></h2>
        </div>
        <div className="why__grid">
          {ITEMS.map(([n, t, d, seed], i) => (
            <article className="why__item reveal" key={n} style={{ transitionDelay: `${i * 90}ms` }}>
              <div className={`why__art why__art--${i}`} aria-hidden="true"><img src={pile} alt="" loading="lazy" decoding="async" /></div>
              <span className="why__n">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <p className="fine reveal">QAVE tidak membuat sebarang dakwaan perubatan atau kesihatan. Saffron dinikmati sebagai bahan makanan dan minuman.</p>
      </div>
    </section>
  )
}
