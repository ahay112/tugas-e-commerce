// ===== Penyimpanan data (localStorage) & fungsi bantu bersama =====
const DEFAULT_PRODUCTS = [
  { id: 'p1', nama: 'Keripik Pisang Cokelat', kategori: 'Camilan', harga: 18000, stok: 25, berat: 250, emoji: '🍌', deskripsi: 'Keripik pisang renyah dengan balutan cokelat lumer.' },
  { id: 'p2', nama: 'Sambal Bawang Pedas', kategori: 'Sambal', harga: 25000, stok: 40, berat: 200, emoji: '🌶️', deskripsi: 'Sambal bawang homemade, level pedas mantap, tanpa pengawet.' },
  { id: 'p3', nama: 'Kopi Robusta 250g', kategori: 'Minuman', harga: 45000, stok: 15, berat: 250, emoji: '☕', deskripsi: 'Biji kopi robusta pilihan, sangrai medium, aroma kuat.' },
  { id: 'p4', nama: 'Rendang Daging Kemasan', kategori: 'Makanan', harga: 65000, stok: 10, berat: 500, emoji: '🍛', deskripsi: 'Rendang daging sapi asli, siap saji, tahan 1 bulan.' },
  { id: 'p5', nama: 'Kue Kering Nastar', kategori: 'Camilan', harga: 55000, stok: 20, berat: 400, emoji: '🍪', deskripsi: 'Nastar selai nanas premium, lembut dan wangi butter.' },
  { id: 'p6', nama: 'Teh Melati Celup', kategori: 'Minuman', harga: 12000, stok: 50, berat: 100, emoji: '🍵', deskripsi: 'Teh melati wangi, isi 25 kantong celup.' },
  { id: 'p7', nama: 'Sambal Cumi Asin', kategori: 'Sambal', harga: 35000, stok: 18, berat: 200, emoji: '🦑', deskripsi: 'Sambal cumi asin gurih pedas, cocok untuk nasi hangat.' },
  { id: 'p8', nama: 'Frozen Dimsum Ayam', kategori: 'Makanan', harga: 40000, stok: 12, berat: 600, emoji: '🥟', deskripsi: 'Isi 20 pcs dimsum ayam, tinggal kukus 15 menit.' }
];

const EKSPEDISI = [
  { id: 'jne', nama: 'JNE Reguler', perKg: 12000, estimasi: '2-3 hari' },
  { id: 'jnt', nama: 'J&T Express', perKg: 11000, estimasi: '2-4 hari' },
  { id: 'sicepat', nama: 'SiCepat BEST', perKg: 18000, estimasi: '1 hari' },
  { id: 'ambil', nama: 'Ambil di Toko', perKg: 0, estimasi: 'Hari ini' }
];

const PEMBAYARAN = [
  { id: 'va', nama: 'Transfer Bank (Virtual Account BCA)' },
  { id: 'qris', nama: 'QRIS / E-Wallet (GoPay, OVO, DANA)' },
  { id: 'cod', nama: 'Bayar di Tempat (COD)' }
];

const STATUS = ['Menunggu Pembayaran', 'Menunggu Verifikasi', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];

const Store = {
  _get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
    catch { return fallback; }
  },
  _set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },

  products() {
    let p = this._get('tk_products', null);
    if (!p) { p = DEFAULT_PRODUCTS; this._set('tk_products', p); }
    return p;
  },
  saveProducts(p) { this._set('tk_products', p); },

  cart() { return this._get('tk_cart', []); },
  saveCart(c) { this._set('tk_cart', c); updateCartBadge(); },

  orders() { return this._get('tk_orders', []); },
  saveOrders(o) { this._set('tk_orders', o); },

  resetAll() { ['tk_products', 'tk_cart', 'tk_orders'].forEach(k => localStorage.removeItem(k)); }
};

function rupiah(n) { return 'Rp' + Number(n).toLocaleString('id-ID'); }

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function cartCount() { return Store.cart().reduce((a, i) => a + i.qty, 0); }

function updateCartBadge() {
  document.querySelectorAll('.cart-badge').forEach(b => {
    const n = cartCount();
    b.textContent = n;
    b.hidden = n === 0;
  });
}

function addToCart(id, qty = 1) {
  const prod = Store.products().find(p => p.id === id);
  if (!prod) return;
  const cart = Store.cart();
  const item = cart.find(i => i.id === id);
  const current = item ? item.qty : 0;
  if (current + qty > prod.stok) { toast('Stok tidak mencukupi'); return; }
  if (item) item.qty += qty; else cart.push({ id, qty });
  Store.saveCart(cart);
  toast(`${prod.nama} masuk keranjang`);
}

function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

function statusClass(s) {
  return 's-' + s.toLowerCase().replace(/\s+/g, '-');
}

function formatTanggal(iso) {
  return new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

document.addEventListener('DOMContentLoaded', updateCartBadge);
