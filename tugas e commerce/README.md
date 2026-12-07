# TokoKita — Website E-Commerce Sederhana

Website toko online produk UMKM berbasis **HTML, CSS, dan JavaScript** (tanpa backend).
Data produk, keranjang, dan pesanan disimpan di **localStorage** browser.

## Fitur

| Fitur | Keterangan | Halaman |
|---|---|---|
| Produk | Katalog, filter kategori, pencarian, stok | `index.html` |
| Penjualan | Keranjang, checkout, riwayat pesanan | `keranjang.html`, `checkout.html`, `pesanan.html` |
| Pembayaran | Transfer Virtual Account, QRIS/E-Wallet, COD (simulasi) | `checkout.html`, `pesanan.html` |
| Ekspedisi (opsional) | JNE, J&T, SiCepat, ambil di toko — ongkir dihitung dari berat | `checkout.html` |
| Admin | Login, dashboard, tambah/edit/hapus produk, ubah status pesanan, input resi | `admin.html` |

Login admin (demo): **admin / admin123**

## Teknis

- **Mobile-first UI** — CSS ditulis untuk layar HP dulu, lalu `@media (min-width: ...)` untuk tablet & desktop. Di HP ada navigasi bawah, di desktop navigasi atas.
- **GitHub** — kode disimpan di repository GitHub.
- **Netlify** — website di-hosting gratis di Netlify (file `netlify.toml` sudah disiapkan).
- **YouTube** — video demo penggunaan website.

## Alur Penggunaan

1. Pembeli pilih produk → **+ Keranjang**
2. Buka **Keranjang** → atur jumlah → **Lanjut ke Checkout**
3. Isi data penerima, pilih **ekspedisi** dan **metode pembayaran** → **Buat Pesanan**
4. Di **Pesanan Saya** muncul nomor VA / QRIS → klik **Saya Sudah Bayar**
5. Admin login → tab **Penjualan** → ubah status: Diproses → Dikirim (isi resi) → Selesai
6. Dashboard admin menampilkan pendapatan & produk terlaris

## Struktur Folder

```
├── index.html        # katalog produk
├── keranjang.html    # keranjang belanja
├── checkout.html     # data penerima, ekspedisi, pembayaran
├── pesanan.html      # riwayat & instruksi pembayaran
├── admin.html        # panel admin
├── css/style.css     # gaya mobile-first
├── js/store.js       # data & fungsi bersama (localStorage)
├── js/produk.js      # logika katalog
├── js/checkout.js    # logika checkout
├── js/admin.js       # logika admin
└── netlify.toml      # konfigurasi Netlify
```

## Cara Deploy ke Netlify

1. Push folder ini ke GitHub.
2. Login ke [netlify.com](https://netlify.com) → **Add new site → Import an existing project** → pilih GitHub → pilih repository.
3. Jika folder ini berada di dalam repository lain, isi **Base directory** dengan nama folder ini. Build command dikosongkan.
4. Klik **Deploy** → website mendapat link `https://nama-situs.netlify.app`.

Cara cepat lain: buka [app.netlify.com/drop](https://app.netlify.com/drop) lalu drag & drop folder ini.

## Catatan

Ini adalah proyek tugas/demo: pembayaran hanya simulasi dan login admin tidak aman untuk produksi
(tidak ada server/database). Data tersimpan per-browser, jadi pesanan yang dibuat di HP tidak terlihat di laptop.

## Link

- Website: _(isi link Netlify)_
- Video demo YouTube: _(isi link YouTube)_
