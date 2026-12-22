/* TokoKita - data awal (demo). Semua data tersimpan di browser (localStorage). */
window.TK = window.TK || {};

TK.SEED = {
  version: 1,
  products: [
    { id: 'p1', nama: 'Keripik Tempe Renyah', kategori: 'Makanan', harga: 18000, stok: 40, berat: 200, ikon: '🍟', terjual: 52,
      deskripsi: 'Keripik tempe tipis, gurih, dan renyah. Dibuat dari kedelai pilihan oleh pelaku UMKM lokal.' },
    { id: 'p2', nama: 'Sambal Roa Botol', kategori: 'Makanan', harga: 35000, stok: 25, berat: 250, ikon: '🌶️', terjual: 38,
      deskripsi: 'Sambal roa khas Manado yang pedas dan gurih. Pas untuk teman nasi hangat.' },
    { id: 'p3', nama: 'Nastar Premium Toples', kategori: 'Makanan', harga: 65000, stok: 18, berat: 500, ikon: '🍪', terjual: 44,
      deskripsi: 'Nastar lembut dengan selai nanas asli. Cocok untuk hampers dan hidangan keluarga.' },
    { id: 'p4', nama: 'Dodol Garut Rasa Durian', kategori: 'Makanan', harga: 25000, stok: 30, berat: 300, ikon: '🍬', terjual: 21,
      deskripsi: 'Dodol legit dengan aroma durian yang kuat. Oleh-oleh khas yang selalu dicari.' },
    { id: 'p5', nama: 'Kopi Arabika Gayo 200g', kategori: 'Minuman', harga: 60000, stok: 22, berat: 200, ikon: '☕', terjual: 67,
      deskripsi: 'Biji kopi arabika Gayo sangrai medium. Aroma harum dengan rasa seimbang.' },
    { id: 'p6', nama: 'Teh Rosella Kering', kategori: 'Minuman', harga: 22000, stok: 35, berat: 100, ikon: '🍵', terjual: 29,
      deskripsi: 'Bunga rosella kering untuk diseduh. Segar, asam manis, tanpa pewarna.' },
    { id: 'p7', nama: 'Jahe Merah Instan', kategori: 'Minuman', harga: 20000, stok: 3, berat: 150, ikon: '🥤', terjual: 33,
      deskripsi: 'Minuman jahe merah instan yang menghangatkan badan. Tinggal seduh.' },
    { id: 'p8', nama: 'Tas Anyaman Pandan', kategori: 'Kerajinan', harga: 85000, stok: 12, berat: 600, ikon: '👜', terjual: 17,
      deskripsi: 'Tas anyaman pandan buatan tangan pengrajin. Ringan, kuat, dan tampil unik.' },
    { id: 'p9', nama: 'Gantungan Kunci Rotan', kategori: 'Kerajinan', harga: 12000, stok: 60, berat: 50, ikon: '🔑', terjual: 25,
      deskripsi: 'Gantungan kunci rotan mungil. Cocok untuk suvenir dan kado kecil.' },
    { id: 'p10', nama: 'Lilin Aromaterapi Kelapa', kategori: 'Kerajinan', harga: 45000, stok: 0, berat: 300, ikon: '🕯️', terjual: 14,
      deskripsi: 'Lilin aromaterapi dari minyak kelapa dengan wangi lembut yang menenangkan.' },
    { id: 'p11', nama: 'Syal Batik Cap', kategori: 'Fashion', harga: 75000, stok: 15, berat: 250, ikon: '🧣', terjual: 19,
      deskripsi: 'Syal batik cap dengan motif tradisional. Bahan adem dan nyaman dipakai.' },
    { id: 'p12', nama: 'Tote Bag Kanvas Sablon', kategori: 'Fashion', harga: 55000, stok: 28, berat: 350, ikon: '🛍️', terjual: 23,
      deskripsi: 'Tote bag kanvas tebal dengan sablon desain lokal. Muat laptop dan buku.' },
    { id: 'p13', nama: 'Sabun Kelapa Alami', kategori: 'Kecantikan', harga: 15000, stok: 45, berat: 100, ikon: '🧼', terjual: 31,
      deskripsi: 'Sabun batang dari minyak kelapa murni. Lembut untuk kulit sehari-hari.' },
    { id: 'p14', nama: 'Lulur Kopi Tubuh', kategori: 'Kecantikan', harga: 28000, stok: 20, berat: 200, ikon: '🧴', terjual: 16,
      deskripsi: 'Lulur kopi untuk mengangkat sel kulit mati. Wangi segar dan menyegarkan.' }
  ],
  users: [
    { id: 'u1', nama: 'Admin TokoKita', username: 'admin', password: 'admin123', role: 'admin', telp: '' },
    { id: 'u2', nama: 'Pembeli Demo', username: 'pembeli', password: 'pembeli123', role: 'buyer', telp: '081234567890' }
  ],
  coupons: [
    { kode: 'UMKM10', tipe: 'persen', nilai: 10, minBelanja: 50000, aktif: true, kuota: 0, dipakai: 0 },
    { kode: 'HEMAT5K', tipe: 'nominal', nilai: 5000, minBelanja: 30000, aktif: true, kuota: 0, dipakai: 0 },
    { kode: 'LEBARAN', tipe: 'persen', nilai: 20, minBelanja: 100000, aktif: false, kuota: 0, dipakai: 0 }
  ]
};

/* Ongkir demo: tarif per kg (dibulatkan ke atas), minimal 1 kg. Ambil di toko gratis. */
TK.KURIR = {
  jne: { nama: 'JNE', tarif: 10000 },
  jnt: { nama: 'J&T Express', tarif: 11000 },
  sicepat: { nama: 'SiCepat', tarif: 9000 },
  ambil: { nama: 'Ambil di Toko', tarif: 0 }
};
TK.ongkir = function (kurir, beratGram) {
  var k = TK.KURIR[kurir];
  if (!k || kurir === 'ambil') return 0;
  return k.tarif * Math.max(1, Math.ceil(beratGram / 1000));
};

/* Nomor invoice: INV-YYYYMMDD-NNNN */
TK.makeInvoice = function (date, used) {
  var d = date || new Date();
  var p = function (n) { return String(n).padStart(2, '0'); };
  var base = 'INV-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-';
  var inv;
  do {
    inv = base + String(Math.floor(1000 + Math.random() * 9000));
  } while (used && used.indexOf(inv) !== -1);
  return inv;
};

/* Pesanan contoh agar dashboard admin dan riwayat pembeli tidak kosong. */
TK.seedOrders = function (products) {
  var byId = {};
  products.forEach(function (p) { byId[p.id] = p; });
  // [hariLalu, jam, [[idProduk, qty]...], kurir, metode, status, nama, kota, userId]
  var defs = [
    [6, 10, [['p1', 2], ['p5', 1]], 'jne', 'transfer', 'selesai', 'Rina Marlina', 'Bekasi', 'seed'],
    [5, 14, [['p3', 1], ['p13', 3]], 'sicepat', 'qris', 'selesai', 'Budi Santoso', 'Jakarta Timur', 'seed'],
    [4, 9, [['p8', 1]], 'jne', 'transfer', 'selesai', 'Siti Aminah', 'Depok', 'u2'],
    [3, 16, [['p5', 2], ['p6', 2]], 'ambil', 'cod', 'selesai', 'Dimas Pratama', 'Bekasi', 'seed'],
    [2, 11, [['p11', 1], ['p12', 1]], 'sicepat', 'qris', 'dikirim', 'Lina Wati', 'Bogor', 'seed'],
    [2, 19, [['p2', 2], ['p1', 3]], 'jne', 'transfer', 'dikirim', 'Pembeli Demo', 'Bekasi', 'u2'],
    [1, 13, [['p7', 2], ['p4', 2]], 'ambil', 'cod', 'diproses', 'Agus Salim', 'Bekasi', 'seed'],
    [0, 8, [['p14', 2], ['p9', 4]], 'jne', 'transfer', 'menunggu_pembayaran', 'Maya Sari', 'Tangerang', 'seed']
  ];
  var used = [];
  return defs.map(function (d, i) {
    var when = new Date();
    when.setDate(when.getDate() - d[0]);
    when.setHours(d[1], 15, 0, 0);
    if (when > new Date()) when = new Date(Date.now() - 3600 * 1000);
    var items = d[2].map(function (x) {
      var p = byId[x[0]];
      return { id: p.id, nama: p.nama, ikon: p.ikon, harga: p.harga, qty: x[1], berat: p.berat };
    });
    var sub = items.reduce(function (a, c) { return a + c.harga * c.qty; }, 0);
    var berat = items.reduce(function (a, c) { return a + c.berat * c.qty; }, 0);
    var ongkir = TK.ongkir(d[3], berat);
    var inv = TK.makeInvoice(when, used);
    used.push(inv);
    var iso = when.toISOString();
    var status = d[5];
    var hist = [{ status: status === 'menunggu_pembayaran' || d[4] !== 'cod' ? 'menunggu_pembayaran' : 'diproses', waktu: iso }];
    var order = {
      id: 'o' + (i + 1), invoice: inv, userId: d[8], nama: d[6], telp: '08123456789' + i, alamat: 'Jl. Contoh No. ' + (i + 3),
      kota: d[7], kodepos: '17' + (100 + i * 7), kurir: d[3], ongkir: ongkir, metode: d[4], kupon: null, diskon: 0,
      subtotal: sub, total: sub + ongkir, status: status, resi: null, sudahBayar: status !== 'menunggu_pembayaran',
      bukti: null, items: items, dibuat: iso, riwayat: hist
    };
    if (status === 'dikirim' || status === 'selesai') {
      if (d[3] !== 'ambil') order.resi = (d[3] === 'jne' ? 'JNE' : 'SCP') + '00' + (84710 + i * 37);
    }
    var steps = ['diproses', 'dikirim', 'selesai'];
    var stIdx = steps.indexOf(status);
    for (var s = 0; s <= stIdx; s++) {
      if (hist[hist.length - 1].status !== steps[s]) {
        hist.push({ status: steps[s], waktu: new Date(when.getTime() + (s + 1) * 4 * 3600 * 1000).toISOString() });
      }
    }
    return order;
  });
};
