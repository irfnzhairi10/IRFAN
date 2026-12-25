/* ==========================================================================
   QAVE OFFICIAL — TETAPAN KEDAI
   Semua yang anda perlu ubah (nombor WhatsApp, harga, berat, penghantaran,
   pautan sosial, ulasan pelanggan) ada dalam fail ini sahaja.
   ========================================================================== */

export const STORE = {
  brand: 'QAVE OFFICIAL',
  domain: 'https://www.qaveofficial.com', // tukar kepada domain sebenar anda

  /* ★ NOMBOR WHATSAPP — format antarabangsa, tanpa "+" atau ruang.
       Contoh: 60123456789 (Malaysia: 60 + nombor tanpa 0 di hadapan) */
  whatsappNumber: '601123103231',

  email: 'qaveofficial26@gmail.com',

  /* Pelarasan tarikh Hijrah dalam hari (-2 hingga +2) untuk menyamakan dengan kalendar rasmi Malaysia (JAKIM) */
  hijriOffset: 0,
  /* Bulan Hijrah tambahan daripada JAKIM (jika jadual dibakar sudah tamat). Format baris: '1448-08 = 2027-01-09' */
  hijriStarts: [],

  /* Syarikat pemilik jenama QAVE (dipaparkan pada resit) */
  company: { name: 'ABSOLUTE BASE SDN. BHD.', regNo: '200101031605 (567364-K)' },

  /* ★ PEMBAYARAN (dipaparkan selepas pelanggan hantar pesanan) */
  payment: {
    bank: 'Bank Islam',
    accountNo: '09010010055458',
    accountName: 'ABSOLUTE BASE SDN. BHD.',
  },

  /* Pautan laman yang dikongsi apabila pelanggan tekan "Kongsi" (tukar kepada domain sebenar) */
  shareUrl: 'https://claude.ai/artifact/HGUWrW98wUHjUVFxpUfBfS',

  /* Video TikTok dalam menu hamburger. Isi pautan video: { url: 'https://www.tiktok.com/@qave.official/video/…', title: 'Tajuk' } */
  tiktokVideos: [],
  currency: 'RM',

  social: {
    tiktok: 'https://www.tiktok.com/@qave.official',
    instagram: 'https://www.instagram.com/qave.official',
    linktree: 'https://linktr.ee/qave.official',
  },

  /* Anggaran tempoh penghantaran (dipaparkan di FAQ & Maklumat Penghantaran) */
  deliveryEstimate: '2 hingga 5 hari bekerja',
  /* Waktu operasi (dipaparkan di footer) */
  operatingHours: 'Isnin – Sabtu, 9.00 pagi – 6.00 petang',
}

/* ★ PRODUK, PAKEJ, BERAT & HARGA */
/* ---------- Harga: biasa + promosi (sehingga tarikh tertentu, waktu Malaysia) ----------
   Setiap varian utama ada: regular (harga biasa), promo (harga promosi), promoUntil ('TTTT-BB-HH', termasuk hari itu).
   variant.price sentiasa harga yang sah SEKARANG; selepas tarikh tamat ia kembali kepada harga biasa. */
export const todayMY = () => new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10)
/* Harga 'promo' kini ialah HARGA AFFILIATE: hanya terpakai dengan kod affiliate, sehingga promoUntil. Harga umum sentiasa 'regular'. */
/* Harga promosi umum ('sale') sehingga saleUntil; selepas itu kembali ke 'regular'. Harga affiliate ('promo') dikira daripada harga semasa. */
/* Stok yang dipaparkan (ditetapkan admin). Tiada nilai = tidak dipaparkan; 0 = habis. Had kuantiti = stok. */
export const stokOf = (v) => (v && Number.isFinite(v.stok) && v.stok >= 0 ? Math.floor(v.stok) : null)
export const maxQtyOf = (v) => { const s = stokOf(v); return s == null ? 999 : s }
export const isPromoActive = (v) => !!(v.sale > 0 && v.sale < v.regular && v.saleUntil && todayMY() <= v.saleUntil)
export const affActive = (v) => !!(v.promo > 0 && v.promo < v.price && v.promoUntil && todayMY() <= v.promoUntil)
export function withPricing(v) {
  if (v.regular == null) return v // produk tambahan: harga tetap
  delete v.price
  Object.defineProperty(v, 'price', { enumerable: true, configurable: true, get() { return isPromoActive(this) ? this.sale : this.regular } })
  return v
}

export const PRODUCTS = [
  {
    id: 'super-negin',
    name: 'QAVE Super Negin Saffron',
    origin: 'Iran',
    grade: 'Super Negin',
    tagline: 'Premium Iranian Super Negin Saffron',
    description:
      'Helaian saffron pilihan dari Iran dengan warna merah yang menawan dan aroma yang tersendiri. Dikemas kemas dalam balang kaca QAVE, sesuai untuk dinikmati setiap hari atau dihadiahkan.',
    highlights: [
      'Helaian saffron Super Negin, warna merah pekat',
      'Berasal dari Iran',
      'Dikemas dalam balang kaca yang elegan',
      'Sesuai untuk air, teh, masakan dan pencuci mulut',
    ],
    variants: [
      {
        id: '1g', name: 'QAVE Signature', concept: 'Simple, refined & beautifully everyday.',
         label: 'Signature · 1 gram', weight: '1g', stok: 140, regular: 49, sale: 44, saleUntil: '2026-12-31', promo: 39.6, promoUntil: '2026-12-31',
        includes: ['1 × Iranian Premium Saffron (1g)', '1 × Kotak biasa signature QAVE Silver', '1 × Pengepit Saffron Putih', '1 × Thank You Card'],
      },
      {
        id: '3g', name: 'QAVE Premium', label: 'Premium · 3 gram', weight: '3g', stok: 99, regular: 128, sale: 115, saleUntil: '2026-12-31', promo: 103.5, promoUntil: '2026-12-31',
        concept: 'Elegant, thoughtful & gift-ready.',
        includes: ['1 × Iranian Premium Saffron (3g)', '1 × Kotak biasa premium QAVE Hitam', '1 × Pengepit Saffron Putih', '1 × QAVE Pouch Bag', '1 × Thank You Card'],
      },
      {
        id: '5g', name: 'QAVE Luxury', concept: 'The ultimate luxury gift experience.',
         label: 'Luxury · 5 gram', weight: '5g', stok: 25, regular: 228, sale: 205, saleUntil: '2026-12-31', promo: 184.5, promoUntil: '2026-12-31',
        includes: ['1 × Iranian Premium Saffron (5g)', '1 × Premium Box', '1 × Pengepit stainless steel premium hitam', '1 × QAVE Pouch Bag', '1 × Thank You Card', '1 × QAVE Mini Lanyard Premium'],
      },
    ],
  },
  /* ---- Produk tambahan (dijual berasingan) ---- */
  {
    id: 'pouch',
    addon: true,
    name: 'QAVE Pouch Bag',
    tagline: 'Beg kain hitam berlogo emas',
    images: [addonPouch1, addonPouch2],
    alt: 'Pouch bag hitam QAVE dengan logo emas, saiz 10 × 12 cm',
    details: [
      'Saiz 10 × 12 cm',
      'Beg kain hitam bertali serut, dicetak logo QAVE berwarna emas',
      'Sesuai untuk menyimpan atau menghadiahkan saffron anda',
    ],
    variants: [{ id: 'unit', label: '1 unit', weight: '', price: 10 }],
  },
  {
    id: 'lanyard',
    addon: true,
    name: 'QAVE Mini Lanyard Premium',
    tagline: 'Lanyard hitam bertali emas',
    images: [addonLanyard1, addonLanyard2, addonLanyard3],
    alt: 'QAVE Mini Lanyard Premium berwarna hitam dengan garis emas dan pengapit perak',
    details: [
      'Lanyard hitam dengan garis emas dan logo QAVE',
      'Dilengkapi pengapit logam berwarna perak',
      'Termasuk dalam pakej Luxury 5g, atau boleh dibeli berasingan',
    ],
    variants: [{ id: 'unit', label: '1 unit', weight: '', price: 10 }],
  },
  {
    id: 'pengepit-hitam',
    addon: true,
    name: 'Pengepit Saffron Premium Hitam',
    tagline: 'Pengepit hitam berhujung bengkok',
    images: [addonBlack1],
    alt: 'Pengepit saffron premium berwarna hitam dengan hujung bengkok',
    details: [
      'Pengepit berwarna hitam dengan hujung bengkok untuk kawalan yang tepat',
      'Memudahkan anda mengambil helaian saffron tanpa menyentuhnya dengan jari',
      'Kemas dan mudah dibawa bersama balang saffron anda',
    ],
    variants: [{ id: 'unit', label: '1 unit', weight: '', price: 8 }],
  },
  {
    id: 'pengepit-putih',
    addon: true,
    name: 'Pengepit Saffron Putih',
    tagline: 'Pengepit putih ringan untuk kegunaan harian',
    images: [addonWhite1, addonWhite2, { src: addonWhite3, fit: 'contain', bg: '#000' }],
    alt: 'Pengepit saffron berwarna putih, panjang kira-kira 8 cm',
    details: [
      'Panjang kira-kira 8 cm',
      'Berwarna putih dan ringan, dengan permukaan bergerigi halus di hujung untuk pegangan yang lebih kukuh',
      'Pilihan ringkas dan berpatutan untuk mengambil helaian saffron',
    ],
    variants: [{ id: 'unit', label: '1 unit', weight: '', price: 2 }],
  },
]
PRODUCTS.forEach((p) => p.variants.forEach(withPricing))

/* ★ PENGHANTARAN
   Setiap negeri dipetakan ke satu zon. Ubah kadar, atau ambang penghantaran
   percuma (set freeShippingThreshold ke 0 untuk matikan). */
export const SHIPPING = {
  freeShippingThreshold: 150,
  zones: {
    west: { label: 'Semenanjung Malaysia', fee: 8 },
    east: { label: 'Sabah, Sarawak & Labuan', fee: 15 },
  },
}

export const STATES = [
  { name: 'Johor', zone: 'west' },
  { name: 'Kedah', zone: 'west' },
  { name: 'Kelantan', zone: 'west' },
  { name: 'Melaka', zone: 'west' },
  { name: 'Negeri Sembilan', zone: 'west' },
  { name: 'Pahang', zone: 'west' },
  { name: 'Perak', zone: 'west' },
  { name: 'Perlis', zone: 'west' },
  { name: 'Pulau Pinang', zone: 'west' },
  { name: 'Selangor', zone: 'west' },
  { name: 'Terengganu', zone: 'west' },
  { name: 'W.P. Kuala Lumpur', zone: 'west' },
  { name: 'W.P. Putrajaya', zone: 'west' },
  { name: 'Sabah', zone: 'east' },
  { name: 'Sarawak', zone: 'east' },
  { name: 'W.P. Labuan', zone: 'east' },
]

/* ★ ULASAN PELANGGAN
   Kosongkan/ganti dengan ulasan SEBENAR sahaja (dengan kebenaran pelanggan).
   Selagi senarai ini kosong, ruang penanda akan dipaparkan. Contoh:
   { name: 'Nama Pelanggan', location: 'Shah Alam', text: 'Ulasan sebenar...' }  */
export const TESTIMONIALS = [
  {
    name: 'Akmal',
    label: 'Pengalaman peribadi pelanggan',
    text: [
      'Saya sebelum ni pernah pergi klinik dan doktor maklumkan bacaan tekanan darah saya tinggi. Lepas tu, saya tertarik untuk cuba saffron original Super Negin dan beli secara hand-to-hand.',
      'Keesokan harinya saya mula mengambil saffron tersebut. Bila saya pergi semula berjumpa doktor pada hari berikutnya, bacaan tekanan darah saya didapati lebih rendah berbanding sebelum ini.',
      'Saya sendiri terkejut dengan perubahan bacaan tersebut. Bagi saya, pengalaman ini cukup menarik dan membuatkan saya lebih mengenali saffron asli.',
    ],
  },
  {
    name: 'Puan Aisyah',
    text: 'Saya mula mencuba saffron Super Negin QAVE kerana tertarik dengan saffron asli yang berkualiti. Sejak saya mencubanya, saya suka cara saffron ini memberikan pengalaman yang istimewa dalam rutin harian saya. Bau, warna dan kualitinya memang terasa berbeza. Insya-Allah, saya akan terus menggunakannya sebagai sebahagian daripada rutin harian saya.',
  },
]
/* Nota di bawah ulasan (kosongkan '' untuk sembunyikan) */
export const SITE = {
  /* Ayat promosi (kosongkan untuk sembunyikan) */
  promoLine: 'Harga istimewa + penghantaran percuma dengan kod affiliate hingga 31 Dis 2026!',
  /* Ayat tambahan di bahagian "Amalkan" (satu ayat setiap item) */
  taglines: ['Teman rutin pagi anda', 'Hadiah istimewa untuk insan tersayang'],
  testimonialNote: 'Ini ialah pengalaman peribadi seorang pelanggan. Hasil berbeza bagi setiap individu.',
}


/* ★ GAMBAR
   Letak fail dalam src/assets/ dan import di sini. Tukar fail dengan nama sama
   untuk menggantikan gambar. Jika null, ilustrasi lalai digunakan. */
import logo from '../assets/logo.webp'
import collectionStack from '../assets/collection-stack.webp'
import collectionStraight from '../assets/collection-straight.webp'
import heroJarCut from '../assets/hero-jar-cut.webp'
import jar3gA from '../assets/jar3g-a.webp'
import jar3gB from '../assets/jar3g-b.webp'
import jar5gA from '../assets/jar5g-a.webp'
import jar5gB from '../assets/jar5g-b.webp'
import jar1gA from '../assets/jar1g-a.webp'
import jar1gB from '../assets/jar1g-b.webp'
import jar1gHand from '../assets/jar1g-hand.webp'
import jar1gTweezers from '../assets/jar1g-tweezers.webp'
import jar3gHand from '../assets/jar3g-hand.webp'
import jar5gHand from '../assets/jar5g-hand.webp'
import jar5gTweezers from '../assets/jar5g-tweezers.webp'
import incCard from '../assets/inc-card.webp'
import incLanyard from '../assets/inc-lanyard.webp'
import addonLanyard1 from '../assets/addon-lanyard-1.webp'
import addonLanyard2 from '../assets/addon-lanyard-2.webp'
import addonLanyard3 from '../assets/addon-lanyard-3.webp'
import addonBlack1 from '../assets/addon-black-1.webp'
import addonWhite1 from '../assets/addon-white-1.webp'
import addonWhite2 from '../assets/addon-white-2.webp'
import addonWhite3 from '../assets/addon-white-3.webp'
import addonPouch1 from '../assets/addon-pouch-1.webp'
import addonPouch2 from '../assets/addon-pouch-2.webp'
import duitnowQr from '../assets/duitnow-qr.webp'
import mandala from '../assets/mandala.webp'
import iranSunset from '../assets/iran-sunset.webp'
import storyHarvester from '../assets/story-harvester.webp'
import harvestGroup from '../assets/harvest-group.webp'
import threadsDark from '../assets/threads-dark.webp'
import threadsGold from '../assets/threads-gold.webp'
import threadsLight from '../assets/threads-light.webp'
import enjoyWater from '../assets/enjoy-water.webp'
import enjoyTea from '../assets/enjoy-tea.webp'
import enjoyBand from '../assets/enjoy-band.webp'

/* Gambar bagi setiap item kandungan pakej (kunci = kata kunci dalam teks kandungan) */
export const INCLUDE_IMAGES = [
  { re: /saffron \(1g\)/i, src: jar1gA, label: 'Iranian Premium Saffron 1g' },
  { re: /saffron \(3g\)/i, src: jar3gA, label: 'Iranian Premium Saffron 3g' },
  { re: /saffron \(5g\)/i, src: jar5gB, label: 'Iranian Premium Saffron 5g' },
  { re: /thank you card|kad terima kasih/i, src: incCard, label: 'Kad ucapan Terima Kasih' },
  { re: /lanyard/i, src: incLanyard, label: 'QAVE Mini Lanyard Premium' },
  { re: /pouch/i, src: addonPouch1, label: 'QAVE Pouch Bag' },
  { re: /stainless steel|premium hitam/i, src: addonBlack1, label: 'Pengepit stainless steel premium hitam' },
  { re: /pengepit.*putih/i, src: addonWhite2, label: 'Pengepit Saffron Putih' },
]

/* Foto bekas 1g untuk galeri pakej Signature 1g (kunci = id varian) */
export const VARIANT_PHOTOS = {
  '3g': [
    { src: jar3gA, alt: 'Bekas QAVE 3g terbuka berisi saffron Super Negin, dengan penutup emas' },
    { src: jar3gB, alt: 'Bekas QAVE 3g bertutup emas, label burgundy berlogo QAVE' },
    { src: jar3gHand, alt: 'Bekas QAVE 3g bertutup emas dipegang di tangan' },
  ],
  '5g': [
    { src: jar5gB, alt: 'Bekas QAVE 5g hitam terbuka berisi saffron Super Negin' },
    { src: jar5gA, alt: 'Bekas QAVE 5g hitam bertutup, label QAVE berwarna emas' },
    { src: jar5gTweezers, alt: 'Helaian saffron Super Negin diangkat dengan pengepit hitam dari bekas QAVE 5g' },
    { src: jar5gHand, alt: 'Bekas QAVE 5g hitam dipegang di tangan' },
  ],
  '1g': [
    { src: jar1gA, alt: 'Bekas QAVE 1g terbuka dengan helaian saffron dan penutup perak' },
    { src: jar1gB, alt: 'Bekas QAVE 1g tertutup dengan penutup perak dan label corak geometri' },
    { src: jar1gTweezers, alt: 'Helaian saffron Super Negin diangkat dengan pengepit putih dari bekas QAVE 1g' },
    { src: jar1gHand, alt: 'Bekas QAVE 1g penutup perak dipegang di tangan' },
  ],
}

/* Gambar kecil dalam troli: botol bertutup mengikut pakej (kunci = id varian) */
export const CART_IMAGES = { '1g': jar1gB, '3g': jar3gB, '5g': jar5gA }

export const IMAGES = {
  collection: [collectionStraight, collectionStack],   // susunan ketiga-tiga bekas (5g, 3g, 1g) di studio: menegak, kemudian senget
  logo,                          // logo QAVE (lut sinar)
  duitnowQr,                     // kod QR DuitNow / Malaysia National QR
  mandala,                       // corak latar (hero & beberapa seksyen)
  hero: heroJarCut,              // foto bekas 1g tanpa latar (lut sinar)
  story: storyHarvester,
  productMain: null,
  productSet: null,
  productBack: null,
  productThreads: threadsDark,
  iran: iranSunset,
  iranBand: harvestGroup,
  finalBg: threadsGold,
  waterGlass: enjoyWater,
  tea: enjoyTea,
  enjoyBand,
}


/* ==========================================================================
   KONFIGURASI "DIBAKAR" OLEH ADMIN
   Apabila admin menekan "Simpan & terbitkan" di halaman admin, tetapan terkini
   (harga, pakej, penghantaran, testimoni, kod diskaun) ditulis ke dalam halaman
   sebagai <script id="qave-config"> dan dimuatkan di sini sebelum laman dipaparkan.
   ========================================================================== */

/* Kod diskaun: hanya cap jari satu-hala (hash) disimpan; kod sebenar tidak. */
/* Kod lalai (dibakar), satu set bagi setiap tarikh kembar (sah pada hari itu sahaja, waktu Malaysia):
   QVS-SALE1212 / QVS-SALE0101 / QVS-SALE0202 = 5% bagi pembelian RM150 ke atas
   QVS-SHIP1212 / QVS-SHIP0101 / QVS-SHIP0202 = penghantaran percuma (bagi pembelian di bawah RM150) */
/* Kod penghantaran percuma umum, dipaparkan automatik pada tarikh berkenaan (kod mesti wujud dalam PROMOS) */
export const DAY_CODES = [
  { on: '2026-12-12', kod: 'QVSSHIP1212', title: '12.12' },
  { on: '2027-01-01', kod: 'QVSSHIP0101', title: '1.1' },
  { on: '2027-02-02', kod: 'QVSSHIP0202', title: '2.2' },
]
export const PROMOS = {
  'e38fd9656587fd72c647b4d13efe3bf72f4126ef30aa191946ac2fe5c181c5e6': { t: 'pct', v: 5, min: 150, on: ['2026-12-12'] }, // QVS-SALE1212
  'da165597c2ea4a8c7863b28df333f8dfe0468ef40d253b29a215681c0095c00e': { t: 'ship', v: 0, on: ['2026-12-12'] }, // QVS-SHIP1212
  '5e076d3d2d674ac16a7b5d346f635e64f896c3c5f139247c9a9ae4ae877c1dc1': { t: 'pct', v: 5, min: 150, on: ['2027-01-01'] }, // QVS-SALE0101
  'b680cd3a607069ed4c072e0065bb3be780eec09511afdc85397f99218af2f697': { t: 'ship', v: 0, on: ['2027-01-01'] }, // QVS-SHIP0101
  'f071b9facb5622245fbeabcb9b46c03850f2e382b16e20418aa0d7d90c99a073': { t: 'pct', v: 5, min: 150, on: ['2027-02-02'] }, // QVS-SALE0202
  'e5ec08aaf2646440de7bf2bbec5922fd115b162ed356b153e1b5a65dbc35dbae': { t: 'ship', v: 0, on: ['2027-02-02'] }, // QVS-SHIP0202
}

export function applyConfig(c) {
  if (!c || typeof c !== 'object') return
  if (c.store) {
    const { social, ...rest } = c.store
    Object.assign(STORE, rest)
    if (social) Object.assign(STORE.social, social)
  }
  if (c.shipping) {
    if (typeof c.shipping.freeShippingThreshold === 'number') SHIPPING.freeShippingThreshold = c.shipping.freeShippingThreshold
    if (c.shipping.zones) for (const k of Object.keys(c.shipping.zones)) Object.assign(SHIPPING.zones[k] || (SHIPPING.zones[k] = {}), c.shipping.zones[k])
  }
  if (Array.isArray(c.variants) && c.variants.length) PRODUCTS[0].variants = c.variants.map((v) => withPricing({ ...v }))
  if (Array.isArray(c.addons)) for (const a of c.addons) { const p = PRODUCTS.find((x) => x.id === a.id && x.addon); if (p) { if (a.name) p.name = a.name; if (a.price > 0) p.variants[0].price = a.price; p.hidden = !!a.hidden } }
  if (Array.isArray(c.testimonials)) TESTIMONIALS.splice(0, TESTIMONIALS.length, ...c.testimonials)
  if (typeof c.testimonialNote === 'string') SITE.testimonialNote = c.testimonialNote
  if (typeof c.promoLine === 'string') SITE.promoLine = c.promoLine
  if (Array.isArray(c.taglines)) SITE.taglines = c.taglines
  if (c.promos && typeof c.promos === 'object') {
    // konfigurasi yang dibakar menggantikan kod lalai sepenuhnya (supaya kod yang dimatikan kekal mati)
    for (const k of Object.keys(PROMOS)) delete PROMOS[k]
    Object.assign(PROMOS, c.promos)
  }
}

/* Salinan data semasa yang boleh disunting admin */
export function snapshotConfig() {
  const clone = (x) => JSON.parse(JSON.stringify(x))
  return {
    v: 1,
    store: {
      whatsappNumber: STORE.whatsappNumber,
      email: STORE.email,
      deliveryEstimate: STORE.deliveryEstimate,
      operatingHours: STORE.operatingHours,
      shareUrl: STORE.shareUrl,
      hijriOffset: STORE.hijriOffset || 0,
      hijriStarts: [...(STORE.hijriStarts || [])],
      payment: clone(STORE.payment),
      tiktokVideos: clone(STORE.tiktokVideos),
      social: clone(STORE.social),
    },
    shipping: clone(SHIPPING),
    variants: clone(PRODUCTS[0].variants),
    addons: PRODUCTS.filter((p) => p.addon).map((p) => ({ id: p.id, name: p.name, price: p.variants[0].price, hidden: !!p.hidden })),
    testimonials: clone(TESTIMONIALS),
    testimonialNote: SITE.testimonialNote,
    promoLine: SITE.promoLine,
    taglines: [...(SITE.taglines || [])],
    promos: clone(PROMOS),
  }
}

try {
  const el = typeof document !== 'undefined' && document.getElementById('qave-config')
  if (el) applyConfig(JSON.parse(el.textContent))
} catch { /* abaikan konfigurasi rosak */ }
