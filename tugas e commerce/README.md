# 🛍️ TokoKita

Platform e-commerce untuk **produk UMKM pilihan**. Pelanggan bisa menjelajahi produk, mengisi keranjang, checkout 3 langkah, dan melacak pesanan. Pemilik toko mengelola produk, pesanan, dan kupon lewat panel admin.

🔗 **Demo langsung:** https://tugas-e-commerce.netlify.app/

> Proyek ini dibuat untuk **Tugas E-Commerce 2026**.

---

## ✨ Fitur Utama

### Pelanggan
- **Katalog produk** UMKM dengan kategori, pencarian, dan urutan (terlaris, harga, nama). Jika tidak ada yang cocok, tampil *"Produk tidak ditemukan"*.
- **Detail produk** dalam jendela pop-up, lengkap dengan stok, berat, dan jumlah terjual.
- **Keranjang geser (slide-out drawer)** dengan tombol tambah/kurang dan **notifikasi Urungkan (Undo)** saat produk ditambah atau dihapus.
- **Daftar dan masuk akun.** Tamu wajib masuk atau mendaftar sebelum checkout.
- **Checkout 3 langkah:** (1) alamat pengiriman, (2) pembayaran dan voucher, (3) konfirmasi pesanan.
- **Pembayaran:** Transfer Bank, QRIS (contoh kode QR demo), dan COD.
- **Pengiriman:** JNE, J&T Express, SiCepat, atau **ambil di toko (gratis ongkir)**. Ongkir dihitung dari berat belanja.
- **Voucher/kupon** potongan persen atau nominal, dengan minimal belanja dan kuota.
- **Pesanan Saya:** riwayat pesanan, **lacak dengan nomor invoice**, garis waktu status, nomor resi, unggah bukti bayar, dan pembatalan pesanan (stok dikembalikan otomatis).

### Admin
- **Login admin** dengan username dan password.
- **Dashboard penjualan:** total penjualan, pesanan aktif, pesanan menunggu pembayaran, stok menipis, grafik 7 hari terakhir, dan **Produk Terlaris**.
- **Manajemen produk (CRUD):** nama, kategori, harga (Rp), stok, berat (gram), ikon/emoji, dan deskripsi.
- **Manajemen pesanan:** filter status, ubah status (Menunggu Pembayaran, Diproses, Dikirim, Selesai, Dibatalkan), isi **nomor resi**, dan lihat bukti pembayaran.
- **Promo & Kupon:** buat, aktif/nonaktifkan, dan hapus kupon.
- **Reset Semua Data Demo** untuk mengembalikan data contoh ke kondisi awal.

### Tampilan
- Mobile-first, responsif sampai layar desktop.
- Animasi CSS, navbar yang otomatis tersembunyi saat menggulir ke bawah, dan dukungan *reduced motion*.

---

## 📄 Halaman

Situs memakai *hash routing* sehingga berjalan di hosting statis (Netlify, GitHub Pages) tanpa pengaturan tambahan.

| Halaman | Alamat | Keterangan |
|---|---|---|
| Produk | `#/` | Beranda dan katalog produk |
| Detail Produk | `#/produk/<id>` | Pop-up detail produk |
| Keranjang | `#/keranjang` | Membuka keranjang geser |
| Checkout | `#/checkout` | Checkout 3 langkah (wajib masuk) |
| Pesanan Berhasil | `#/selesai/<invoice>` | Instruksi pembayaran setelah pesanan dibuat |
| Pesanan Saya | `#/pesanan` | Riwayat dan pelacakan pesanan |
| Admin | `#/admin` | Login dan panel pengelolaan toko |

---

## 💳 Pembayaran

| Metode | Keterangan |
|---|---|
| Transfer Bank | Transfer ke rekening contoh, lalu tandai sudah bayar (bukti opsional) |
| QRIS | Kode QR contoh untuk demo, bukan untuk pembayaran sungguhan |
| COD | Bayar di tempat saat barang diterima atau diambil |

Voucher demo: `UMKM10` (diskon 10%, min. belanja Rp 50.000) dan `HEMAT5K` (potongan Rp 5.000, min. belanja Rp 30.000).

---

## 🔑 Akun Demo

| Peran | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Pembeli | `pembeli` | `pembeli123` |

Akun ini hanya untuk keperluan demo tugas. Jangan dipakai di toko sungguhan.

---

## 🧰 Teknologi

- **HTML, CSS, dan JavaScript** (tanpa framework, tanpa server, tanpa database)
- **Penyimpanan data:** `localStorage` di browser (data demo hanya tersimpan di perangkat masing-masing)
- **Hosting:** Netlify

---

## 🗂️ Struktur Proyek

```
.
├── index.html        # Kerangka halaman
├── css/style.css     # Seluruh gaya tampilan
└── js/
    ├── data.js       # Data awal (produk, akun, kupon, pesanan contoh)
    └── app.js        # Logika aplikasi (routing, keranjang, checkout, admin)
```

---

## 🚀 Cara Menjalankan

Prasyarat: browser modern. Untuk server lokal, Node.js 18+ atau Python 3 (opsional).

1. Clone repositori ini:
   ```bash
   git clone https://github.com/<username-anda>/<nama-repo>.git
   cd <nama-repo>
   ```
2. Buka `index.html` langsung di browser, **atau** jalankan server statis:
   ```bash
   npx serve .
   # atau
   python3 -m http.server 8000
   ```
3. Buka alamat yang tampil di terminal (misalnya `http://localhost:3000`).

### Deploy ke Netlify
1. Masuk ke Netlify, pilih **Add new site > Import an existing project**.
2. Hubungkan repositori GitHub ini.
3. Jika proyek ini berada di dalam folder (misalnya `tugas e commerce`), isi **Base directory** dengan nama folder itu. Biarkan perintah build kosong, lalu klik **Deploy**.

---

## 👥 Tim Pengembang

| No | Nama | NPM |
|---|---|---|
| 1 | Ahya Nur Wahyudin | 202343500534 |
| 2 | Muhammad Ibnu Alfarizi | 202343500498 |
| 3 | Nicolaus Yulian | 202343500428 |
| 4 | Mochamad Iqbal Kasuma | 202343500504 |
| 5 | Kamilnuri | 202343500456 |
| 6 | Arya Firmansyah | 202343500453 |
| 7 | Ilham Fidhiansyah | 202343500469 |
| 8 | Rian Sunarto Putra | 202343500538 |

---

## 📌 Catatan

- Seluruh data produk, akun, dan pesanan adalah **data demo** untuk keperluan tugas.
- Karena memakai `localStorage`, akun dan pesanan yang dibuat di satu perangkat tidak muncul di perangkat lain.
- Kata sandi demo disimpan apa adanya di browser. Untuk toko sungguhan, gunakan server dan database dengan kata sandi yang di-hash.

---

Hak Cipta © 2026 TokoKita, Tugas E-Commerce.
