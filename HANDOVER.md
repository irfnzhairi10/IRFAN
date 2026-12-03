# QAVE OFFICIAL — Ringkasan Serah-Terima Projek

Dikemas kini: 1 Disember 2026. Bahasa kerja dengan pemilik: **Bahasa Melayu**. Pemilik = penjual QAVE Official (saffron Iran Super Negin, pelanggan Malaysia, kebanyakan dari TikTok melalui iPhone).

## 1. Objektif
Laman e-dagang mewah, minimalis dan fungsi penuh untuk QAVE Official. Bukan templat generik. Mobile-first (iPhone). Troli, checkout, hantar pesanan melalui WhatsApp, kod diskaun, halaman admin gaya "sistem tempahan kurma" (sesi lain: `session_012bXbJx4pDn6Fd9yHKksDgf`, Artifact `3YCA6D6VnA92Bc3Ud78HFP`). Tiada sijil, ulasan atau dakwaan kesihatan yang direka.

## 2. Pautan & lokasi
- Repo: `irfnzhairi10/IRFAN`, cawangan kerja **`claude/happy-fermi-btqm9h`** (tolak ke sini sahaja; jangan buat PR kecuali diminta). Komit terakhir ≈ `260d228`.
- Pratonton langsung (Artifact, peribadi): https://claude.ai/artifact/HGUWrW98wUHjUVFxpUfBfS (versi 40). Mod pangkalan data: peraturan akar `read: admin, write: admin`; keupayaan: `db`, `user`, `artifact`, `downloads` (dibawa ke hadapan pada setiap terbitan).
- Setiap komit berakhir dengan: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` dan `Claude-Session: https://claude.ai/code/session_012bXbJwrBwZymarF6AXbQmN`.

## 3. Cara membina & menerbitkan (PENTING)
- Stack: Vite 5 + React 18 (JS, tanpa TypeScript). `npm run build` = binaan biasa (`dist/`). `SINGLE=1 npx vite build --outDir /tmp/claude-0/single --emptyOutDir` = satu fail HTML (vite-plugin-singlefile) untuk Artifact.
- Skrip pengemas (`assemble.py`, dalam scratchpad, MUNGKIN HILANG; cipta semula): ambil dari `/tmp/claude-0/single/index.html` (a) `<link href="https://fonts.googleapis.com/css2…">`, (b) **`<style rel="stylesheet" …>…</style>`** (BUKAN `<style>` pertama; teks "<style>" wujud dalam JS dan pernah menyebabkan laman diterbitkan tanpa CSS), (c) `<script type="module" …>…</script>` dari `<script type="module"` hingga `</script>` terakhir. Hasil: `<title>QAVE Official</title>` + link + style + `<div id="root"></div>` + script → `qave-preview.html`. Sahkan CSS >20,000 aksara dan skrip >500,000 aksara; semak dengan Playwright (latar `rgb(247,243,235)`, `.header` position fixed).
- Terbit: `Artifact` dengan `file_path` = qave-preview.html dan `url` Artifact di atas (tanpa `capabilities` supaya dibawa ke hadapan).
- Ujian: Playwright global (`NODE_PATH=$(npm root -g)`), emulasi iPhone 13. Skrip ujian (mock.js yang meniru `window.claude` db/user/artifact/downloads, admin-test, promo-test, dll.) ada dalam scratchpad dan mungkin hilang; boleh dicipta semula. Banyak ujian lama kini mengandungi jangkaan lapuk (bilangan kod lalai = 6, tarikh Hijrah daripada jadual JAKIM, susunan kad tambahan selepas lanyard disisip).
- Pratonton dalam pelayar dalam-aplikasi iPhone: elak bergantung pada IntersectionObserver sahaja (lihat `useReveal`).

## 4. Seni bina kod (`src/`)
- `main.jsx` memuatkan `styles.css` dan menetapkan `--mandala` dari `IMAGES.mandala`.
- `App.jsx`: `useRuntime()`; hash `#admin` → `<Admin/>`, lain → `<Store/>` (Header, Hero, Story, Product, Addons, Why, Iran, Enjoy, Practice, HowToOrder, Testimonials, Faq, FinalCTA, Footer, CartDrawer, FloatingWhatsApp, InfoModal, JSON-LD Product).
- `config/store.js` (satu fail tetapan): `STORE` (WhatsApp, e-mel, sosial, `shareUrl`, `tiktokVideos`, `payment`, `hijriOffset`, `hijriStarts`, `deliveryEstimate`, `operatingHours`), `PRODUCTS` (produk utama `super-negin` dengan 3 varian + 4 produk tambahan `addon:true`), `SHIPPING`, `STATES`, `TESTIMONIALS`, `SITE` (`promoLine`, `taglines`, `testimonialNote`), `PROMOS` (hash→syarat), `INCLUDE_IMAGES`, `IMAGES`, `applyConfig()`, `snapshotConfig()`. Pada muat, membaca `<script id="qave-config" type="application/json">` yang "dibakar" admin dan menimpa tetapan.
- `config/hijri-jakim.js`: jadual rasmi JAKIM (1 setiap bulan Hijrah) 1447-07 hingga 1448-07 (mula 2025-12-22…2026-12-11). Dikemas kini oleh `scripts/update-hijri-jakim.mjs` (API e-solat.gov.my `TakwimSolat&period=year&zone=SGR01`).
- `lib/utils.js`: `formatRM`, `shippingFor(subtotal, negeri, forceFree)`, `validate` (nama/telefon/alamat/poskod/negeri + amaran poskod vs negeri melalui julat poskod), `buildWhatsAppMessage`, `buildReviewMessage`, `whatsappLink`, `orderRef` (QVYYMMDD-XXXX).
- `lib/promo.js`: kod disahkan melalui cap jari PBKDF2 (salt `qave-official-v1`, 100k lelaran, SHA-256); `evalPromo` (jenis `pct`/`rm`/`ship`, `min`, `on` senarai tarikh, `exp`), `myToday()` waktu Malaysia UTC+8, `genKod`, `fmtKod` (QVS-… dipaparkan `QVS-SALE1212`).
- `lib/admin.js`: `useRuntime`, `parseOrderMessage`, `parseReviewMessage`, `buildDocument(cfg)` (bina semula HTML untuk `artifact.publish`: ambil `<style>` yang ada `--burgundy` & >5000 aksara dan `<script type=module>` inline >50,000 aksara; gagal jika struktur berubah), `ordersToCSV`, `rm`.
- `state/CartContext.jsx`: troli (localStorage `qave-cart-v1`), `promo`, `discount`, `freeShipPromo`, `applyPromo`, `shippingFor`, toast. Ambang penghantaran percuma RM150 dikira SEBELUM diskaun.
- `hooks/useReveal.js`: animasi muncul + sandaran (sweep scroll/hashchange/klik/selang) supaya kandungan tidak kekal tersembunyi.
- Komponen utama: `Header` (hamburger: nav, ikuti TikTok/IG, kongsi, senarai video, pautan Admin untuk admin), `Hero` + `TimeBar` (jam, tarikh Masihi, Hijrah JAKIM), `Product` (galeri, varian, kandungan pakej + `pack__imgs`), `Addons` + `Slider` (slaid leret), `Practice` + `PromoLine`, `Testimonials` + `ReviewModal`, `Faq` (14 soalan, 3 kumpulan), `CartDrawer` (troli/checkout/selesai, kotak kod, pengesahan borang, `PaymentBox`), `PaymentBox` (Bank Islam, salin no. akaun, QR DuitNow, hantar resit via WhatsApp), `Admin` (tab Pesanan, Penghantaran, Ulasan, Kod diskaun, Tetapan), `AdminShip` (tab Penghantaran), `Art.jsx` (ilustrasi SVG: Jar, Threads, Crocus=gambar, Field, Dish, `Visual` slot).
- Gaya: `styles.css` (token `--ivory #F7F3EB`, `--burgundy #641E32`, `--gold #B99A59`, `--espresso #302820`; serif Cormorant Garamond, sans Inter), `components/admin.css`. Awas: kelas `.done` global (troli) pernah bertembung dengan admin; admin guna `is-done`.
- Aset gambar dalam `src/assets/*.webp` diimport melalui `IMAGES`/`INCLUDE_IMAGES`/`PRODUCTS` dalam `store.js`.

## 5. Data & aliran (Artifact db)
- Koleksi: `orders/{ref}` (pesanan ditampal admin dari mesej WhatsApp pelanggan; medan: ref, nama, telefon, alamat, poskod, negeri, items[], subtotal, kod, diskaun, shipping, total, bayar `belum|deposit|sudah`, deposit, hantar `diterima|dipos|penghantaran|selesai|dibatal` (nilai lama baru/dibungkus/dihantar dipetakan oleh `normStatus`), kurier, tracking, lastMsg{s,at}, nota, catatan, tarikh, createdAt), `reviews/{id}`, `kod/{KOD}`. Pangkalan data kini: 6 dokumen `kod`, tiada pesanan/ulasan.
- Pelanggan TIDAK menulis ke db (orang awam tak boleh); pesanan dihantar melalui WhatsApp lalu admin tampal → "Semak" → "Simpan tempahan". Perubahan yang pelanggan perlu nampak (harga, kod, testimoni, tetapan) "dibakar" melalui **Simpan & terbitkan** (`artifact.publish`). Setiap terbitan memuat semula halaman.
- Admin hanya nampak bila `user.canEdit()` benar; pautan "Buka halaman Admin" dalam hamburger dan "Admin" di footer, atau `#admin`.

## 6. Maklumat perniagaan (nilai semasa)
- WhatsApp `601123103231` (+60 11-2310 3231). E-mel `qaveofficial26@gmail.com`. TikTok `@qave.official`, Instagram `qave.official`, Linktree `https://linktr.ee/qave.official`.
- Pembayaran: **Bank Islam**, no. akaun `09010010055458`, nama **ABSOLUTE BASE SDN. BHD.**; QR DuitNow (`src/assets/duitnow-qr.webp`). Pelanggan hantar resit melalui WhatsApp; admin tandakan "Sudah bayar".
- Pakej (produk utama QAVE Super Negin Saffron): **Signature 1g RM45** (saffron 1g, kotak signature Silver, pengepit saffron putih, thank you card; "Simple, refined & beautifully everyday."), **Premium 3g RM99** (saffron 3g, kotak premium hitam, pengepit saffron putih, pouch, thank you card; "Elegant, thoughtful & gift-ready."), **Luxury 5g RM169** (saffron 5g, premium box, pengepit stainless steel premium hitam, pouch, thank you card, QAVE Mini Lanyard Premium; "The ultimate luxury gift experience.").
- Tambahan dijual berasingan: Pouch Bag RM10, Mini Lanyard Premium RM10, Pengepit Premium Hitam RM8, Pengepit Putih RM2.
- Penghantaran: Semenanjung RM8, Sabah/Sarawak/Labuan RM15, percuma RM150 ke atas, anggaran 2–5 hari bekerja (nilai contoh; belum disahkan pemilik).
- Kod diskaun lalai (dibakar, sah hari itu sahaja waktu Malaysia): `QVS-SALE1212/0101/0202` = 5% untuk pembelian ≥RM150; `QVS-SHIP1212/0101/0202` = penghantaran percuma (ditolak jika sudah percuma). Tarikh: 12.12.2026, 1.1.2027, 2.2.2027 (andaian 1.1 dan 2.2 ialah 2027). Kod rawak boleh dijana di admin (tab Kod diskaun).
- Testimoni sebenar yang diberi pemilik: **Akmal** (3 perenggan, menyebut tekanan darah) dan **Puan Aisyah**. Nota di bawah: "Ini ialah pengalaman peribadi seorang pelanggan. Hasil berbeza bagi setiap individu."
- Ayat promo: "Dapatkan sekarang, stok terhad!" (bergaya serif + emas berkilau). Ayat tambahan: "Teman rutin pagi anda", "Hadiah istimewa untuk insan tersayang". Bahagian "Amalkan QAVE Saffron": Rutin Harian, Warna & Aroma, Mudah Disimpan dan Mudah Dibawa, Hadiah Bermakna.

## 7. Keputusan reka bentuk & arahan pemilik (kekalkan)
- Bahasa Melayu; mata wang RM; mewah, tenang, minimalis; elak emas berlebihan, ikon tidak perlu.
- Huruf besar HANYA pada kotak isian pelanggan (nama, alamat, catatan, negeri dan contoh dalam kotak); nama/alamat/catatan dalam mesej WhatsApp dibesarkan. Seluruh laman lain huruf biasa. Telefon/poskod tidak dibesarkan.
- Foto sebenar digunakan: mandala (latar hero, kisah, cara order, FAQ, dipudarkan dengan mask), penuai Iran (kisah/senja/jalur), saffron merah (galeri/CTA), air & teh saffron (Cara Menikmati hanya 2 kad + jalur; masakan & minuman kreatif DIBUANG atas permintaan), bunga crocus (gambar pemilik, latar putih dibuang → `crocus.webp`, dipakai di bahagian Iran), logo (latar hitam dibuang → `logo.webp`, header/footer/CTA/ikon), foto kad terima kasih (bahagian hitam sahaja), pouch, pengepit, lanyard.
- Foto balang produk sebenar (perak) pernah dipasang lalu **dibuang atas permintaan pemilik**; hero & galeri kembali ke ilustrasi balang SVG (penutup emas, label burgundy; TIDAK sepadan dengan balang perak sebenar). `IMAGES.hero`/`productMain` = null.
- Saffron ialah bahan makanan: JANGAN tulis dakwaan kesihatan/perubatan/penyakit (kulit kusam, jerawat, tidur, anxiety, depresi, tekanan darah, dsb.). Pemilik pernah meminta ayat sebegitu; saya menolak dan menulis versi gaya hidup. Ayat "Saffron ialah bahan makanan, bukan ubat" dibuang atas permintaan dari nota testimoni dan baris hak cipta footer, tetapi MASIH ada dalam modal Terma & Syarat.
- Bahagian belakang kad terima kasih pemilik mencetak dakwaan kesihatan; hanya bahagian depan hitam dipaparkan. Pemilik telah diberi amaran (belum menjawab).
- Hijrah mesti ikut JAKIM: jadual rasmi dalam kod; di luar julat (selepas 8 Jan 2027) guna anggaran Umm al-Qura + pelarasan hari di admin; tarikh bertukar tengah malam, bukan Maghrib.
- Jam di hero: waktu Malaysia, bergerak setiap saat; mobile: jam besar kiri, tarikh kanan.
- Kandungan pakej bergambar: pengepit biru/stainless steel tiada gambar sendiri; 1g & 3g = pengepit putih; 5g = "pengepit stainless steel premium hitam" (gambar pengepit hitam).
- Penghantaran dipaparkan dari troli (anggaran) dan negeri dipilih automatik dari poskod.
- Tab Penghantaran admin: 4 langkah + kurier + tracking + mesej WhatsApp pelanggan (Diterima/Dipos/Dalam penghantaran/Selesai/Dibatal) yang boleh disunting, rekod `lastMsg`.

## 8. Siap (ringkas)
Hero cinematic; kisah; produk + galeri + pakej bergambar; tambahan (slaid); Kenapa Super Negin; Iran; Cara Menikmati; Amalkan; Cara Order; testimoni + butang ulasan jujur; FAQ 14 soalan; CTA akhir; footer; hamburger (sosial, kongsi, video TikTok); troli/checkout/kod diskaun/penghantaran/pengesahan borang/WhatsApp; pembayaran + QR + resit; jam & tarikh Masihi/Hijrah JAKIM; logo; admin penuh (pesanan, penghantaran, ulasan, kod, tetapan termasuk pembayaran, Hijrah, produk tambahan, ayat promo, video TikTok); SEO asas (meta, OG, JSON-LD, robots, sitemap).

## 9. Pepijat diketahui / risiko
- "Simpan & terbitkan" di admin belum diuji pada Artifact sebenar (hanya runtime tiruan). `buildDocument` bergantung pada struktur `<style>`/`<script>` halaman; jika gagal akan tunjuk ralat.
- Artifact tiada gambar pratonton kad galeri (halaman berpangkalan data tiada tangkapan skrin automatik); boleh tetapkan dari menu Share atau tambah `<link rel="artifact-thumbnail">`.
- Gambar lanyard: ada sambungan latar kelabu halus di atas/bawah bingkai petak.
- Banyak ujian automatik lama lapuk (lihat bahagian 3).
- Tiada ujian pada iPhone sebenar; semua pengesahan visual melalui Playwright (emulasi iPhone 13/360px/desktop 1280).
- Pelanggan tidak boleh membuka pautan Artifact peribadi sehingga pemilik kongsi (Share). `STORE.shareUrl` dan pautan ulasan dalam mesej "Selesai" menunjuk ke Artifact ini.
- Jadual Hijrah JAKIM tamat 8 Jan 2027; selepas itu anggaran.
- Dasar yang saya tulis sendiri (BUKAN disahkan pemilik): barang rosak hubungi dalam 24 jam bersama gambar; ubah alamat sebelum bungkus; Dasar Privasi dan Terma & Syarat (draf umum).

## 10. Tugas tertunda / perlu keputusan pemilik
1. Foto balang QAVE yang bersih (latar krim/putih gading) untuk hero & galeri; saya tawar potong bersih. Ilustrasi balang kini tidak sepadan.
2. Gambar pengepit biru dan pengepit stainless steel yang sebenar (jika berbeza daripada pengepit hitam RM8).
3. Putuskan nasib testimoni Akmal (tekanan darah): cadangan buang perenggan doktor/tekanan darah; sahkan kebenaran paparan dengan namanya.
4. Semak/buang ayat dakwaan kesihatan pada kad terima kasih fizikal sebelum cetak banyak; putuskan sama ada buang ayat "bukan ubat" dalam Terma.
5. Sahkan harga, penghantaran (RM8/15, ambang RM150, tempoh 2–5 hari) dan dasar pemulangan sebenar; kemas kini FAQ/Terma.
6. Domain & hos sebenar (tukar `STORE.domain`, canonical, sitemap, `shareUrl`); kongsi Artifact atau hoskan `dist/`.
7. Isi pautan video TikTok sebenar (admin → Tetapan → Video TikTok); TikTok tidak membenarkan ambil senarai tanpa log masuk.
8. Kemas kini jadual Hijrah JAKIM 2027 (jalankan skrip atau tambah bulan di admin).
9. Uji pada iPhone sebenar: aliran troli→checkout→WhatsApp→bayar→resit, admin terbit, tab Penghantaran.
10. Pilihan: gambar pratonton Artifact; slot gambar air/teh/masakan jika ada foto baharu; foto bagi item kandungan lain (kotak, lanyard 1g/3g tidak berkaitan).

## 11. Cara kerja yang dipersetujui
Setiap perubahan: edit → `npm run build` → semak Playwright (telefon, kadangkala desktop) → komit → tolak ke cawangan → kemas Artifact (assemble + sahkan CSS) → laporkan dalam Bahasa Melayu dengan jujur tentang apa yang diuji dan tidak diuji. Jangan buat PR kecuali diminta. Jangan masukkan dakwaan kesihatan.

## Skrin pembuka & dwibahasa (BM / English)
- `src/i18n/index.jsx`: skrin memuat + pemilih bahasa (`Splash`), penterjemah DOM (`useTranslator`), `LangSwitch` (menu hamburger & footer). Pilihan disimpan dalam localStorage `qave-lang-v1`; pelawat lama hanya nampak skrin memuat ringkas.
- `src/i18n/en.js`: kamus Melayu → English. Teks Melayu dalam kod kekal sebagai sumber; jika menukar teks laman, tambah/ubah baris yang sepadan di sini (jumlah `RM x` ditulis `{RM}`, no. rujukan `{REF}`).
- Kekal Bahasa Melayu: halaman Admin, mesej WhatsApp, PDF resit.
