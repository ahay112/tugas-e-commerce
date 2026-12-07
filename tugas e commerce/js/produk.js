// ===== Halaman katalog produk =====
let kategoriAktif = 'Semua';
let kataKunci = '';

function renderKategori() {
  const kategori = ['Semua', ...new Set(Store.products().map(p => p.kategori))];
  document.getElementById('categories').innerHTML = kategori.map(k =>
    `<button class="chip ${k === kategoriAktif ? 'active' : ''}" data-k="${esc(k)}">${esc(k)}</button>`
  ).join('');
}

function renderProduk() {
  const list = Store.products().filter(p =>
    (kategoriAktif === 'Semua' || p.kategori === kategoriAktif) &&
    p.nama.toLowerCase().includes(kataKunci)
  );

  document.getElementById('no-result').classList.toggle('hidden', list.length > 0);
  document.getElementById('products').innerHTML = list.map(p => `
    <article class="card">
      <div class="card-img">${esc(p.emoji)}</div>
      <div class="card-body">
        <h3 class="card-title">${esc(p.nama)}</h3>
        <p class="card-desc">${esc(p.deskripsi)}</p>
        <span class="price">${rupiah(p.harga)}</span>
        <span class="stock">${p.stok > 0 ? 'Stok: ' + p.stok : 'Stok habis'}</span>
        <button class="btn btn-sm" data-add="${esc(p.id)}" ${p.stok <= 0 ? 'disabled' : ''}>+ Keranjang</button>
      </div>
    </article>
  `).join('');
}

document.getElementById('categories').addEventListener('click', e => {
  const k = e.target.dataset.k;
  if (!k) return;
  kategoriAktif = k;
  renderKategori();
  renderProduk();
});

document.getElementById('products').addEventListener('click', e => {
  const id = e.target.dataset.add;
  if (id) addToCart(id);
});

document.getElementById('search').addEventListener('input', e => {
  kataKunci = e.target.value.trim().toLowerCase();
  renderProduk();
});

renderKategori();
renderProduk();
