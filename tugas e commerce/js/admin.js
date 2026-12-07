// ===== Halaman admin =====
// Catatan: login ini hanya simulasi untuk tugas (tanpa server), bukan keamanan sungguhan.
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

const $ = id => document.getElementById(id);

function cekLogin() {
  const masuk = sessionStorage.getItem('tk_admin') === '1';
  $('login').classList.toggle('hidden', masuk);
  $('panel').classList.toggle('hidden', !masuk);
  $('logout-top').classList.toggle('hidden', !masuk);
  if (masuk) renderSemua();
}

$('login-form').addEventListener('submit', e => {
  e.preventDefault();
  if ($('user').value === ADMIN_USER && $('pass').value === ADMIN_PASS) {
    sessionStorage.setItem('tk_admin', '1');
    cekLogin();
  } else {
    toast('Username atau password salah');
  }
});

function logout() { sessionStorage.removeItem('tk_admin'); cekLogin(); }
$('logout').addEventListener('click', logout);
$('logout-top').addEventListener('click', e => { e.preventDefault(); logout(); });

// ---------- Tab ----------
document.querySelectorAll('.tab[data-tab]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.tab[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
  ['dashboard', 'produk', 'penjualan'].forEach(t => $('tab-' + t).classList.toggle('hidden', t !== btn.dataset.tab));
  renderSemua();
}));

function renderSemua() { renderDashboard(); renderProduk(); renderPenjualan(); }

// ---------- Dashboard ----------
function renderDashboard() {
  const orders = Store.orders();
  const sah = orders.filter(o => o.status !== 'Dibatalkan');
  const pendapatan = orders.filter(o => o.status === 'Selesai').reduce((a, o) => a + o.total, 0);
  const perluTindakan = orders.filter(o => ['Menunggu Verifikasi', 'Diproses'].includes(o.status)).length;

  $('stats').innerHTML = [
    [rupiah(pendapatan), 'Pendapatan (selesai)'],
    [sah.length, 'Total pesanan'],
    [perluTindakan, 'Perlu diproses'],
    [Store.products().length, 'Jumlah produk']
  ].map(([v, l]) => `<div class="stat"><div class="val">${v}</div><div class="lbl">${l}</div></div>`).join('');

  const terjual = {};
  sah.forEach(o => o.items.forEach(i => {
    terjual[i.nama] = terjual[i.nama] || { emoji: i.emoji, qty: 0 };
    terjual[i.nama].qty += i.qty;
  }));
  const top = Object.entries(terjual).sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);
  $('terlaris').innerHTML = top.length
    ? top.map(([nama, d]) => `<div class="row"><span>${esc(d.emoji)} ${esc(nama)}</span><b>${d.qty} terjual</b></div>`).join('')
    : '<p class="muted">Belum ada penjualan</p>';
}

$('reset').addEventListener('click', () => {
  if (!confirm('Hapus semua pesanan, keranjang, dan kembalikan produk ke data awal?')) return;
  Store.resetAll();
  renderSemua();
  toast('Data demo direset');
});

// ---------- Produk (CRUD) ----------
function renderProduk() {
  const products = Store.products();
  $('kategori-list').innerHTML = [...new Set(products.map(p => p.kategori))].map(k => `<option value="${esc(k)}">`).join('');
  $('produk-list').innerHTML = products.map(p => `
    <div class="admin-item">
      <span class="emoji">${esc(p.emoji)}</span>
      <div class="info">
        <strong>${esc(p.nama)}</strong><br>
        <span class="muted">${esc(p.kategori)} • ${rupiah(p.harga)} • Stok ${p.stok} • ${p.berat} g</span>
      </div>
      <div class="actions">
        <button class="btn btn-sm btn-outline" data-edit="${esc(p.id)}">Edit</button>
        <button class="btn btn-sm btn-danger" data-hapus="${esc(p.id)}">Hapus</button>
      </div>
    </div>`).join('');
}

function resetForm() {
  $('produk-form').reset();
  $('p-id').value = '';
  $('form-title').textContent = 'Tambah Produk';
}

$('batal').addEventListener('click', resetForm);

$('produk-form').addEventListener('submit', e => {
  e.preventDefault();
  const products = Store.products();
  const data = {
    nama: $('p-nama').value.trim(),
    kategori: $('p-kategori').value.trim(),
    harga: Number($('p-harga').value),
    stok: Number($('p-stok').value),
    berat: Number($('p-berat').value),
    emoji: $('p-emoji').value.trim(),
    deskripsi: $('p-desk').value.trim()
  };
  const id = $('p-id').value;
  if (id) {
    Object.assign(products.find(p => p.id === id), data);
    toast('Produk diperbarui');
  } else {
    products.push({ id: 'p' + Date.now(), ...data });
    toast('Produk ditambahkan');
  }
  Store.saveProducts(products);
  resetForm();
  renderSemua();
});

$('produk-list').addEventListener('click', e => {
  const { edit, hapus } = e.target.dataset;
  const products = Store.products();
  if (edit) {
    const p = products.find(x => x.id === edit);
    $('p-id').value = p.id;
    $('p-nama').value = p.nama;
    $('p-kategori').value = p.kategori;
    $('p-harga').value = p.harga;
    $('p-stok').value = p.stok;
    $('p-berat').value = p.berat;
    $('p-emoji').value = p.emoji;
    $('p-desk').value = p.deskripsi;
    $('form-title').textContent = 'Edit Produk';
    $('produk-form').scrollIntoView({ behavior: 'smooth' });
  }
  if (hapus && confirm('Hapus produk ini?')) {
    Store.saveProducts(products.filter(p => p.id !== hapus));
    renderSemua();
    toast('Produk dihapus');
  }
});

// ---------- Penjualan ----------
$('filter-status').innerHTML = ['Semua', ...STATUS].map(s => `<option>${s}</option>`).join('');
$('filter-status').addEventListener('change', renderPenjualan);

function renderPenjualan() {
  const filter = $('filter-status').value;
  const orders = Store.orders().filter(o => filter === 'Semua' || o.status === filter);
  if (orders.length === 0) {
    $('order-list').innerHTML = '<div class="empty"><div class="big">🧾</div><p>Tidak ada pesanan</p></div>';
    return;
  }
  $('order-list').innerHTML = orders.map(o => `
    <article class="order">
      <div class="order-head">
        <div>
          <div class="order-id">${o.id}</div>
          <div class="muted">${formatTanggal(o.tanggal)}</div>
        </div>
        <span class="badge ${statusClass(o.status)}">${o.status}</span>
      </div>
      <p class="muted"><b>${esc(o.pembeli.nama)}</b> • ${esc(o.pembeli.hp)}<br>${esc(o.pembeli.alamat)}</p>
      ${o.items.map(i => `<div class="row"><span>${esc(i.nama)} ×${i.qty}</span><span>${rupiah(i.harga * i.qty)}</span></div>`).join('')}
      <div class="row muted"><span>${esc(o.ekspedisi)}</span><span>${rupiah(o.ongkir)}</span></div>
      <div class="row total"><span>Total</span><span>${rupiah(o.total)}</span></div>
      <p class="muted">Bayar: ${PEMBAYARAN.find(p => p.id === o.pembayaran).nama}</p>
      ${o.status === 'Dibatalkan' || o.status === 'Selesai' ? '' : `
      <div class="field" style="margin-top:10px">
        <label>Ubah status</label>
        <select data-status="${o.id}">
          ${STATUS.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>No. Resi</label>
        <input data-resi="${o.id}" value="${esc(o.resi)}" placeholder="Isi saat status Dikirim">
      </div>`}
      ${o.resi ? `<p class="muted">Resi: <b>${esc(o.resi)}</b></p>` : ''}
    </article>`).join('');
}

$('order-list').addEventListener('change', e => {
  const orders = Store.orders();
  const statusId = e.target.dataset.status;
  const resiId = e.target.dataset.resi;

  if (resiId) {
    orders.find(o => o.id === resiId).resi = e.target.value.trim();
    Store.saveOrders(orders);
    toast('Nomor resi disimpan');
    return;
  }

  if (statusId) {
    const order = orders.find(o => o.id === statusId);
    const baru = e.target.value;
    if (baru === 'Dibatalkan') {
      if (!confirm('Batalkan pesanan ini? Stok akan dikembalikan.')) { e.target.value = order.status; return; }
      const products = Store.products();
      order.items.forEach(i => {
        const p = products.find(x => x.id === i.id);
        if (p) p.stok += i.qty;
      });
      Store.saveProducts(products);
    }
    order.status = baru;
    Store.saveOrders(orders);
    toast('Status: ' + baru);
    renderSemua();
  }
});

cekLogin();
