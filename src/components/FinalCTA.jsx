import { IMAGES } from '../config/store'
import crocusDark from '../assets/crocus-dark.webp'
import { Threads, Visual } from './Art'

export default function FinalCTA() {
  return (
    <section className="final">
      <div className="final__bg" aria-hidden="true"><img src={crocusDark} alt="" loading="lazy" decoding="async" /></div>
      <div className="final__threads" aria-hidden="true"><Threads count={30} seed={52} w={600} h={300} spread={1.2} /></div>
      <div className="wrap final__in">
        <img className="final__emblem reveal" src={IMAGES.logo} alt="Logo QAVE Official" width="96" height="96" loading="lazy" />
        <p className="eyebrow eyebrow--light reveal">QAVE Official</p>
        <h2 className="h2 h2--light reveal">Rasai Keistimewaan <em>Saffron Bersama QAVE.</em></h2>
        <a href="#produk" className="btn btn--gold reveal">ORDER SEKARANG</a>
      </div>
    </section>
  )
}
