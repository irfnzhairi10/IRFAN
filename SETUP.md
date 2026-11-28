# Sistem Yuran Keedsflix Kangar Jaya: Panduan Persediaan

Laman web (folder `docs/`) disimpan di GitHub Pages. Data semua pelajar disimpan dalam satu Google Sheet melalui Google Apps Script. Cikgu hanya perlu pautan laman dan PIN. Mereka tak perlu akaun Google atau Claude.

Masa kira-kira 10 minit. Anda perlu buat langkah 1 hingga 4 sekali sahaja.

## 1. Buat Google Sheet

1. Buka https://sheets.new dan namakan "Yuran Keedsflix 2027".
2. Klik **Extensions > Apps Script**.
3. Padam semua kod dalam editor, buka fail `apps-script/Code.gs` dalam repo ini, salin semua isinya dan tampal di situ.
4. Tukar baris `const PIN = 'TUKAR-PIN-INI';` kepada PIN pilihan anda, contohnya `'482913'`. Elak PIN mudah seperti 1234.
5. Tekan ikon simpan (Ctrl+S).

> Jangan commit PIN sebenar ke GitHub. Skrip ini hanya perlu dalam Google Sheet anda.

## 2. Deploy sebagai Web app

1. Dalam editor Apps Script, klik **Deploy > New deployment**.
2. Klik ikon gear di sebelah "Select type" dan pilih **Web app**.
3. Isi:
   - **Execute as**: Me (akaun anda)
   - **Who has access**: Anyone
4. Klik **Deploy**. Bila diminta kebenaran, klik **Authorize access**, pilih akaun anda, kemudian **Advanced > Go to (nama projek) (unsafe) > Allow**. Amaran ini biasa untuk skrip sendiri.
5. Salin **Web app URL** (bentuk `https://script.google.com/macros/s/.../exec`).

## 3. Sambungkan laman dengan Google Sheet

1. Buka fail `docs/config.js` dalam repo.
2. Tampal URL tadi:

   ```js
   window.KF = { apiUrl: 'https://script.google.com/macros/s/XXXX/exec' };
   ```

3. Commit dan push perubahan.

## 4. Hidupkan GitHub Pages

1. Dalam repo GitHub, buka **Settings > Pages**.
2. **Source**: Deploy from a branch.
3. Pilih branch `claude/confident-babbage-ezblez` (atau `main` kalau anda dah merge) dan folder `/docs`, kemudian **Save**.
4. Tunggu satu dua minit. Pautan laman akan keluar di halaman yang sama, biasanya `https://irfnzhairi10.github.io/IRFAN/`.

Hantar pautan ini dan PIN kepada cikgu. Mereka buka pautan, taip nama dan PIN, dan terus boleh guna.

## Cara guna

- Setiap pelajar yang disimpan masuk ke tab **Pelajar** dalam Google Sheet. Anda boleh buka sheet itu terus sebagai Excel.
- Jangan edit lajur dalam sheet secara manual. Edit pelajar di laman web. Lajur **DATA** yang disembunyikan atau paling kanan ialah sumber sebenar.
- Pelajar yang dipadam dipindahkan ke tab **Dipadam**, jadi boleh dipulihkan kalau tersilap.
- Kadar yuran di tab **Tetapan** dikongsi semua cikgu.
- Laman menyegerak data setiap 30 saat. Tekan **Muat semula** untuk kemas kini serta-merta.
- Bila dua cikgu edit pelajar yang sama serentak, yang simpan kemudian akan dapat amaran dan data terkini dimuat semula.

## Pindahkan data dari versi artifact lama

1. Buka versi lama, **Tetapan > Salin sandaran**.
2. Buka laman baru, **Tetapan > Tampal sandaran di sini > Import (tambah pelajar)**.

## Kemas kini skrip kemudian

Kalau `Code.gs` diubah, deploy semula: **Deploy > Manage deployments > ikon pensel > Version: New version > Deploy**. URL kekal sama.

## Keselamatan

- Sesiapa yang ada pautan laman dan PIN boleh nampak data kanak-kanak. Hantar PIN kepada cikgu sahaja dan tukar PIN (kemudian deploy semula) bila ada cikgu berhenti.
- Selepas 10 PIN salah, log masuk dikunci 10 minit untuk semua orang.
- Data disimpan dalam akaun Google anda. Anda bertanggungjawab ke atasnya.
- Repo ini awam. Jangan letak data pelajar atau PIN dalam repo.
