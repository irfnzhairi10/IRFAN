import { useState } from 'react'
import { STORE, SHIPPING, PRODUCTS } from '../config/store'
import { formatRM } from '../lib/utils'

const v = PRODUCTS[0].variants
const price = (i) => formatRM(v[i].price)

/* Soalan lazim: [kumpulan, soalan, jawapan]. Nilai harga/penghantaran diambil daripada tetapan. */
const build = () => [
  ['produk', 'Apakah itu Super Negin Saffron?', 'Super Negin ialah gred saffron yang dikenali dengan helaian merah yang panjang dan seragam. QAVE membawa masuk Super Negin dari Iran dalam bentuk helaian penuh.'],
  ['produk', 'Pakej apa yang ada, dan apa kandungannya?', `Ada tiga pakej: Signature 1g (${price(0)}), Premium 3g (${price(1)}) dan Luxury 5g (${price(2)}). Senarai penuh kandungan setiap pakej, lengkap dengan gambar, ada di bahagian produk. Tekan nama pakej untuk melihatnya.`],
  ['produk', 'Bagaimana cara menggunakan saffron?', 'Rendam 3 hingga 5 helaian dalam 50 hingga 100 ml air suam selama 10 hingga 15 minit sehingga warna keemasan terhasil. Gunakan air saffron itu untuk minuman, nasi, bubur atau pencuci mulut. Untuk hasil terbaik, hancurkan helaian perlahan-lahan sebelum direndam.'],
  ['produk', 'Bagaimana cara menyimpan saffron?', 'Simpan dalam balang kedap udara di tempat yang sejuk, kering dan gelap, jauh daripada cahaya matahari terus dan kelembapan. Tutup balang dengan rapat selepas setiap kegunaan.'],
  ['produk', 'Boleh dijadikan hadiah?', 'Boleh. Setiap pakej disertakan kad ucapan, dan pakej Premium serta Luxury dilengkapi pouch. Anda juga boleh menambah pouch, pengepit atau lanyard di bahagian "Tambahan". Tulis catatan semasa checkout jika pesanan ini untuk dihadiahkan.'],
  ['produk', 'Apa itu pengepit, pouch dan lanyard yang dijual berasingan?', 'Pengepit digunakan untuk mengambil helaian saffron tanpa menyentuhnya dengan jari. Pouch ialah beg kain hitam berlogo QAVE (10 × 12 cm), dan lanyard ialah tali hitam bergaris emas berpengapit perak. Semuanya ada di bahagian "Tambahan".'],
  ['pesanan', 'Bagaimana cara membuat pesanan?', 'Pilih pakej dan kuantiti, tambah ke troli, isi maklumat penghantaran, kemudian tekan teruskan ke pembayaran. Buat pembayaran dahulu, kemudian tekan butang "Saya dah bayar" dan senarai pesanan penuh dihantar ke WhatsApp kami. Lampirkan gambar resit, dan pesanan disahkan selepas resit disemak.'],
  ['pesanan', 'Macam mana nak guna kod diskaun?', 'Taip kod di kotak "Ada kod diskaun?" dalam troli atau checkout, kemudian tekan GUNA. Sesetengah kod hanya sah pada tarikh tertentu atau untuk pembelian minimum, dan sistem akan memberitahu jika syarat belum dipenuhi. Satu kod bagi satu pesanan.'],
  ['pesanan', 'Saya tersalah isi alamat atau nak ubah pesanan, apa perlu buat?', `Hubungi kami secepat mungkin melalui WhatsApp di +${STORE.whatsappNumber.slice(0, 2)} ${STORE.whatsappNumber.slice(2, 4)}-${STORE.whatsappNumber.slice(4, 8)} ${STORE.whatsappNumber.slice(8)} dan sertakan no. rujukan pesanan (contoh QV261201-AB12). Perubahan paling mudah dibuat sebelum pesanan dibungkus.`],
  ['pesanan', 'Bagaimana saya boleh beri ulasan?', 'Di bahagian "Apa Kata Pelanggan Kami", tekan "Tulis Ulasan Anda", beri bintang dan ceritakan pengalaman anda. Ulasan dihantar melalui WhatsApp dan disemak oleh pasukan kami sebelum dipaparkan, dengan kebenaran anda.'],
  ['bayaran', 'Bagaimana cara membuat pembayaran?', `Selepas anda tekan teruskan ke pembayaran, laman memaparkan butiran akaun ${STORE.payment.bank} (${STORE.payment.accountName}) dan kod QR DuitNow. Anda boleh salin no. akaun atau imbas kod QR dengan app bank atau e-wallet. Selepas bayar, tekan butang "Saya dah bayar · Hantar pesanan" untuk hantar senarai pesanan dan resit melalui WhatsApp.`],
  ['bayaran', 'Berapa kos penghantaran?', `Kos penghantaran ${formatRM(SHIPPING.zones.west.fee)} untuk ${SHIPPING.zones.west.label} dan ${formatRM(SHIPPING.zones.east.fee)} untuk ${SHIPPING.zones.east.label}.${SHIPPING.freeShippingThreshold ? ` Penghantaran percuma untuk pembelian ${formatRM(SHIPPING.freeShippingThreshold)} ke atas.` : ''} Anggaran kos dipaparkan dalam troli, dan jumlah tepat dikira apabila anda pilih negeri.`],
  ['bayaran', 'Berapa lama penghantaran?', `Anggaran penghantaran ialah ${STORE.deliveryEstimate} selepas pembayaran disahkan. Tempoh sebenar boleh berbeza mengikut lokasi dan keadaan kurier.`],
  ['bayaran', 'Barang rosak semasa penghantaran, apa perlu buat?', 'Sila hubungi kami melalui WhatsApp dalam masa 24 jam selepas menerima barang, bersama gambar bukti dan no. rujukan pesanan. Kami akan bantu menyelesaikannya.'],
]

const GROUPS = [['semua', 'Semua'], ['produk', 'Produk'], ['pesanan', 'Pesanan'], ['bayaran', 'Bayaran & Hantar']]

export default function Faq() {
  const [g, setG] = useState('semua')
  const [open, setOpen] = useState(0)
  const all = build()
  const list = all.filter(([k]) => g === 'semua' || k === g)
  return (
    <section className="sec faq" id="faq">
      <div className="wrap wrap--narrow">
        <div className="sec__head">
          <p className="eyebrow reveal">Soalan Lazim</p>
          <h2 className="h2 reveal">Ada Soalan? <em>Kami Jawab.</em></h2>
        </div>
        <div className="faq__tabs reveal" role="tablist" aria-label="Kumpulan soalan">
          {GROUPS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={g === k} className={g === k ? 'on' : ''} onClick={() => { setG(k); setOpen(0) }}>{l}</button>
          ))}
        </div>
        <div className="faq__list">
          {list.map(([, q, a], i) => (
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
        <p className="faq__more reveal">Tak jumpa jawapan? <a href={`https://wa.me/${STORE.whatsappNumber}`} target="_blank" rel="noopener noreferrer">Tanya kami di WhatsApp</a></p>
      </div>
    </section>
  )
}
