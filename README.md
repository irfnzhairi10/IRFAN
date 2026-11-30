# QAVE OFFICIAL — Kedai Saffron

Laman e-dagang (React + Vite) untuk QAVE Official: Premium Iranian Super Negin Saffron.

## Jalankan
```
npm install
npm run dev        # pembangunan
npm run build      # keluaran ke dist/
```

## Tukar tetapan (satu fail sahaja): `src/config/store.js`
- `STORE.whatsappNumber` — nombor WhatsApp (format `60123456789`)
- `PRODUCTS[].variants` — berat & harga
- `SHIPPING` / `STATES` — kadar penghantaran, ambang penghantaran percuma
- `STORE.social`, `STORE.email`, `STORE.deliveryEstimate`
- `TESTIMONIALS` — ulasan sebenar pelanggan (kosong = ruang penanda)
- `IMAGES` — letak foto sebenar dalam `public/images/` dan isi laluan

Harga & kadar dalam fail itu hanyalah contoh; sila ganti.

## Halaman admin (`#admin`)
Berfungsi apabila laman dibuka sebagai Artifact oleh pemilik/editor (perlukan keupayaan `db`, `user`, `artifact`, `downloads`).
- **Pesanan:** pelanggan menghantar pesanan melalui WhatsApp; admin tampal mesej, semak, simpan; kemas kini status bayaran/hantar/tracking/nota; eksport CSV.
- **Ulasan:** pelanggan menghantar ulasan (butang "Tulis ulasan anda"); admin tampal, semak, kemudian "Tambah ke testimoni".
- **Kod diskaun:** jana kod (% atau RM, tarikh tamat), salin mesej, matikan. Hanya hash disimpan dalam halaman awam.
- **Tetapan:** harga/pakej/kandungan, penghantaran, WhatsApp, e-mel, pautan sosial.
Perubahan yang pelanggan perlu nampak (harga, kod, testimoni) "dibakar" ke dalam halaman melalui butang **Simpan & terbitkan**.
Binaan statik biasa (`npm run build`) tidak mempunyai pangkalan data, jadi halaman admin dipaparkan sebagai tidak tersedia.

## Tarikh Hijrah (JAKIM)
Jadual rasmi JAKIM (tarikh 1 setiap bulan Hijrah) ada dalam `src/config/hijri-jakim.js`. Kemas kini setiap tahun: `node scripts/update-hijri-jakim.mjs`.
Di luar julat jadual, laman guna anggaran (Umm al-Qura + pelarasan hari dari admin). Admin juga boleh menambah bulan Hijrah baharu dalam Tetapan.
