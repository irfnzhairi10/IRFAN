const STEPS = [
  ['1', 'Pilih produk dan kuantiti', 'Pilih berat saffron dan jumlah yang anda mahu, kemudian tambah ke troli.'],
  ['2', 'Isi maklumat penghantaran', 'Masukkan nama, nombor telefon, alamat penuh, poskod dan negeri.'],
  ['3', 'Hantar pesanan melalui WhatsApp', 'Pesanan lengkap anda dijana secara automatik. Tekan hantar dan kami akan sahkan.'],
]

export default function HowToOrder() {
  return (
    <section className="sec order" id="cara-order">
      <div className="wrap">
        <div className="sec__head">
          <p className="eyebrow reveal">Cara Membuat Pesanan</p>
          <h2 className="h2 reveal">Tiga Langkah <em>Mudah.</em></h2>
        </div>
        <ol className="order__list">
          {STEPS.map(([n, t, d], i) => (
            <li className="order__step reveal" key={n} style={{ transitionDelay: `${i * 100}ms` }}>
              <span className="order__n">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
