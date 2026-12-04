import { SHIPPING, STORE, IMAGES } from '../config/store'
import { whatsappLink } from '../lib/utils'
import { LangSwitch } from '../i18n'
import { openBook } from './Book'

export const INFO = {
  penghantaran: {
    title: 'Maklumat Penghantaran',
    body: () => [
      `Kami menghantar ke seluruh Malaysia. Anggaran tempoh penghantaran ialah ${STORE.deliveryEstimate} selepas pembayaran disahkan.`,
      `Kadar: ${SHIPPING.zones.west.label} RM ${SHIPPING.zones.west.fee}; ${SHIPPING.zones.east.label} RM ${SHIPPING.zones.east.fee}.${SHIPPING.freeShippingThreshold ? ` Penghantaran percuma untuk pembelian RM ${SHIPPING.freeShippingThreshold} ke atas.` : ''}`,
      'Sila pastikan alamat dan nombor telefon tepat supaya kurier dapat menghubungi anda. Tempoh sebenar boleh berbeza mengikut lokasi dan keadaan kurier.',
    ],
  },
  privasi: {
    title: 'Dasar Privasi',
    body: () => [
      'Maklumat yang anda isi semasa checkout (nama, nombor telefon, alamat dan catatan) hanya digunakan untuk memproses dan menghantar pesanan anda.',
      'Maklumat tersebut dihantar kepada kami melalui WhatsApp atas tindakan anda sendiri. Troli dan butiran penghantaran anda disimpan dalam pelayar anda sahaja untuk memudahkan pembelian akan datang, dan boleh dipadam bila-bila masa dengan mengosongkan data pelayar.',
      `Kami tidak menjual maklumat peribadi anda. Untuk sebarang pertanyaan, hubungi ${STORE.email}.`,
    ],
  },
  terma: {
    title: 'Terma & Syarat',
    body: () => [
      'Dengan membuat pesanan, anda bersetuju bahawa pesanan hanya disahkan selepas pasukan kami membalas melalui WhatsApp dan pembayaran diterima.',
      'Harga, stok dan kadar penghantaran boleh berubah tanpa notis. Gambar produk adalah untuk rujukan sahaja.',
      'Saffron ialah bahan makanan dan bukan ubat. Kami tidak membuat sebarang dakwaan perubatan atau kesihatan. Sila rujuk doktor jika anda mempunyai keadaan kesihatan tertentu.',
      'Sila hubungi kami dalam masa 24 jam selepas penerimaan jika produk rosak semasa penghantaran, bersama gambar bukti.',
    ],
  },
}


export default function Footer({ onInfo, isAdmin }) {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <img className="footer__emblem" src={IMAGES.logo} alt="" width="84" height="84" loading="lazy" />
          <a href="#atas" className="logo logo--light">QAVE</a>
          <p>Premium Iranian Super Negin Saffron.<br />Keindahan Saffron, Dalam Setiap Titis Keistimewaan.</p>
        </div>
        <nav aria-label="Ikuti kami">
          <h3>QAVE Official</h3>
          <a href={STORE.social.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a>
          <a href={STORE.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={STORE.social.linktree} target="_blank" rel="noopener noreferrer">Linktree</a>
          <a href={whatsappLink('Hai QAVE Official, saya ingin bertanya tentang saffron.')} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </nav>
        <nav aria-label="Maklumat">
          <h3>Maklumat</h3>
          <a href="#faq">FAQ</a>
          <button onClick={() => onInfo('penghantaran')}>Maklumat Penghantaran</button>
          <button onClick={() => onInfo('privasi')}>Dasar Privasi</button>
          <button onClick={() => onInfo('terma')}>Terma &amp; Syarat</button>
          <button onClick={openBook}>Info Saffron &amp; Katalog</button>
        </nav>
        <div>
          <h3>Hubungi Kami</h3>
          <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">+{STORE.whatsappNumber.slice(0, 2)} {STORE.whatsappNumber.slice(2, 4)}-{STORE.whatsappNumber.slice(4, 8)} {STORE.whatsappNumber.slice(8)}</a>
          <p className="small">{STORE.operatingHours}</p>
        </div>
      </div>
      <div className="wrap footer__legal">
        <span>© {new Date().getFullYear()} {STORE.brand}. Hak cipta terpelihara.</span>
        <LangSwitch className="langsw--dark" />
        {isAdmin && <a href="#admin">Admin</a>}
      </div>
    </footer>
  )
}
