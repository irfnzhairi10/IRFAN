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
