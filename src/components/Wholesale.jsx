import { STORE } from '../config/store'

export default function Wholesale() {
  const msg = encodeURIComponent('Salam QAVE, saya berminat untuk pembelian borong (wholesale). Boleh beritahu butiran apabila sedia?')
  return (
    <section className="sec wholesale" id="wholesale" aria-labelledby="wholesale-h">
      <div className="wrap">
        <div className="wholesale__bar reveal">
          <div className="wholesale__txt">
            <p className="eyebrow">WHOLESALE <span className="wholesale__soon">Akan datang</span></p>
            <h2 className="wholesale__h" id="wholesale-h">Pembelian <em>Borong</em></h2>
            <p className="wholesale__p">Kami akan menawarkan pembelian secara borong. Butiran harga dan syarat akan diumumkan tidak lama lagi.</p>
          </div>
          <a className="btn btn--burgundy wholesale__btn" href={`https://wa.me/${STORE.whatsappNumber}?text=${msg}`} target="_blank" rel="noopener noreferrer">TANYA BORONG</a>
        </div>
      </div>
    </section>
  )
}
