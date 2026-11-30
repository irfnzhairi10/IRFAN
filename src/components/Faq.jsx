import { useState } from 'react'
import { STORE, SHIPPING } from '../config/store'

const FAQS = [
  ['Apakah itu Super Negin Saffron?', 'Super Negin ialah gred saffron yang dikenali dengan helaian merah yang panjang dan seragam. QAVE membawa masuk Super Negin dari Iran dalam bentuk helaian penuh.'],
  ['Bagaimana cara menggunakan saffron?', 'Rendam 3 hingga 5 helaian dalam 50 hingga 100 ml air suam selama 10 hingga 15 minit sehingga warna keemasan terhasil. Gunakan air saffron itu untuk minuman, nasi, bubur atau pencuci mulut. Untuk hasil terbaik, hancurkan helaian perlahan-lahan sebelum direndam.'],
  ['Bagaimana cara menyimpan saffron?', 'Simpan dalam balang kedap udara di tempat yang sejuk, kering dan gelap, jauh daripada cahaya matahari terus dan kelembapan. Tutup balang dengan rapat selepas setiap kegunaan.'],
  ['Bagaimana cara membuat pesanan?', 'Pilih produk dan kuantiti, tambah ke troli, isi maklumat penghantaran, kemudian tekan butang hantar melalui WhatsApp. Selepas itu buat pembayaran melalui pindahan bank atau kod QR DuitNow, dan hantar gambar resit melalui WhatsApp. Pesanan disahkan selepas resit diterima.'],
  ['Berapa lama penghantaran?', `Anggaran penghantaran ialah ${STORE.deliveryEstimate} selepas pembayaran disahkan. Kadar penghantaran bermula dari RM ${SHIPPING.zones.west.fee} untuk Semenanjung dan RM ${SHIPPING.zones.east.fee} untuk Sabah, Sarawak & Labuan${SHIPPING.freeShippingThreshold ? `. Penghantaran percuma untuk pembelian RM ${SHIPPING.freeShippingThreshold} ke atas` : ''}.`],
]

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="sec faq" id="faq">
      <div className="wrap wrap--narrow">
        <div className="sec__head">
          <p className="eyebrow reveal">Soalan Lazim</p>
          <h2 className="h2 reveal">Ada Soalan? <em>Kami Jawab.</em></h2>
        </div>
        <div className="faq__list">
          {FAQS.map(([q, a], i) => (
            <div className={`faq__item reveal ${open === i ? 'open' : ''}`} key={q}>
              <h3>
                <button aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span>{q}</span><i aria-hidden="true" />
                </button>
              </h3>
              <div className="faq__a" id={`faq-${i}`} role="region"><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
