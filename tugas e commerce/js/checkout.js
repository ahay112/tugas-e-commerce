// ===== Halaman checkout: ekspedisi, pembayaran, buat pesanan =====
const products = Store.products();
const cart = Store.cart().filter(i => products.some(p => p.id === i.id));

if (cart.length === 0) location.href = 'keranjang.html';

const items = cart.map(i => {
  const p = products.find(x => x.id === i.id);
  return { id: p.id, nama: p.nama, emoji: p.emoji, harga: p.harga, berat: p.berat, qty: i.qty };
});
const subtotal = items.reduce((a, i) => a + i.harga * i.qty, 0);
const beratGram = items.reduce((a, i) => a + i.berat * i.qty, 0);
const beratKg = Math.max(1, Math.ceil(beratGram / 1000)); // dibulatkan ke atas, minimal 1 kg

function ongkir(eksId) {
  const e = EKSPEDISI.find(x => x.id === eksId);
  return e.perKg * beratKg;
}

// Pilihan ekspedisi
document.getElementById('ekspedisi').innerHTML = EKSPEDISI.map((e, idx) => `
  <label class="option">
    <input type="radio" name="ekspedisi" value="${e.id}" ${idx === 0 ? 'checked' : ''}>
    <span class="opt-info">${e.nama}<br><small>Estimasi ${e.estimasi}</small></span>
    <strong>${e.perKg ? rupiah(e.perKg * beratKg) : 'Gratis'}</strong>
  </label>`).join('') +
  `<p class="muted">Total berat: ${(beratGram / 1000).toLocaleString('id-ID')} kg (dihitung ${beratKg} kg)</p>`;

// Pilihan pembayaran
document.getElementById('pembayaran').innerHTML = PEMBAYARAN.map((p, idx) => `
  <label class="option">
    <input type="radio" name="pembayaran" value="${p.id}" ${idx === 0 ? 'checked' : ''}>
    <span class="opt-info">${p.nama}</span>
  </label>`).join('');

function getPilihan(name) {
  return document.querySelector(`input[name="${name}"]:checked`).value;
}

function renderRingkasan() {
  const ong = ongkir(getPilihan('ekspedisi'));
  document.getElementById('ringkasan').innerHTML = `
    <h3 style="margin-bottom:10px">Ringkasan Pesanan</h3>
    ${items.map(i => `<div class="row"><span>${esc(i.emoji)} ${esc(i.nama)} ×${i.qty}</span><span>${rupiah(i.harga * i.qty)}</span></div>`).join('')}
    <div class="row" style="margin-top:8px"><span>Subtotal</span><span>${rupiah(subtotal)}</span></div>
    <div class="row"><span>Ongkos kirim</span><span>${rupiah(ong)}</span></div>
    <div class="row total"><span>Total Bayar</span><span>${rupiah(subtotal + ong)}</span></div>
    <br><button type="submit" class="btn btn-block">Buat Pesanan</button>`;
}

document.getElementById('checkout-form').addEventListener('change', renderRingkasan);

document.getElementById('checkout-form').addEventListener('submit', e => {
  e.preventDefault();

  // cek ulang stok sebelum menyimpan
  const prods = Store.products();
  for (const i of items) {
    const p = prods.find(x => x.id === i.id);
    if (!p || p.stok < i.qty) return toast(`Stok ${i.nama} tidak mencukupi`);
  }

  const eksId = getPilihan('ekspedisi');
  const bayarId = getPilihan('pembayaran');
  const ong = ongkir(eksId);
  const id = 'INV' + Date.now().toString().slice(-8);

  const order = {
    id,
    tanggal: new Date().toISOString(),
    pembeli: {
      nama: document.getElementById('nama').value.trim(),
      hp: document.getElementById('hp').value.trim(),
      alamat: document.getElementById('alamat').value.trim()
    },
    items,
    subtotal,
    ekspedisi: EKSPEDISI.find(x => x.id === eksId).nama,
    ongkir: ong,
    total: subtotal + ong,
    pembayaran: bayarId,
    // COD tidak perlu bayar di muka → langsung diproses
    status: bayarId === 'cod' ? 'Diproses' : 'Menunggu Pembayaran',
    va: bayarId === 'va' ? '8808' + Math.floor(1e9 + Math.random() * 9e9) : null,
    resi: ''
  };

  // kurangi stok
  items.forEach(i => { prods.find(x => x.id === i.id).stok -= i.qty; });
  Store.saveProducts(prods);

  Store.saveOrders([order, ...Store.orders()]);
  Store.saveCart([]);
  location.href = 'pesanan.html?id=' + id;
});

renderRingkasan();
