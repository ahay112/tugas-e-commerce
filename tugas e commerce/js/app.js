/* TokoKita - aplikasi utama (HTML, CSS, JavaScript statis). Data demo disimpan di localStorage. */
(function () {
  'use strict';
  var TK = window.TK;
  var KEY = 'tokokita_demo_v1';
  var TEAM = ['Ahya Nur Wahyudin', 'Muhammad Ibnu Alfarizi', 'Nicolaus Yulian', 'Mochamad Iqbal Kasuma',
    'Kamilnuri', 'Arya Firmansyah', 'Ilham Fidhiansyah', 'Rian Sunarto Putra'];
  var TOKO_ALAMAT = 'Toko TokoKita, Jl. Raya UMKM No. 8, Bekasi (alamat contoh)';
  var REKENING = 'Bank Demo 0000 1234 5678 a.n. TokoKita (rekening contoh)';

  /* ---------------------------------------------------------- util */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rp = function (n) { return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID'); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var uid = function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var fmtDate = function (iso) {
    return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  var dayKey = function (d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };

  /* ---------------------------------------------------------- state */
  function fresh() {
    var d = JSON.parse(JSON.stringify(TK.SEED));
    d.orders = TK.seedOrders(d.products);
    d.cart = [];
    d.userId = null;
    return d;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.version === TK.SEED.version && o.products && o.orders) return o;
      }
    } catch (e) { /* abaikan, pakai data baru */ }
    return fresh();
  }
  var S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('Penyimpanan browser penuh atau diblokir.', 'bad'); }
  }
  function defaultCO() {
    return { step: 1, nama: '', telp: '', alamat: '', kota: '', kodepos: '', kurir: 'jne', metode: 'transfer',
      kuponInput: '', kupon: null, kuponMsg: null, errors: {}, pref: false };
  }
  var V = { cat: 'Semua', q: '', sort: 'terlaris', cartOpen: false, afterLogin: null, adminTab: 'dashboard',
    orderFilter: 'semua', co: defaultCO(), authTab: 'masuk', authMsg: '', lastRoute: null };

  var user = function () { return S.users.filter(function (u) { return u.id === S.userId; })[0] || null; };
  var prod = function (id) { return S.products.filter(function (p) { return p.id === id; })[0] || null; };

  var STATUS = {
    menunggu_pembayaran: { t: 'Menunggu Pembayaran', c: 'warn' },
    diproses: { t: 'Diproses', c: 'info' },
    dikirim: { t: 'Dikirim', c: 'teal' },
    selesai: { t: 'Selesai', c: 'ok' },
    dibatalkan: { t: 'Dibatalkan', c: 'bad' }
  };
  function statusLabel(o) {
    if (o.status === 'dikirim' && o.kurir === 'ambil') return 'Siap Diambil';
    return STATUS[o.status].t;
  }
  var METODE = { transfer: 'Transfer Bank', qris: 'QRIS', cod: 'COD (Bayar di Tempat)' };

  /* ---------------------------------------------------------- keranjang */
  function cartItems() {
    return S.cart.map(function (c) { var p = prod(c.id); return p ? { id: c.id, qty: c.qty, p: p } : null; })
      .filter(Boolean);
  }
  var cartCount = function () { return cartItems().reduce(function (a, c) { return a + c.qty; }, 0); };
  var cartSub = function () { return cartItems().reduce(function (a, c) { return a + c.p.harga * c.qty; }, 0); };
  var cartBerat = function () { return cartItems().reduce(function (a, c) { return a + c.p.berat * c.qty; }, 0); };

  function snapshotCart() { return JSON.stringify(S.cart); }
  function restoreCart(snap) { S.cart = JSON.parse(snap); save(); renderNav(); renderCart(); refreshIfCart(); }
  function refreshIfCart() { var n = route().name; if (n === 'checkout') render(true); }

  function addToCart(id, qty) {
    qty = qty || 1;
    var p = prod(id);
    if (!p) return;
    if (p.stok < 1) { toast('Maaf, stok ' + p.nama + ' habis.', 'bad'); return; }
    var it = S.cart.filter(function (c) { return c.id === id; })[0];
    var cur = it ? it.qty : 0;
    if (cur + qty > p.stok) { toast('Stok ' + p.nama + ' hanya ' + p.stok + '.', 'bad'); return; }
    var snap = snapshotCart();
    if (it) it.qty += qty; else S.cart.push({ id: id, qty: qty });
    save(); renderNav(); renderCart(); bumpCart();
    toast(p.ikon + ' ' + p.nama + ' masuk keranjang', { undo: function () { restoreCart(snap); } });
  }
  function changeQty(id, d) {
    var it = S.cart.filter(function (c) { return c.id === id; })[0];
    var p = prod(id);
    if (!it || !p) return;
    var n = it.qty + d;
    if (n < 1) { removeFromCart(id); return; }
    if (n > p.stok) { toast('Stok ' + p.nama + ' hanya ' + p.stok + '.', 'bad'); return; }
    it.qty = n; save(); renderNav(); renderCart(); refreshIfCart();
  }
  function removeFromCart(id) {
    var p = prod(id);
    var snap = snapshotCart();
    S.cart = S.cart.filter(function (c) { return c.id !== id; });
    save(); renderNav(); renderCart(); refreshIfCart();
    toast((p ? p.nama : 'Produk') + ' dihapus dari keranjang', { undo: function () { restoreCart(snap); } });
  }
  function bumpCart() {
    var b = $('#nav .cart-btn');
    if (!b) return;
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }

  /* ---------------------------------------------------------- toast & modal */
  var undos = {};
  function toast(msg, opt) {
    opt = typeof opt === 'string' ? { type: opt } : (opt || {});
    var id = 't' + Math.random().toString(36).slice(2, 8);
    var el = document.createElement('div');
    el.className = 'toast ' + (opt.type || 'ok');
    el.id = id;
    el.setAttribute('role', 'status');
    el.innerHTML = '<span>' + esc(msg) + '</span>' +
      (opt.undo ? '<button type="button" data-act="undo" data-tid="' + id + '">Urungkan</button>' : '');
    if (opt.undo) undos[id] = opt.undo;
    var box = $('#toasts');
    while (box.children.length >= 3) dismiss(box.children[0].id, true);
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    setTimeout(function () { dismiss(id); }, opt.undo ? 5500 : 3200);
  }
  function dismiss(id, instant) {
    var el = document.getElementById(id);
    delete undos[id];
    if (!el) return;
    if (instant) { if (el.parentNode) el.parentNode.removeChild(el); return; }
    el.classList.remove('in');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
  }

  var lastFocus = null;
  function openModal(html, cls) {
    lastFocus = document.activeElement;
    var root = $('#modal-root');
    root.innerHTML = '<div class="ov" data-act="ov"><div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div></div>';
    requestAnimationFrame(function () { if (root.firstChild) root.firstChild.classList.add('in'); });
    document.body.classList.add('noscroll');
    var f = root.querySelector('input:not([type=hidden]),select,textarea');
    if (f && window.innerWidth > 700) f.focus();
  }
  function closeModal(silent) {
    $('#modal-root').innerHTML = '';
    if (!V.cartOpen) document.body.classList.remove('noscroll');
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) lastFocus.focus();
    if (!silent && route().name === 'produk') location.hash = '#/';
  }
  function modalOpen() { return !!$('#modal-root').firstChild; }

  /* ---------------------------------------------------------- router */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    return { name: parts[0] || 'home', arg: decodeURIComponent(parts.slice(1).join('/')) };
  }

  /* ---------------------------------------------------------- navbar, drawer, footer */
  function renderNav() {
    var u = user();
    var r = route().name;
    if (r === 'produk' || r === 'keranjang') r = 'home';
    var link = function (href, label, key) {
      return '<a href="' + href + '" class="' + (r === key ? 'on' : '') + '"' + (r === key ? ' aria-current="page"' : '') + '>' + label + '</a>';
    };
    var n = cartCount();
    $('#nav').innerHTML =
      '<div class="nav-in wrap">' +
      '<a class="brand" href="#/" aria-label="TokoKita, ke beranda"><span class="logo">🛍️</span><span>Toko<b>Kita</b></span></a>' +
      '<div class="nav-act">' +
      '<button type="button" class="icon-btn cart-btn" data-act="open-cart" aria-label="Buka keranjang, ' + n + ' item">🛒' +
      (n ? '<span class="badge-n">' + n + '</span>' : '') + '</button>' +
      (u ? '<span class="av" aria-hidden="true">' + esc(u.nama.charAt(0).toUpperCase()) + '</span><span class="uname">' + esc(u.nama.split(' ')[0]) + '</span>' +
        '<button type="button" class="btn ghost sm" data-act="logout">Keluar</button>'
        : '<button type="button" class="btn sm" data-act="open-auth">Masuk</button>') +
      '</div></div>' +
      '<nav class="subnav wrap" aria-label="Menu utama">' +
      link('#/', '🏠 Produk', 'home') + link('#/pesanan', '📦 Pesanan Saya', 'pesanan') +
      (u && u.role === 'admin' ? link('#/admin', '⚙️ Admin', 'admin') : '') + '</nav>';
  }

  function initDrawer() {
    $('#drawer-wrap').innerHTML =
      '<div class="drawer-ov" id="drawer-ov" data-act="close-cart"></div>' +
      '<aside class="drawer" id="drawer" aria-label="Keranjang belanja" aria-hidden="true">' +
      '<div class="drawer-h" id="drawer-h"></div><div class="drawer-b" id="drawer-b"></div><div class="drawer-f" id="drawer-f"></div></aside>';
    $('#drawer').inert = true;
  }
  function renderCart() {
    var items = cartItems();
    $('#drawer-h').innerHTML = '<h2>🛒 Keranjang <span class="muted">(' + cartCount() + ')</span></h2>' +
      '<button type="button" class="x" data-act="close-cart" aria-label="Tutup keranjang">✕</button>';
    if (!items.length) {
      $('#drawer-b').innerHTML = '<div class="empty"><div class="big">🛒</div><p>Keranjang masih kosong</p>' +
        '<small>Pilih produk UMKM favoritmu dulu, ya.</small><a class="btn" href="#/" data-act="close-cart">Mulai Belanja</a></div>';
      $('#drawer-f').innerHTML = '';
      return;
    }
    $('#drawer-b').innerHTML = items.map(function (c) {
      return '<div class="citem"><div class="cem">' + esc(c.p.ikon) + '</div><div class="cinfo"><b>' + esc(c.p.nama) + '</b>' +
        '<span>' + rp(c.p.harga) + '</span>' +
        '<div class="qty" role="group" aria-label="Jumlah ' + esc(c.p.nama) + '">' +
        '<button type="button" data-act="qty" data-id="' + c.id + '" data-d="-1" aria-label="Kurangi">−</button><output>' + c.qty + '</output>' +
        '<button type="button" data-act="qty" data-id="' + c.id + '" data-d="1" aria-label="Tambah">+</button></div></div>' +
        '<div class="cside"><b>' + rp(c.p.harga * c.qty) + '</b>' +
        '<button type="button" class="link bad" data-act="rm" data-id="' + c.id + '" aria-label="Hapus ' + esc(c.p.nama) + '">Hapus</button></div></div>';
    }).join('');
    $('#drawer-f').innerHTML = '<div class="row"><span>Subtotal</span><b>' + rp(cartSub()) + '</b></div>' +
      '<small class="muted">Ongkir dan voucher dihitung saat checkout.</small>' +
      '<button type="button" class="btn block" data-act="go-checkout">Checkout</button>';
  }
  function openCart() {
    V.cartOpen = true;
    $('#toasts').innerHTML = '';
    renderCart();
    $('#drawer-ov').classList.add('open');
    var d = $('#drawer');
    d.classList.add('open'); d.inert = false; d.setAttribute('aria-hidden', 'false');
    document.body.classList.add('noscroll');
  }
  function closeCart() {
    V.cartOpen = false;
    $('#drawer-ov').classList.remove('open');
    var d = $('#drawer');
    d.classList.remove('open'); d.inert = true; d.setAttribute('aria-hidden', 'true');
    if (!modalOpen()) document.body.classList.remove('noscroll');
    if (route().name === 'keranjang') location.hash = '#/';
  }

  function renderFoot() {
    $('#foot').innerHTML = '<div class="wrap foot-in">' +
      '<div><div class="brand"><span class="logo">🛍️</span><span>Toko<b>Kita</b></span></div>' +
      '<p>Belanja produk UMKM pilihan dengan pembayaran Transfer, QRIS, atau COD. Gratis ongkir untuk ambil di toko.</p>' +
      '<p><a href="#/admin" class="link">Login Admin</a></p></div>' +
      '<div><h4>Tim Pengembang</h4><ul class="team">' + TEAM.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="copy">© 2026 TokoKita · Tugas E-Commerce. Seluruh data adalah data demo.</div>';
  }

  /* ---------------------------------------------------------- beranda */
  function gridHtml() {
    var q = V.q.trim().toLowerCase();
    var list = S.products.filter(function (p) {
      var okCat = V.cat === 'Semua' || p.kategori === V.cat;
      var okQ = !q || (p.nama + ' ' + p.kategori + ' ' + p.deskripsi).toLowerCase().indexOf(q) !== -1;
      return okCat && okQ;
    });
    var sorters = {
      terlaris: function (a, b) { return (b.terjual || 0) - (a.terjual || 0); },
      murah: function (a, b) { return a.harga - b.harga; },
      mahal: function (a, b) { return b.harga - a.harga; },
      nama: function (a, b) { return a.nama.localeCompare(b.nama, 'id'); }
    };
    list.sort(sorters[V.sort] || sorters.terlaris);
    if (!list.length) {
      return '<div class="empty wide"><div class="big">🔍</div><p>Produk tidak ditemukan</p><small>Coba kata kunci atau kategori lain.</small></div>';
    }
    return list.map(function (p) {
      var badge = p.stok === 0 ? '<span class="tag bad">Stok habis</span>' : (p.stok <= 5 ? '<span class="tag warn">Sisa ' + p.stok + '</span>' : '');
      return '<article class="pcard"><button type="button" class="pimg" data-act="detail" data-id="' + p.id + '" aria-label="Lihat detail ' + esc(p.nama) + '">' +
        '<span class="emo">' + esc(p.ikon) + '</span>' + badge + '</button>' +
        '<div class="pbody"><small class="cat">' + esc(p.kategori) + '</small><h3>' + esc(p.nama) + '</h3>' +
        '<div class="price">' + rp(p.harga) + '</div><small class="muted">Terjual ' + (p.terjual || 0) + '</small>' +
        '<button type="button" class="btn sm block" data-act="add" data-id="' + p.id + '"' + (p.stok === 0 ? ' disabled' : '') + '>+ Keranjang</button></div></article>';
    }).join('');
  }

  function viewHome() {
    var cats = ['Semua'];
    S.products.forEach(function (p) { if (cats.indexOf(p.kategori) === -1) cats.push(p.kategori); });
    return '<section class="hero"><div class="wrap hero-in"><div>' +
      '<h1>Produk UMKM Pilihan</h1>' +
      '<p>Belanja produk lokal langsung dari pelaku UMKM. Bayar mudah dengan Transfer, QRIS, atau COD, dan gratis ongkir kalau ambil di toko.</p>' +
      '<a class="btn lg" href="#katalog" data-act="scroll-katalog">Belanja Sekarang</a></div>' +
      '<div class="hero-art" aria-hidden="true"><span>🍟</span><span>☕</span><span>👜</span><span>🧼</span></div></div></section>' +
      '<section class="wrap perks" aria-label="Keunggulan"><div><span aria-hidden="true">✅</span><b>Produk lokal</b><small>Dari UMKM pilihan</small></div>' +
      '<div><span aria-hidden="true">💳</span><b>Transfer · QRIS · COD</b><small>Bayar sesuai kenyamananmu</small></div>' +
      '<div><span aria-hidden="true">🏪</span><b>Gratis ongkir</b><small>Untuk ambil di toko</small></div></section>' +
      '<section class="wrap" id="katalog"><div class="filters">' +
      '<label class="search"><span class="sr">Cari produk</span><span aria-hidden="true">🔍</span>' +
      '<input id="q" type="search" placeholder="Cari produk UMKM..." value="' + esc(V.q) + '" autocomplete="off"></label>' +
      '<label class="sortsel"><span class="sr">Urutkan</span><select id="sort">' +
      [['terlaris', 'Terlaris'], ['murah', 'Harga terendah'], ['mahal', 'Harga tertinggi'], ['nama', 'Nama A-Z']].map(function (o) {
        return '<option value="' + o[0] + '"' + (V.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select></label></div>' +
      '<div class="chips" role="group" aria-label="Kategori">' + cats.map(function (c) {
        return '<button type="button" class="chip' + (V.cat === c ? ' on' : '') + '" data-act="cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div>' +
      '<div id="grid" class="grid">' + gridHtml() + '</div></section>';
  }

  function openDetail(id) {
    var p = prod(id);
    if (!p) { location.hash = '#/'; return; }
    openModal('<button type="button" class="x" data-act="modal-close" aria-label="Tutup">✕</button>' +
      '<div class="detail"><div class="dimg">' + esc(p.ikon) + '</div><div><small class="cat">' + esc(p.kategori) + '</small>' +
      '<h2>' + esc(p.nama) + '</h2><div class="price lg">' + rp(p.harga) + '</div>' +
      '<p>' + esc(p.deskripsi) + '</p><ul class="meta"><li>Stok: <b>' + (p.stok ? p.stok : 'Habis') + '</b></li><li>Berat: <b>' + p.berat + ' g</b></li><li>Terjual: <b>' + (p.terjual || 0) + '</b></li></ul>' +
      '<button type="button" class="btn block" data-act="add-close" data-id="' + p.id + '"' + (p.stok === 0 ? ' disabled' : '') + '>+ Tambah ke Keranjang</button></div></div>');
  }

  /* ---------------------------------------------------------- auth */
  function authHtml() {
    var t = V.authTab;
    var f = t === 'masuk'
      ? '<form data-form="login" novalidate><label>Username<input name="username" autocomplete="username" required></label>' +
        '<label>Password<input name="password" type="password" autocomplete="current-password" required></label>' +
        '<p class="err" id="auth-err" role="alert"></p><button class="btn block">Masuk</button></form>' +
        '<div class="quick"><small class="muted">Masuk cepat dengan akun demo</small><div>' +
        '<button type="button" class="btn ghost sm" data-act="quick" data-u="pembeli">🛒 Pembeli</button>' +
        '<button type="button" class="btn ghost sm" data-act="quick" data-u="admin">⚙️ Admin</button></div></div>'
      : '<form data-form="register" novalidate><label>Nama lengkap<input name="nama" autocomplete="name" required></label>' +
        '<label>Username<input name="username" autocomplete="username" required></label>' +
        '<label>No. telepon<input name="telp" type="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" required></label>' +
        '<label>Password (min. 6 karakter)<input name="password" type="password" autocomplete="new-password" required></label>' +
        '<p class="err" id="auth-err" role="alert"></p><button class="btn block">Daftar</button></form>';
    return '<button type="button" class="x" data-act="modal-close" aria-label="Tutup">✕</button>' +
      '<h2>' + (t === 'masuk' ? 'Masuk ke TokoKita' : 'Daftar Akun Baru') + '</h2>' +
      (V.authMsg ? '<p class="note">' + esc(V.authMsg) + '</p>' : '') +
      '<div class="tabs" role="tablist"><button type="button" role="tab" class="tab' + (t === 'masuk' ? ' on' : '') + '" data-act="auth-tab" data-tab="masuk">Masuk</button>' +
      '<button type="button" role="tab" class="tab' + (t === 'daftar' ? ' on' : '') + '" data-act="auth-tab" data-tab="daftar">Daftar</button></div>' + f;
  }
  function openAuth(tab, msg, after) {
    V.authTab = tab || 'masuk';
    V.authMsg = msg || '';
    if (after !== undefined) V.afterLogin = after;
    openModal(authHtml());
  }
  function doLogin(u) {
    S.userId = u.id; save();
    closeModal(true);
    renderNav();
    toast('Selamat datang, ' + u.nama + '!');
    var next = V.afterLogin; V.afterLogin = null;
    if (next) { if (location.hash === next) render(true); else location.hash = next; }
    else render(true);
  }
  function validTelp(t) { return /^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(String(t).replace(/[\s-]/g, '')); }

  /* ---------------------------------------------------------- checkout */
  function couponCheck(kode, sub) {
    var k = S.coupons.filter(function (c) { return c.kode.toLowerCase() === String(kode).trim().toLowerCase(); })[0];
    if (!k) return { err: 'Kode voucher tidak ditemukan.' };
    if (!k.aktif) return { err: 'Voucher ini sedang tidak aktif.' };
    if (sub < k.minBelanja) return { err: 'Minimal belanja ' + rp(k.minBelanja) + ' untuk voucher ' + k.kode + '.' };
    if (k.kuota && k.dipakai >= k.kuota) return { err: 'Kuota voucher sudah habis.' };
    var val = k.tipe === 'persen' ? Math.floor(sub * k.nilai / 100) : Math.min(k.nilai, sub);
    return { k: k, val: val };
  }
  function calc() {
    var sub = cartSub();
    var ongkir = TK.ongkir(V.co.kurir, cartBerat());
    var diskon = 0;
    if (V.co.kupon) {
      var r = couponCheck(V.co.kupon, sub);
      if (r.err) { V.co.kupon = null; V.co.kuponMsg = { ok: false, msg: r.err }; } else diskon = r.val;
    }
    return { sub: sub, ongkir: ongkir, diskon: diskon, total: Math.max(0, sub + ongkir - diskon) };
  }
  function fld(label, name, val, o) {
    o = o || {};
    var err = V.co.errors[name];
    var input = o.area
      ? '<textarea name="' + name + '" data-co="' + name + '" rows="3" autocomplete="' + (o.ac || 'off') + '">' + esc(val) + '</textarea>'
      : '<input name="' + name + '" data-co="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(val) + '" autocomplete="' + (o.ac || 'off') + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>';
    return '<label class="' + (err ? 'bad' : '') + '">' + label + input + (err ? '<small class="err">' + esc(err) + '</small>' : '') + '</label>';
  }
  function stepper(step) {
    var s = ['Alamat Pengiriman', 'Pembayaran & Voucher', 'Konfirmasi'];
    return '<ol class="stepper" aria-label="Langkah checkout">' + s.map(function (t, i) {
      var cls = i + 1 < step ? 'done' : (i + 1 === step ? 'now' : '');
      return '<li class="' + cls + '"' + (i + 1 === step ? ' aria-current="step"' : '') + '><span>' + (i + 1 < step ? '✓' : i + 1) + '</span><b>' + t + '</b></li>';
    }).join('') + '</ol>';
  }
  function summary(t) {
    var items = cartItems();
    return '<div class="panel sum"><h2>Ringkasan</h2>' + items.map(function (c) {
      return '<div class="sline"><span>' + esc(c.p.ikon) + ' ' + esc(c.p.nama) + ' <small>×' + c.qty + '</small></span><b>' + rp(c.p.harga * c.qty) + '</b></div>';
    }).join('') +
      '<hr><div class="sline"><span>Subtotal</span><b>' + rp(t.sub) + '</b></div>' +
      '<div class="sline"><span>Ongkir (' + esc(TK.KURIR[V.co.kurir].nama) + ')</span><b>' + (t.ongkir ? rp(t.ongkir) : 'Gratis') + '</b></div>' +
      (t.diskon ? '<div class="sline good"><span>Voucher ' + esc(V.co.kupon) + '</span><b>− ' + rp(t.diskon) + '</b></div>' : '') +
      '<div class="sline total"><span>Total</span><b>' + rp(t.total) + '</b></div></div>';
  }
  function emptyCartPanel() {
    return '<section class="wrap narrow"><div class="panel center"><div class="big">🛒</div><h1 class="h1">Keranjang masih kosong</h1>' +
      '<p class="muted">Tambahkan produk dulu sebelum checkout.</p><a class="btn" href="#/">Mulai Belanja</a></div></section>';
  }
  function viewCheckout() {
    var u = user();
    if (!u) {
      return '<section class="wrap narrow"><div class="panel center"><div class="big">🔐</div><h1 class="h1">Masuk dulu, ya</h1>' +
        '<p class="muted">Tamu wajib daftar atau masuk sebelum checkout.</p>' +
        '<button type="button" class="btn" data-act="open-auth" data-after="#/checkout">Masuk / Daftar</button></div></section>';
    }
    if (!cartItems().length) return emptyCartPanel();
    var co = V.co;
    if (!co.pref) { co.nama = co.nama || u.nama; co.telp = co.telp || u.telp || ''; co.pref = true; }
    var t = calc();
    return '<section class="wrap"><h1 class="h1">Checkout</h1>' + stepper(co.step) +
      '<div class="co-grid"><div>' + coStep(t) + '</div><aside>' + summary(t) + '</aside></div></section>';
  }
  function coStep(t) {
    var co = V.co;
    var berat = cartBerat();
    if (co.step === 1) {
      var opts = ['jne', 'jnt', 'sicepat', 'ambil'].map(function (k) {
        var ong = TK.ongkir(k, berat);
        return '<label class="rcard' + (co.kurir === k ? ' on' : '') + '"><input type="radio" name="kurir" value="' + k + '" data-co-radio="kurir"' + (co.kurir === k ? ' checked' : '') + '>' +
          '<span><b>' + (k === 'ambil' ? '🏪 Ambil di Toko' : '🚚 ' + TK.KURIR[k].nama) + '</b><small>' +
          (k === 'ambil' ? 'Gratis ongkir' : 'Ongkir ' + rp(ong) + ' · estimasi ' + ({ jne: '2-3', jnt: '2-4', sicepat: '1-3' }[k]) + ' hari') + '</small></span></label>';
      }).join('');
      return '<form class="panel" data-form="co1" novalidate><h2>1. Alamat Pengiriman</h2>' +
        fld('Nama penerima', 'nama', co.nama, { ac: 'name' }) + fld('No. telepon', 'telp', co.telp, { type: 'tel', ph: '08xxxxxxxxxx', ac: 'tel' }) +
        '<fieldset class="rgroup"><legend>Pengiriman</legend>' + opts + '</fieldset>' +
        (co.kurir === 'ambil'
          ? '<p class="note">Ambil pesananmu di: <b>' + esc(TOKO_ALAMAT) + '</b>. Kami hubungi kamu saat pesanan siap.</p>'
          : fld('Alamat lengkap', 'alamat', co.alamat, { area: 1, ac: 'street-address' }) + '<div class="two">' + fld('Kota/Kabupaten', 'kota', co.kota, { ac: 'address-level2' }) + fld('Kode pos', 'kodepos', co.kodepos, { ac: 'postal-code' }) + '</div>') +
        '<div class="btns"><a class="btn ghost" href="#/">Lanjut Belanja</a><button class="btn">Lanjut ke Pembayaran</button></div></form>';
    }
    if (co.step === 2) {
      var pays = [['transfer', '🏦 Transfer Bank', 'Transfer ke rekening toko, unggah bukti jika perlu.'],
        ['qris', '📱 QRIS', 'Scan dengan aplikasi mobile banking atau e-wallet.'],
        ['cod', '💵 COD', 'Bayar tunai saat pesanan diterima atau diambil.']].map(function (m) {
        return '<label class="rcard' + (co.metode === m[0] ? ' on' : '') + '"><input type="radio" name="metode" value="' + m[0] + '" data-co-radio="metode"' + (co.metode === m[0] ? ' checked' : '') + '>' +
          '<span><b>' + m[1] + '</b><small>' + m[2] + '</small></span></label>';
      }).join('');
      var msg = co.kuponMsg ? '<p class="' + (co.kuponMsg.ok ? 'good' : 'err') + '" role="status">' + esc(co.kuponMsg.msg) + '</p>' : '';
      var hints = S.coupons.filter(function (c) { return c.aktif; }).map(function (c) { return '<code>' + esc(c.kode) + '</code>'; }).join(' ');
      return '<div class="panel"><h2>2. Pembayaran &amp; Voucher</h2><fieldset class="rgroup"><legend>Metode pembayaran</legend>' + pays + '</fieldset>' +
        '<div class="voucher"><label>Kode voucher<div class="inline"><input data-co="kuponInput" value="' + esc(co.kuponInput) + '" placeholder="Masukkan kode" autocomplete="off">' +
        '<button type="button" class="btn ghost" data-act="apply-voucher">Pakai</button></div></label>' + msg +
        (hints ? '<small class="muted">Voucher aktif: ' + hints + '</small>' : '') +
        (co.kupon ? '<button type="button" class="link bad" data-act="remove-voucher">Hapus voucher</button>' : '') + '</div>' +
        '<div class="btns"><button type="button" class="btn ghost" data-act="co-prev">Kembali</button><button type="button" class="btn" data-act="co-next">Lanjut ke Konfirmasi</button></div></div>';
    }
    var alamat = co.kurir === 'ambil' ? TOKO_ALAMAT : esc(co.alamat) + ', ' + esc(co.kota) + ' ' + esc(co.kodepos);
    return '<div class="panel"><h2>3. Konfirmasi Pesanan</h2><dl class="dl">' +
      '<dt>Penerima</dt><dd>' + esc(co.nama) + ' · ' + esc(co.telp) + '</dd>' +
      '<dt>' + (co.kurir === 'ambil' ? 'Ambil di' : 'Alamat') + '</dt><dd>' + (co.kurir === 'ambil' ? esc(alamat) : alamat) + '</dd>' +
      '<dt>Pengiriman</dt><dd>' + esc(TK.KURIR[co.kurir].nama) + '</dd>' +
      '<dt>Pembayaran</dt><dd>' + METODE[co.metode] + '</dd>' +
      '<dt>Voucher</dt><dd>' + (co.kupon ? esc(co.kupon) + ' (− ' + rp(t.diskon) + ')' : 'Tidak dipakai') + '</dd></dl>' +
      '<p class="note">Dengan menekan <b>Buat Pesanan</b>, stok produk akan dikurangi dan nomor invoice dibuat.</p>' +
      '<div class="btns"><button type="button" class="btn ghost" data-act="co-prev">Kembali</button><button type="button" class="btn lg" data-act="place-order">Buat Pesanan</button></div></div>';
  }
  function validateStep1() {
    var co = V.co, e = {};
    if (co.nama.trim().length < 3) e.nama = 'Nama penerima minimal 3 huruf.';
    if (!validTelp(co.telp)) e.telp = 'Nomor telepon tidak valid. Contoh: 081234567890';
    if (co.kurir !== 'ambil') {
      if (co.alamat.trim().length < 10) e.alamat = 'Alamat lengkap minimal 10 karakter.';
      if (!co.kota.trim()) e.kota = 'Kota wajib diisi.';
      if (!/^\d{5}$/.test(co.kodepos.trim())) e.kodepos = 'Kode pos terdiri dari 5 angka.';
    }
    co.errors = e;
    return !Object.keys(e).length;
  }
  function placeOrder() {
    var u = user(), co = V.co, items = cartItems();
    if (!u || !items.length) return;
    for (var i = 0; i < items.length; i++) {
      if (items[i].qty > items[i].p.stok) { toast('Stok ' + items[i].p.nama + ' tinggal ' + items[i].p.stok + '. Perbarui keranjang.', 'bad'); return; }
    }
    var t = calc();
    var kuponKode = null;
    if (co.kupon) {
      var r = couponCheck(co.kupon, t.sub);
      if (r.err) { toast(r.err, 'bad'); co.kupon = null; co.step = 2; render(true); return; }
      kuponKode = r.k.kode; r.k.dipakai = (r.k.dipakai || 0) + 1;
    }
    items.forEach(function (c) { c.p.stok -= c.qty; c.p.terjual = (c.p.terjual || 0) + c.qty; });
    var now = new Date();
    var st = co.metode === 'cod' ? 'diproses' : 'menunggu_pembayaran';
    var order = {
      id: uid('o'), invoice: TK.makeInvoice(now, S.orders.map(function (o) { return o.invoice; })), userId: u.id,
      nama: co.nama.trim(), telp: co.telp.trim(), alamat: co.kurir === 'ambil' ? TOKO_ALAMAT : co.alamat.trim(),
      kota: co.kurir === 'ambil' ? '' : co.kota.trim(), kodepos: co.kurir === 'ambil' ? '' : co.kodepos.trim(),
      kurir: co.kurir, ongkir: t.ongkir, metode: co.metode, kupon: kuponKode, diskon: t.diskon, subtotal: t.sub, total: t.total,
      status: st, resi: null, sudahBayar: false, bukti: null,
      items: items.map(function (c) { return { id: c.p.id, nama: c.p.nama, ikon: c.p.ikon, harga: c.p.harga, qty: c.qty, berat: c.p.berat }; }),
      dibuat: now.toISOString(), riwayat: [{ status: st, waktu: now.toISOString() }]
    };
    S.orders.unshift(order);
    S.cart = [];
    V.co = defaultCO();
    save(); renderNav(); renderCart();
    location.hash = '#/selesai/' + order.invoice;
  }

  function qrSvg(seed) {
    var n = 25, size = 250, cell = size / n, h = 7;
    for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    var rnd = function () { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
    var inF = function (x, y) { return (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8); };
    var out = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (!inF(x, y) && rnd() > 0.52) out += '<rect x="' + (x * cell).toFixed(1) + '" y="' + (y * cell).toFixed(1) + '" width="' + cell.toFixed(1) + '" height="' + cell.toFixed(1) + '"/>';
    }
    var finder = function (ox, oy) {
      return '<rect x="' + ox * cell + '" y="' + oy * cell + '" width="' + 7 * cell + '" height="' + 7 * cell + '"/>' +
        '<rect x="' + (ox + 1) * cell + '" y="' + (oy + 1) * cell + '" width="' + 5 * cell + '" height="' + 5 * cell + '" fill="#fff"/>' +
        '<rect x="' + (ox + 2) * cell + '" y="' + (oy + 2) * cell + '" width="' + 3 * cell + '" height="' + 3 * cell + '"/>';
    };
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Contoh kode QRIS" class="qr"><rect width="' + size + '" height="' + size + '" fill="#fff"/>' +
      '<g fill="#111">' + out + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '</g></svg>';
  }

  function viewDone(inv) {
    var o = S.orders.filter(function (x) { return x.invoice === inv; })[0];
    if (!o) return '<section class="wrap narrow"><div class="panel center"><div class="big">🤔</div><h1 class="h1">Pesanan tidak ditemukan</h1><a class="btn" href="#/pesanan">Lihat Pesanan Saya</a></div></section>';
    var pay = '';
    if (o.metode === 'transfer') {
      pay = '<h3>Instruksi pembayaran</h3><p>Transfer <b>' + rp(o.total) + '</b> ke <b>' + esc(REKENING) + '</b> sebelum 24 jam. Cantumkan nomor invoice di berita transfer.</p>' + payActions(o);
    } else if (o.metode === 'qris') {
      pay = '<h3>Scan QRIS</h3><div class="qrbox">' + qrSvg(o.invoice) + '<p>Nominal <b>' + rp(o.total) + '</b></p><small class="muted">QRIS ini hanya contoh demo, bukan untuk pembayaran sungguhan.</small></div>' + payActions(o);
    } else {
      pay = '<h3>Bayar di tempat</h3><p>Siapkan uang tunai <b>' + rp(o.total) + '</b> saat pesanan ' + (o.kurir === 'ambil' ? 'kamu ambil di toko' : 'sampai') + '.</p>';
    }
    return '<section class="wrap narrow"><div class="panel center success"><div class="big pop">🎉</div><h1 class="h1">Pesanan berhasil dibuat!</h1>' +
      '<p class="muted">Nomor invoice kamu</p><div class="inv">' + esc(o.invoice) + '</div>' +
      '<div class="pill ' + STATUS[o.status].c + '">' + statusLabel(o) + '</div></div>' +
      '<div class="panel">' + pay + '</div>' +
      '<div class="btns center"><a class="btn" href="#/pesanan/' + encodeURIComponent(o.invoice) + '">Lacak Pesanan</a><a class="btn ghost" href="#/">Belanja Lagi</a></div></section>';
  }
  function payActions(o) {
    if (o.status !== 'menunggu_pembayaran') return '<p class="good">Terima kasih, pembayaran sedang kami cek.</p>';
    if (o.sudahBayar) return '<p class="good">✅ Kamu sudah menandai pembayaran. Admin akan memeriksanya.</p>';
    return '<div class="paybox"><label>Bukti pembayaran (opsional, gambar maks. 300 KB)<input type="file" accept="image/*" data-bukti="' + o.id + '"></label>' +
      '<button type="button" class="btn" data-act="paid" data-id="' + o.id + '">Saya Sudah Bayar</button></div>';
  }

  /* ---------------------------------------------------------- pesanan saya */
  function timeline(o) {
    if (o.status === 'dibatalkan') return '<div class="cancelled">❌ Pesanan ini dibatalkan.</div>';
    var labels = ['Pesanan dibuat', 'Diproses', o.kurir === 'ambil' ? 'Siap diambil' : 'Dikirim', 'Selesai'];
    var idx = { menunggu_pembayaran: 0, diproses: 1, dikirim: 2, selesai: 3 }[o.status];
    return '<ol class="tl">' + labels.map(function (l, i) {
      var evt = o.riwayat.filter(function (r) { return r.status === ['menunggu_pembayaran', 'diproses', 'dikirim', 'selesai'][i] || (i === 0 && r === o.riwayat[0]); })[0];
      return '<li class="' + (i < idx ? 'done' : (i === idx ? 'now' : '')) + '"><span></span><b>' + l + '</b>' +
        (i === 0 && o.status === 'menunggu_pembayaran' ? '<small>Menunggu pembayaran</small>' : (evt && i <= idx ? '<small>' + fmtDate(evt.waktu) + '</small>' : '')) + '</li>';
    }).join('') + '</ol>';
  }
  function orderBody(o) {
    return '<div class="oitems">' + o.items.map(function (i) { return '<span>' + esc(i.ikon) + ' ' + esc(i.nama) + ' ×' + i.qty + '</span>'; }).join('') + '</div>' +
      '<div class="ometa"><span>' + esc(TK.KURIR[o.kurir].nama) + (o.resi ? ' · Resi <b>' + esc(o.resi) + '</b>' : '') + '</span><span>' + METODE[o.metode] + '</span><b>' + rp(o.total) + '</b></div>';
  }
  function trackHtml(o) {
    return '<div class="track"><div class="ohead"><b>' + esc(o.invoice) + '</b><span class="pill ' + STATUS[o.status].c + '">' + statusLabel(o) + '</span></div>' +
      '<small class="muted">' + fmtDate(o.dibuat) + '</small>' + timeline(o) + orderBody(o) + '</div>';
  }
  function orderCard(o) {
    var acts = '';
    if (o.status === 'menunggu_pembayaran') {
      acts = '<div class="oact">' + (o.metode !== 'cod' && !o.sudahBayar ? payActions(o) : (o.sudahBayar ? '<p class="good">✅ Pembayaran ditandai, menunggu pengecekan admin.</p>' : '')) +
        '<button type="button" class="btn ghost sm" data-act="cancel-order" data-id="' + o.id + '">Batalkan Pesanan</button></div>';
    }
    return '<article class="panel ocard">' + trackHtml(o) + acts + '</article>';
  }
  function viewOrders() {
    var r = route(), inv = (r.arg || '').trim(), u = user();
    var found = inv ? S.orders.filter(function (o) { return o.invoice.toLowerCase() === inv.toLowerCase(); })[0] : null;
    var mine = u ? S.orders.filter(function (o) { return o.userId === u.id; }) : [];
    return '<section class="wrap"><h1 class="h1">📦 Pesanan Saya</h1>' +
      '<div class="panel"><h2>Lacak dengan nomor invoice</h2><form class="inline" data-form="track"><input name="inv" placeholder="Contoh: INV-20261220-1001" value="' + esc(inv) + '" aria-label="Nomor invoice" required>' +
      '<button class="btn">Lacak</button></form>' +
      (inv ? (found ? trackHtml(found) : '<p class="err">Invoice <b>' + esc(inv) + '</b> tidak ditemukan.</p>') : '') + '</div>' +
      '<h2 class="h2">Riwayat pesanan</h2>' +
      (!u ? '<div class="panel center"><p class="muted">Masuk untuk melihat riwayat pesananmu.</p><button type="button" class="btn" data-act="open-auth">Masuk / Daftar</button></div>'
        : (mine.length ? mine.map(orderCard).join('') : '<div class="panel center"><div class="big">📭</div><p class="muted">Kamu belum punya pesanan.</p><a class="btn" href="#/">Mulai Belanja</a></div>')) +
      '</section>';
  }
  function cancelOrder(o, who) {
    if (o.status === 'dibatalkan') return;
    o.items.forEach(function (i) {
      var p = prod(i.id);
      if (p) { p.stok += i.qty; p.terjual = Math.max(0, (p.terjual || 0) - i.qty); }
    });
    if (o.kupon) {
      var k = S.coupons.filter(function (c) { return c.kode === o.kupon; })[0];
      if (k && k.dipakai > 0) k.dipakai--;
    }
    o.status = 'dibatalkan';
    o.riwayat.push({ status: 'dibatalkan', waktu: new Date().toISOString(), oleh: who });
  }

  /* ---------------------------------------------------------- admin */
  function viewAdmin() {
    var u = user();
    if (!u || u.role !== 'admin') {
      return '<section class="wrap narrow"><div class="panel"><h1 class="h1">Login Admin</h1><p class="muted">Halaman ini khusus pengelola toko.</p>' +
        '<form data-form="admin-login" novalidate><label>Username<input name="username" autocomplete="username" required></label>' +
        '<label>Password<input name="password" type="password" autocomplete="current-password" required></label>' +
        '<p class="err" id="auth-err" role="alert">' + (u ? 'Akun kamu bukan admin.' : '') + '</p><button class="btn block">Masuk</button></form>' +
        '<p class="hint">Demo: <code>admin</code> / <code>admin123</code></p></div></section>';
    }
    var tabs = [['dashboard', '📊 Dashboard'], ['produk', '📦 Produk'], ['pesanan', '🧾 Pesanan'], ['promo', '🏷️ Promo & Kupon']];
    var pending = S.orders.filter(function (o) { return o.status === 'menunggu_pembayaran'; }).length;
    var body = { dashboard: admDashboard, produk: admProduk, pesanan: admPesanan, promo: admPromo }[V.adminTab]();
    return '<section class="wrap admin"><aside class="side" aria-label="Menu admin">' +
      tabs.map(function (t) {
        return '<button type="button" class="stab' + (V.adminTab === t[0] ? ' on' : '') + '" data-act="adm-tab" data-tab="' + t[0] + '">' + t[1] +
          (t[0] === 'pesanan' && pending ? '<span class="badge-n">' + pending + '</span>' : '') + '</button>';
      }).join('') +
      '<button type="button" class="stab danger" data-act="reset-demo">♻️ Reset Semua Data Demo</button>' +
      '<button type="button" class="stab" data-act="logout">🚪 Keluar</button></aside><div class="amain">' + body + '</div></section>';
  }
  function validOrders() { return S.orders.filter(function (o) { return o.status !== 'dibatalkan' && o.status !== 'menunggu_pembayaran'; }); }
  function admDashboard() {
    var vo = validOrders();
    var total = vo.reduce(function (a, o) { return a + o.total; }, 0);
    var low = S.products.filter(function (p) { return p.stok <= 5; }).length;
    var pending = S.orders.filter(function (o) { return o.status === 'menunggu_pembayaran'; }).length;
    var days = [];
    for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    var sums = days.map(function (d) {
      return vo.filter(function (o) { return dayKey(new Date(o.dibuat)) === dayKey(d); }).reduce(function (a, o) { return a + o.total; }, 0);
    });
    var max = Math.max.apply(null, sums.concat([1]));
    var bars = days.map(function (d, i) {
      var h = Math.round(sums[i] / max * 150), x = 20 + i * 96;
      return '<rect x="' + x + '" y="' + (180 - h) + '" width="64" height="' + h + '" rx="8" class="bar"></rect>' +
        '<text x="' + (x + 32) + '" y="200" text-anchor="middle">' + d.getDate() + '/' + (d.getMonth() + 1) + '</text>' +
        (sums[i] ? '<text x="' + (x + 32) + '" y="' + (172 - h) + '" text-anchor="middle" class="val">' + Math.round(sums[i] / 1000) + 'rb</text>' : '');
    }).join('');
    var top = S.products.slice().sort(function (a, b) { return (b.terjual || 0) - (a.terjual || 0); }).slice(0, 5);
    var topMax = Math.max(top[0] ? top[0].terjual || 1 : 1, 1);
    return '<h1 class="h1">Dashboard</h1><div class="stats">' +
      '<div class="stat"><small>Total Penjualan</small><b>' + rp(total) + '</b></div>' +
      '<div class="stat"><small>Pesanan Aktif</small><b>' + vo.length + '</b></div>' +
      '<div class="stat warn"><small>Menunggu Pembayaran</small><b>' + pending + '</b></div>' +
      '<div class="stat bad"><small>Stok Menipis (≤5)</small><b>' + low + '</b></div></div>' +
      '<div class="panel"><h2>Penjualan 7 Hari Terakhir</h2><svg viewBox="0 0 700 215" class="chart" role="img" aria-label="Grafik penjualan 7 hari terakhir">' + bars + '</svg></div>' +
      '<div class="panel"><h2>Produk Terlaris</h2>' + top.map(function (p) {
        return '<div class="trow"><span>' + esc(p.ikon) + ' ' + esc(p.nama) + '</span><div class="tbar"><i style="width:' + Math.round((p.terjual || 0) / topMax * 100) + '%"></i></div><b>' + (p.terjual || 0) + '</b></div>';
      }).join('') + '</div>';
  }
  function admProduk() {
    return '<div class="ahead"><h1 class="h1">Produk</h1><button type="button" class="btn" data-act="prod-add">+ Tambah Produk</button></div>' +
      S.products.map(function (p) {
        return '<article class="panel prow"><div class="cem">' + esc(p.ikon) + '</div><div class="pinfo"><b>' + esc(p.nama) + '</b>' +
          '<small>' + esc(p.kategori) + ' · ' + rp(p.harga) + ' · Stok <b class="' + (p.stok <= 5 ? 'lowstok' : '') + '">' + p.stok + '</b> · ' + p.berat + ' g</small></div>' +
          '<div class="pact"><button type="button" class="btn ghost sm" data-act="prod-edit" data-id="' + p.id + '">Ubah</button>' +
          '<button type="button" class="btn ghost sm bad" data-act="prod-del" data-id="' + p.id + '">Hapus</button></div></article>';
      }).join('');
  }
  function prodForm(p) {
    var cats = [];
    S.products.forEach(function (x) { if (cats.indexOf(x.kategori) === -1) cats.push(x.kategori); });
    p = p || { nama: '', kategori: '', harga: '', stok: '', berat: '', ikon: '🛍️', deskripsi: '' };
    return '<button type="button" class="x" data-act="modal-close" aria-label="Tutup">✕</button><h2>' + (p.id ? 'Ubah Produk' : 'Tambah Produk') + '</h2>' +
      '<form data-form="prod" data-id="' + esc(p.id || '') + '" novalidate>' +
      '<label>Nama Produk<input name="nama" value="' + esc(p.nama) + '" required></label>' +
      '<div class="two"><label>Kategori<input name="kategori" list="cats" value="' + esc(p.kategori) + '" required></label>' +
      '<label>Ikon / Emoji<input name="ikon" value="' + esc(p.ikon) + '" maxlength="4"></label></div>' +
      '<datalist id="cats">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
      '<div class="two"><label>Harga (Rp)<input name="harga" type="number" min="0" step="500" value="' + esc(p.harga) + '" required></label>' +
      '<label>Stok<input name="stok" type="number" min="0" value="' + esc(p.stok) + '" required></label></div>' +
      '<label>Berat (gram)<input name="berat" type="number" min="1" value="' + esc(p.berat) + '" required></label>' +
      '<label>Deskripsi<textarea name="deskripsi" rows="3">' + esc(p.deskripsi) + '</textarea></label>' +
      '<p class="err" id="form-err" role="alert"></p><div class="btns"><button type="button" class="btn ghost" data-act="modal-close">Batal</button><button class="btn">Simpan</button></div></form>';
  }
  function admPesanan() {
    var filters = ['semua', 'menunggu_pembayaran', 'diproses', 'dikirim', 'selesai', 'dibatalkan'];
    var list = S.orders.filter(function (o) { return V.orderFilter === 'semua' || o.status === V.orderFilter; });
    return '<h1 class="h1">Pesanan</h1><div class="chips">' + filters.map(function (f) {
      return '<button type="button" class="chip' + (V.orderFilter === f ? ' on' : '') + '" data-act="ofilter" data-f="' + f + '">' + (f === 'semua' ? 'Semua' : STATUS[f].t) + '</button>';
    }).join('') + '</div>' +
      (list.length ? list.map(function (o) {
        var locked = o.status === 'dibatalkan';
        return '<article class="panel ocard"><div class="ohead"><b>' + esc(o.invoice) + '</b><span class="pill ' + STATUS[o.status].c + '">' + statusLabel(o) + '</span></div>' +
          '<small class="muted">' + fmtDate(o.dibuat) + ' · ' + esc(o.nama) + (o.kota ? ' · ' + esc(o.kota) : '') + ' · ' + esc(o.telp) + '</small>' +
          orderBody(o) + (o.sudahBayar && o.status === 'menunggu_pembayaran' ? '<p class="good">💬 Pembeli menandai sudah membayar.</p>' : '') +
          (o.bukti ? '<button type="button" class="link" data-act="bukti" data-id="' + o.id + '">Lihat bukti pembayaran</button>' : '') +
          '<form class="ostat" data-form="order-status" data-id="' + o.id + '"><label>Status<select name="status"' + (locked ? ' disabled' : '') + '>' +
          Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (o.status === k ? ' selected' : '') + '>' + STATUS[k].t + '</option>'; }).join('') + '</select></label>' +
          (o.kurir !== 'ambil' ? '<label>No. resi (' + esc(TK.KURIR[o.kurir].nama) + ')<input name="resi" value="' + esc(o.resi || '') + '" placeholder="Isi saat dikirim"' + (locked ? ' disabled' : '') + '></label>' : '') +
          '<button class="btn sm"' + (locked ? ' disabled' : '') + '>Simpan</button></form></article>';
      }).join('') : '<div class="panel center"><p class="muted">Belum ada pesanan dengan status ini.</p></div>');
  }
  function admPromo() {
    return '<h1 class="h1">Promo &amp; Kupon</h1><form class="panel" data-form="coupon" novalidate><h2>Buat Kupon Baru</h2>' +
      '<div class="two"><label>Kode<input name="kode" placeholder="CONTOH10" maxlength="16" required></label>' +
      '<label>Jenis<select name="tipe"><option value="persen">Persen (%)</option><option value="nominal">Potongan (Rp)</option></select></label></div>' +
      '<div class="two"><label>Nilai<input name="nilai" type="number" min="1" required></label>' +
      '<label>Min. belanja (Rp)<input name="minBelanja" type="number" min="0" value="0"></label></div>' +
      '<label>Kuota pemakaian (0 = tanpa batas)<input name="kuota" type="number" min="0" value="0"></label>' +
      '<p class="err" id="form-err" role="alert"></p><button class="btn">Tambah Kupon</button></form>' +
      S.coupons.map(function (c) {
        return '<article class="panel crow"><div><b>' + esc(c.kode) + '</b><small>' + (c.tipe === 'persen' ? c.nilai + '%' : rp(c.nilai)) + ' · min. ' + rp(c.minBelanja) +
          ' · dipakai ' + (c.dipakai || 0) + 'x' + (c.kuota ? ' dari ' + c.kuota : '') + '</small></div>' +
          '<label class="switch"><input type="checkbox" data-act="coupon-toggle" data-kode="' + esc(c.kode) + '"' + (c.aktif ? ' checked' : '') + '><span>' + (c.aktif ? 'Aktif' : 'Nonaktif') + '</span></label>' +
          '<button type="button" class="btn ghost sm bad" data-act="coupon-del" data-kode="' + esc(c.kode) + '">Hapus</button></article>';
      }).join('');
  }
  function confirmModal(title, text, act, attrs, label) {
    openModal('<h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><div class="btns"><button type="button" class="btn ghost" data-act="modal-close">Batal</button>' +
      '<button type="button" class="btn danger" data-act="' + act + '" ' + (attrs || '') + '>' + esc(label || 'Ya, lanjutkan') + '</button></div>', 'small');
  }

  /* ---------------------------------------------------------- render */
  var TITLES = { home: 'TokoKita - Belanja Produk UMKM', checkout: 'Checkout - TokoKita', pesanan: 'Pesanan Saya - TokoKita', admin: 'Admin - TokoKita', selesai: 'Pesanan Berhasil - TokoKita' };
  function render(keep) {
    var r = route();
    renderNav();
    var html;
    switch (r.name) {
      case 'checkout': html = viewCheckout(); break;
      case 'selesai': html = viewDone(r.arg); break;
      case 'pesanan': html = viewOrders(); break;
      case 'admin': html = viewAdmin(); break;
      default: html = viewHome();
    }
    $('#app').innerHTML = html;
    document.title = TITLES[r.name] || TITLES.home;
    if (!keep && V.lastRoute !== location.hash) window.scrollTo(0, 0);
    V.lastRoute = location.hash;
    if (r.name === 'keranjang' && !V.cartOpen) openCart();
    if (r.name === 'produk' && !modalOpen()) openDetail(r.arg);
    if (r.name === 'checkout' && !user() && !modalOpen() && !V.gateShown) {
      V.gateShown = true;
      openAuth('masuk', 'Tamu wajib masuk atau daftar dulu sebelum checkout.', '#/checkout');
    }
    if (r.name !== 'checkout') V.gateShown = false;
  }

  /* ---------------------------------------------------------- events */
  var A = {
    'open-cart': function () { openCart(); },
    'close-cart': function () { closeCart(); },
    'go-checkout': function () { closeCart(); location.hash = '#/checkout'; },
    'add': function (el) { addToCart(el.dataset.id, 1); },
    'add-close': function (el) { addToCart(el.dataset.id, 1); closeModal(); },
    'detail': function (el) { openDetail(el.dataset.id); },
    'qty': function (el) { changeQty(el.dataset.id, parseInt(el.dataset.d, 10)); },
    'rm': function (el) { removeFromCart(el.dataset.id); },
    'undo': function (el) { var f = undos[el.dataset.tid]; dismiss(el.dataset.tid); if (f) f(); },
    'cat': function (el) { V.cat = el.dataset.cat; render(true); },
    'scroll-katalog': function (el, e) { e.preventDefault(); var k = $('#katalog'); if (k) k.scrollIntoView({ behavior: 'smooth' }); },
    'modal-close': function () { closeModal(); },
    'ov': function (el, e) { if (e.target === el) closeModal(); },
    'open-auth': function (el) { openAuth('masuk', '', el.dataset.after || null); },
    'auth-tab': function (el) { V.authTab = el.dataset.tab; $('#modal-root .modal').innerHTML = authHtml(); },
    'quick': function (el) {
      var u = S.users.filter(function (x) { return x.username === el.dataset.u; })[0];
      if (u) doLogin(u);
    },
    'logout': function () { S.userId = null; save(); V.afterLogin = null; toast('Kamu sudah keluar.'); if (route().name === 'admin' || route().name === 'checkout') render(true); else { renderNav(); render(true); } },
    'apply-voucher': function () {
      var co = V.co, code = (co.kuponInput || '').trim();
      if (!code) { co.kuponMsg = { ok: false, msg: 'Masukkan kode voucher dulu.' }; render(true); return; }
      var r = couponCheck(code, cartSub());
      if (r.err) { co.kupon = null; co.kuponMsg = { ok: false, msg: r.err }; }
      else { co.kupon = r.k.kode; co.kuponInput = r.k.kode; co.kuponMsg = { ok: true, msg: 'Voucher ' + r.k.kode + ' dipakai, hemat ' + rp(r.val) + '.' }; }
      render(true);
    },
    'remove-voucher': function () { V.co.kupon = null; V.co.kuponInput = ''; V.co.kuponMsg = null; render(true); },
    'co-prev': function () { V.co.step = Math.max(1, V.co.step - 1); render(); },
    'co-next': function () { V.co.step = Math.min(3, V.co.step + 1); render(); },
    'place-order': function () { placeOrder(); },
    'paid': function (el) {
      var o = S.orders.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (!o) return;
      var inp = $('input[data-bukti="' + o.id + '"]');
      var file = inp && inp.files && inp.files[0];
      var done = function () { o.sudahBayar = true; save(); toast('Terima kasih! Pembayaran akan dicek admin.'); render(true); };
      if (!file) { done(); return; }
      if (file.size > 300 * 1024) { toast('Ukuran gambar maksimal 300 KB.', 'bad'); return; }
      var fr = new FileReader();
      fr.onload = function () { o.bukti = fr.result; done(); };
      fr.onerror = function () { toast('Gagal membaca gambar.', 'bad'); };
      fr.readAsDataURL(file);
    },
    'cancel-order': function (el) { confirmModal('Batalkan pesanan?', 'Stok produk akan dikembalikan dan pesanan tidak bisa diaktifkan lagi.', 'cancel-yes', 'data-id="' + el.dataset.id + '"', 'Ya, batalkan'); },
    'cancel-yes': function (el) {
      var o = S.orders.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (o) { cancelOrder(o, 'pembeli'); save(); }
      closeModal(true); toast('Pesanan dibatalkan.'); render(true);
    },
    'adm-tab': function (el) { V.adminTab = el.dataset.tab; render(true); },
    'ofilter': function (el) { V.orderFilter = el.dataset.f; render(true); },
    'prod-add': function () { openModal(prodForm()); },
    'prod-edit': function (el) { openModal(prodForm(prod(el.dataset.id))); },
    'prod-del': function (el) {
      var p = prod(el.dataset.id);
      if (p) confirmModal('Hapus produk?', p.nama + ' akan dihapus dari katalog. Riwayat pesanan tidak berubah.', 'prod-del-yes', 'data-id="' + p.id + '"', 'Ya, hapus');
    },
    'prod-del-yes': function (el) {
      S.products = S.products.filter(function (p) { return p.id !== el.dataset.id; });
      S.cart = S.cart.filter(function (c) { return c.id !== el.dataset.id; });
      save(); closeModal(true); renderNav(); renderCart(); toast('Produk dihapus.'); render(true);
    },
    'bukti': function (el) {
      var o = S.orders.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (o && o.bukti) openModal('<button type="button" class="x" data-act="modal-close" aria-label="Tutup">✕</button><h2>Bukti pembayaran</h2><img class="bukti" alt="Bukti pembayaran ' + esc(o.invoice) + '" src="' + o.bukti + '">');
    },
    'coupon-toggle': function (el) {
      var k = S.coupons.filter(function (c) { return c.kode === el.dataset.kode; })[0];
      if (k) { k.aktif = el.checked; save(); render(true); }
    },
    'coupon-del': function (el) { S.coupons = S.coupons.filter(function (c) { return c.kode !== el.dataset.kode; }); save(); toast('Kupon dihapus.'); render(true); },
    'reset-demo': function () { confirmModal('Reset semua data demo?', 'Produk, pesanan, kupon, dan akun yang kamu buat akan dikembalikan ke data awal.', 'reset-yes', '', 'Ya, reset'); },
    'reset-yes': function () {
      var keep = S.userId && S.users.some(function (u) { return u.id === S.userId && u.role === 'admin'; }) ? S.userId : null;
      S = fresh(); S.userId = keep; V.co = defaultCO(); save();
      closeModal(true); renderNav(); renderCart(); toast('Data demo dikembalikan ke awal.'); render(true);
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.type === 'checkbox') return;
    var fn = A[el.dataset.act];
    if (fn) fn(el, e);
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset.act === 'coupon-toggle') { A['coupon-toggle'](el, e); return; }
    if (el.dataset.coRadio) { V.co[el.dataset.coRadio] = el.value; render(true); return; }
    if (el.id === 'sort') { V.sort = el.value; var g = $('#grid'); if (g) g.innerHTML = gridHtml(); }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset.co) V.co[el.dataset.co] = el.value;
    if (el.id === 'q') { V.q = el.value; var g = $('#grid'); if (g) g.innerHTML = gridHtml(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modalOpen()) closeModal(); else if (V.cartOpen) closeCart();
  });

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    var kind = f.dataset.form;
    var val = function (n) { var x = f.elements[n]; return x ? x.value : ''; };
    var errBox = function (m) { var b = $('#auth-err', f) || $('#form-err', f); if (b) b.textContent = m; };
    if (kind === 'login' || kind === 'admin-login') {
      var un = val('username').trim().toLowerCase(), pw = val('password');
      var u = S.users.filter(function (x) { return x.username.toLowerCase() === un && x.password === pw; })[0];
      if (!u) { var b = $('#auth-err'); if (b) b.textContent = 'Username atau password salah.'; return; }
      if (kind === 'admin-login' && u.role !== 'admin') { var b2 = $('#auth-err'); if (b2) b2.textContent = 'Akun ini bukan admin.'; return; }
      doLogin(u);
    } else if (kind === 'register') {
      var nama = val('nama').trim(), uname = val('username').trim().toLowerCase(), telp = val('telp').trim(), pass = val('password');
      if (nama.length < 3) return errBox('Nama minimal 3 huruf.');
      if (!/^[a-z0-9_.]{3,20}$/.test(uname)) return errBox('Username 3-20 karakter: huruf kecil, angka, titik, atau garis bawah.');
      if (S.users.some(function (x) { return x.username.toLowerCase() === uname; })) return errBox('Username sudah dipakai.');
      if (!validTelp(telp)) return errBox('Nomor telepon tidak valid. Contoh: 081234567890');
      if (pass.length < 6) return errBox('Password minimal 6 karakter.');
      var nu = { id: uid('u'), nama: nama, username: uname, password: pass, role: 'buyer', telp: telp };
      S.users.push(nu); save();
      doLogin(nu);
    } else if (kind === 'co1') {
      if (validateStep1()) { V.co.step = 2; render(); } else { render(true); var first = $('label.bad input, label.bad textarea'); if (first) first.focus(); }
    } else if (kind === 'track') {
      var inv = val('inv').trim();
      if (inv) location.hash = '#/pesanan/' + encodeURIComponent(inv);
    } else if (kind === 'prod') {
      var id = f.dataset.id;
      var d = { nama: val('nama').trim(), kategori: val('kategori').trim(), ikon: val('ikon').trim() || '🛍️',
        harga: parseInt(val('harga'), 10), stok: parseInt(val('stok'), 10), berat: parseInt(val('berat'), 10), deskripsi: val('deskripsi').trim() };
      if (!d.nama || !d.kategori) return errBox('Nama dan kategori wajib diisi.');
      if (!(d.harga >= 0) || !(d.stok >= 0) || !(d.berat >= 1)) return errBox('Harga, stok, dan berat harus berupa angka yang valid.');
      if (id) { Object.assign(prod(id), d); toast('Produk diperbarui.'); }
      else { S.products.unshift(Object.assign({ id: uid('p'), terjual: 0 }, d)); toast('Produk ditambahkan.'); }
      save(); closeModal(true); renderNav(); renderCart(); render(true);
    } else if (kind === 'order-status') {
      var o = S.orders.filter(function (x) { return x.id === f.dataset.id; })[0];
      if (!o) return;
      var st = val('status'), resi = f.elements.resi ? f.elements.resi.value.trim() : (o.resi || '');
      if (o.status === 'dibatalkan') return;
      if (st === 'dikirim' && o.kurir !== 'ambil' && !resi) { toast('Isi nomor resi dulu untuk status Dikirim.', 'bad'); return; }
      if (st === 'dibatalkan') cancelOrder(o, 'admin');
      else if (st !== o.status) { o.status = st; o.riwayat.push({ status: st, waktu: new Date().toISOString(), oleh: 'admin' }); if (st !== 'menunggu_pembayaran') o.sudahBayar = true; }
      if (resi) o.resi = resi;
      save(); toast('Pesanan ' + o.invoice + ' diperbarui.'); render(true);
    } else if (kind === 'coupon') {
      var kode = val('kode').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      var nilai = parseInt(val('nilai'), 10), tipe = val('tipe');
      if (!kode) return errBox('Kode kupon wajib diisi (huruf dan angka).');
      if (S.coupons.some(function (c) { return c.kode === kode; })) return errBox('Kode kupon sudah ada.');
      if (!(nilai >= 1) || (tipe === 'persen' && nilai > 100)) return errBox('Nilai tidak valid (persen maksimal 100).');
      S.coupons.unshift({ kode: kode, tipe: tipe, nilai: nilai, minBelanja: Math.max(0, parseInt(val('minBelanja'), 10) || 0), aktif: true, kuota: Math.max(0, parseInt(val('kuota'), 10) || 0), dipakai: 0 });
      save(); toast('Kupon ' + kode + ' dibuat.'); render(true);
    }
  });

  window.addEventListener('hashchange', function () {
    if (modalOpen() && route().name !== 'produk') closeModal(true);
    if (V.cartOpen && route().name !== 'keranjang') closeCart();
    render();
  });

  var lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY, nav = $('#nav');
    if (!nav) return;
    if (y > lastY && y > 120) nav.classList.add('hide'); else nav.classList.remove('hide');
    lastY = y;
  }, { passive: true });

  /* ---------------------------------------------------------- mulai */
  initDrawer();
  renderCart();
  renderFoot();
  render();
  window.TokoKita = { reset: function () { S = fresh(); save(); render(); } };
})();
