import { Crocus, Threads, Visual } from './Art'

export default function Story() {
  return (
    <section className="sec story" id="kisah">
      <div className="wrap story__grid">
        <div className="story__media reveal">
          <Visual slot="story" alt="Tangan memisahkan helaian saffron daripada bunga crocus" className="story__img">
            <div className="story__bg" />
            <Crocus className="story__crocus" seed={2} />
            <div className="story__threads"><Threads count={34} seed={6} w={400} h={300} /></div>
          </Visual>
          <span className="story__cap">Crocus sativus · Iran</span>
        </div>
        <div className="story__copy">
          <p className="eyebrow reveal">Kisah QAVE</p>
          <h2 className="h2 reveal">Sebuah Warisan.<br /><em>Sebuah Keistimewaan.</em></h2>
          <p className="lead reveal">
            Saffron telah dihargai selama berabad-abad sebagai salah satu rempah paling berharga di dunia. Setiap helaian dipetik dengan teliti daripada bunga crocus, lalu dikeringkan dengan sabar.
          </p>
          <p className="reveal">
            QAVE Official hadir untuk membawa pengalaman saffron Iran yang istimewa kepada rumah anda di Malaysia. Kami memilih Super Negin, gred dengan helaian panjang dan warna merah yang pekat, supaya setiap titis air saffron terasa mewah, tenang dan bermakna.
          </p>
          <dl className="facts reveal">
            <div><dt>Asal</dt><dd>Iran</dd></div>
            <div><dt>Gred</dt><dd>Super Negin</dd></div>
            <div><dt>Bentuk</dt><dd>Helaian penuh</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
