# vfmaudio

**Cari perangkat audio yang masuk anggaran dan cocok dengan kebutuhanmu.**

[Buka vfmaudio](https://vfmaudio.rezaprama.com) · **Bahasa Indonesia** / [English](README.en.md) · [Kitab Audio asli](https://docs.google.com/spreadsheets/d/1KXDCrMErS1ZjjJhxjTYqNax1bjWWl4peXv0eaLMlxVc/edit)

[![Checks](https://github.com/rezaprama/vfmaudio/actions/workflows/checks.yml/badge.svg)](https://github.com/rezaprama/vfmaudio/actions/workflows/checks.yml) [![Sync Kitab Audio](https://github.com/rezaprama/vfmaudio/actions/workflows/sync.yml/badge.svg)](https://github.com/rezaprama/vfmaudio/actions/workflows/sync.yml)

vfmaudio menyaring pilihan dari **Kitab Audio oleh Fernanda Gunsan**. Sebutkan anggaran, jenis perangkat, koneksi, dan kebutuhanmu. Aplikasi mengubahnya menjadi filter yang bisa kamu periksa dan ubah sendiri. Setiap produk terhubung ke baris sumbernya; review lengkap dan tautan belanja tetap berada di sheet penulis.

> Budget 1 juta, IEM atau headphone wireless, USB-C dan 3.5 mm, mic untuk Zoom, buat musik.

**Kuping beda orang, beda rasa.** Review membantu mempersempit pilihan. Kenyamanan dan suara yang kamu nikmati tetap perlu dicoba sendiri. Yang bayar kamu, yang dengar juga kamu.

## Dari kebutuhan ke pilihan

- Tulis kebutuhan dalam bahasa Indonesia atau gunakan filter manual. Penerjemah memakai aturan yang bisa diperiksa, tanpa layanan LLM. Kebutuhan yang belum dikenali ditandai.
- Pilih anggaran dan cadangan aksesori. Cadangan adalah perkiraanmu, bukan harga paket atau bukti kompatibilitas.
- Periksa hasil beserta alasannya. Fakta yang kosong tetap **belum tercatat**. Mode ketat hanya menampilkan kandidat dengan semua kebutuhan yang tercatat terpenuhi.
- Bandingkan hingga tiga produk, bagikan filter melalui URL, lalu buka baris sumber sebelum membeli. Tidak perlu akun pengunjung.

## Angka punya konteks

IEM, TWS, headphone, DAC, dan kategori lain mempunyai kegunaan serta skala penilaian berbeda. vfmaudio mempertahankan batas kategori; headphone open-back dan closed-back juga dipisahkan. Grade value berasal dari sumber. Nilai suara dibandingkan dalam kelompok yang sama. Rata-rata turunan hanya dihitung jika semua komponennya tersedia dan valid.

USB-C untuk charging **tidak membuktikan USB audio**. Varian konektor tidak membuktikan dua konektor tersedia pada satu unit. Nilai mic wireless tidak membuktikan mic bekerja lewat kabel. Informasi kosong tidak diubah menjadi janji fitur.

Filter mic untuk meeting memakai minimal grade A atau 7,5/10. Batas suara untuk musik bisa diubah. Keduanya adalah aturan penyaringan aplikasi, bukan sertifikasi audiophile atau hasil pengujian mandiri. Harga merupakan acuan dari sheet; cek harga, varian, garansi, dan kompatibilitas di penjual.

## Pasang seperti aplikasi

vfmaudio tersedia sebagai **Progressive Web App (PWA)**. Buka [vfmaudio.rezaprama.com](https://vfmaudio.rezaprama.com), lalu pilih **Pasang vfmaudio** untuk panduan sesuai perangkat.

| Perangkat | Cara memasang |
| --- | --- |
| Android | Chrome: menu tiga titik, lalu Instal aplikasi atau Tambahkan ke layar utama. |
| iPhone / iPad | Safari: Bagikan, Tambahkan ke Layar Utama, lalu aktifkan Buka sebagai App jika tersedia. |
| Laptop / desktop | Chrome atau Edge: ikon instalasi di kolom alamat. Safari pada Mac yang mendukung: File, Add to Dock. |

Nama menu mengikuti bahasa dan versi browser. Setelah halaman dan katalog tersimpan, salinannya dapat dibaca saat offline dengan waktu pemeriksaan tetap terlihat. Sambungkan lagi untuk memperoleh data baru. Instalasi melalui browser; proyek ini belum menerbitkan aplikasi di Play Store atau App Store.

## Sumber dan pembaruan

Google Sheets menjadi sumber editorial yang dibaca saja. Ekspor CSV dari 20 tab dinormalisasi dan disimpan sebagai snapshot di **Cloudflare D1**. Browser membaca snapshot melalui Worker; setiap pencarian tidak perlu mengunduh Google Sheets. Excel juga bisa menjadi sumber melalui importer, tetapi file Excel sendiri bukan server database situs.

**Impor penuh dilakukan setelah 14 hari sejak keberhasilan terakhir.** GitHub Actions mengecek jatuh tempo setiap hari sekitar **07.17 WIB**. Sebelum waktunya, job selesai tanpa memanggil importer. Eksekusi GitHub dapat tertunda; impor berjalan pada pemeriksaan berikutnya setelah jatuh tempo. Tanggal pemeriksaan aplikasi berbeda dari tanggal penulis mengedit sheet.

Importer memetakan nama header dan memeriksa identitas, ambiguitas, tab kosong, batas ukuran, serta penurunan jumlah produk lebih dari 25% per tab. Semua tab harus lolos sebelum snapshot diganti secara atomik. Kegagalan mempertahankan data terakhir dan menampilkan alasan error. Kolom fitur opsional yang hilang menjadi informasi yang belum diketahui.

Review panjang dan tautan afiliasi tidak disalin. Katalog menyimpan fakta terstruktur dan tautan tab/baris sumber. vfmaudio adalah proyek independen; tidak menyatakan afiliasi atau dukungan resmi dari penulis Kitab Audio.

## Pengembangan

Butuh **Node.js 24**, npm, dan Wrangler untuk backend Cloudflare.

```sh
npm ci
npm run cf:types
npm test
npm run build
npm run dev
```

Vite mem-proxy `/api` ke Worker lokal pada port 8787. Tanpa backend, frontend dapat memakai snapshot deployment dengan pemberitahuan. Setup D1, seed, secret, deployment, pemulihan, dan diagnosis Actions tersedia dalam [panduan operasi](docs/OPERATIONS.md).

```sh
npm run sync:seed
npx wrangler deploy --dry-run
npm run deploy
```

`sync:seed` memperbarui snapshot lokal; perintah itu tidak mengubah sheet atau database produksi. Workflow sync memperbarui D1 tanpa rebuild frontend. Token admin hanya berada di secret Worker dan GitHub Actions, tidak di browser atau repositori.

## Ikut merawat

Laporkan bug melalui [GitHub Issues](https://github.com/rezaprama/vfmaudio/issues). Sertakan URL filter, kebutuhan yang ditulis, hasil yang diharapkan, dan baris sumber jika terkait data. Jangan sertakan token atau informasi pribadi. Koreksi review editorial ditujukan ke sumber aslinya; proyek ini menjaga cara data dibaca dan ditampilkan.

Pull request sebaiknya menjelaskan perubahan perilaku dan pemeriksaannya. Pertahankan sumber, nilai yang belum diketahui, dan batas kategori. Baca [AGENTS.md](AGENTS.md), [DESIGN.md](DESIGN.md), dan [catatan verifikasi](docs/VERIFICATION.md) sebelum mengubah alur pengguna.

Arah editorial memakai kertas hangat, tinta gelap, dan aksen jingga. Aturan [anti-slop](https://github.com/miqdadbadjuber/anti-slop) diterapkan selama desain dan pengembangan; versi upstream dan lisensinya dicatat di [anti-slop/UPSTREAM.md](anti-slop/UPSTREAM.md).
