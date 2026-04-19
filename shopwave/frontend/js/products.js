const Products = (() => {
  let currentPage = 1;
  let totalPages = 1;
  let activeFilters = {};
  const CATEGORY_ICONS = { Electronics: '💻', Accessories: '⌚', Footwear: '👟', Home: '🏡', Clothing: '👗' };

  function productCard(p) {
    return `
      <div class="product-card" onclick="Products.openDetail('${p._id}')">
        <div class="product-card-img"><img src="${p.image}" alt="${p.name}" loading="lazy" /></div>
        <div class="product-card-body">
          <div class="product-cat">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-footer">
            <div>
              <div class="product-price">$${p.price.toFixed(2)}</div>
              <div class="product-rating"><span>★</span> ${p.rating} (${p.numReviews})</div>
            </div>
            <button class="add-to-cart-btn" onclick="event.stopPropagation();Cart.addItem('${p._id}', ${JSON.stringify(p).replace(/"/g, '&quot;')})">+</button>
          </div>
        </div>
      </div>`;
  }

  async function renderHome() {
    try {
      const [featuredData, categories] = await Promise.all([
        api.getProducts({ featured: true, limit: 4 }),
        api.getCategories()
      ]);

      const catGrid = document.getElementById('categoriesGrid');
      if (catGrid) {
        catGrid.innerHTML = categories.map(c => `
          <div class="category-card" onclick="Products.filterByCategory('${c}')">
            <div class="cat-icon">${CATEGORY_ICONS[c] || '🛒'}</div>
            <div class="cat-name">${c}</div>
          </div>`).join('');
      }

      const featuredGrid = document.getElementById('featuredGrid');
      if (featuredGrid) {
        featuredGrid.innerHTML = featuredData.products.map(productCard).join('');
      }
    } catch (err) { console.error(err); }
  }

  async function renderProductsPage(filters = {}) {
    activeFilters = { ...activeFilters, ...filters };
    const grid = document.getElementById('productsGrid');
    const countEl = document.getElementById('resultsCount');
    grid.innerHTML = '<div class="loader"><div class="spinner"></div></div>';

    try {
      const params = { page: currentPage, limit: 12, ...activeFilters };
      const data = await api.getProducts(params);
      totalPages = data.pages;

      countEl.textContent = `${data.total} products`;
      grid.innerHTML = data.products.length
        ? data.products.map(productCard).join('')
        : '<div class="empty-state"><div class="empty-icon">🔍</div><h3>No products found</h3><p>Try different filters.</p></div>';

      renderPagination();
      await loadCategoryFilters();
    } catch (err) {
      grid.innerHTML = `<p style="color:var(--text-3)">Failed to load products.</p>`;
    }
  }

  async function loadCategoryFilters() {
    const container = document.getElementById('categoryFilters');
    if (!container || container.children.length > 1) return;
    try {
      const cats = await api.getCategories();
      cats.forEach(c => {
        const lbl = document.createElement('label');
        lbl.className = 'radio-opt';
        lbl.innerHTML = `<input type="radio" name="cat" value="${c}" ${activeFilters.category === c ? 'checked' : ''} /> ${c}`;
        container.appendChild(lbl);
      });
    } catch { /* ignore */ }
  }

  function renderPagination() {
    const container = document.getElementById('pagination');
    if (!container || totalPages <= 1) { if (container) container.innerHTML = ''; return; }
    let html = '';
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="Products.goToPage(${i})">${i}</button>`;
    }
    container.innerHTML = html;
  }

  function goToPage(n) {
    currentPage = n;
    renderProductsPage();
    document.querySelector('.products-main')?.scrollIntoView({ behavior: 'smooth' });
  }

  function filterByCategory(cat) {
    activeFilters = { category: cat };
    currentPage = 1;
    Router.navigate('products');
    setTimeout(() => renderProductsPage(), 50);
  }

  async function openDetail(id) {
    Router.navigate('product-detail');
    const container = document.getElementById('detailContainer');
    container.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
    try {
      const p = await api.getProduct(id);
      let qty = 1;

      const render = () => {
        container.innerHTML = `
          <div class="breadcrumb">
            <a onclick="Router.navigate('home')">Home</a><span>›</span>
            <a onclick="Router.navigate('products')">Products</a><span>›</span>
            <span>${p.category}</span>
          </div>
          <div class="detail-grid">
            <div class="detail-img-wrap"><img src="${p.image}" alt="${p.name}" /></div>
            <div class="detail-info">
              <div class="detail-cat">${p.category}</div>
              <h1 class="detail-name">${p.name}</h1>
              <div class="detail-rating">
                <span class="stars">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))}</span>
                <span>${p.rating} · ${p.numReviews} reviews</span>
              </div>
              <div class="detail-price">$${p.price.toFixed(2)}</div>
              <p class="detail-desc">${p.description}</p>
              <div class="qty-selector">
                <label>Qty</label>
                <div class="qty-control">
                  <button id="qtyDec">−</button>
                  <span id="qtyDisplay">${qty}</span>
                  <button id="qtyInc">+</button>
                </div>
              </div>
              <div class="detail-actions">
                <button class="btn btn--dark btn--lg" id="addCartBtn">Add to Cart</button>
                <button class="btn btn--outline btn--lg" onclick="Router.navigate('products')">← Back</button>
              </div>
              ${p.stock < 10 ? `<p style="font-size:13px;color:var(--accent);margin-top:12px">Only ${p.stock} left in stock</p>` : ''}
            </div>
          </div>`;

        document.getElementById('qtyDec').onclick = () => { if (qty > 1) { qty--; document.getElementById('qtyDisplay').textContent = qty; } };
        document.getElementById('qtyInc').onclick = () => { qty++; document.getElementById('qtyDisplay').textContent = qty; };
        document.getElementById('addCartBtn').onclick = async () => {
          for (let i = 0; i < qty; i++) await Cart.addItem(p._id, p);
        };
      };
      render();
    } catch {
      container.innerHTML = '<p style="color:var(--text-3);text-align:center;padding:80px">Product not found.</p>';
    }
  }

  function applyFilters() {
    const cat = document.querySelector('input[name="cat"]:checked')?.value;
    const minPrice = document.getElementById('minPrice')?.value;
    const maxPrice = document.getElementById('maxPrice')?.value;
    activeFilters = {};
    if (cat && cat !== 'all') activeFilters.category = cat;
    if (minPrice) activeFilters.minPrice = minPrice;
    if (maxPrice) activeFilters.maxPrice = maxPrice;
    currentPage = 1;
    renderProductsPage();
  }

  function clearFilters() {
    activeFilters = {};
    currentPage = 1;
    document.querySelectorAll('input[name="cat"]').forEach(r => r.checked = r.value === 'all');
    if (document.getElementById('minPrice')) document.getElementById('minPrice').value = '';
    if (document.getElementById('maxPrice')) document.getElementById('maxPrice').value = '';
    renderProductsPage();
  }

  function searchProducts(query) {
    activeFilters = { search: query };
    currentPage = 1;
    Router.navigate('products');
    setTimeout(() => renderProductsPage(), 50);
  }

  return { renderHome, renderProductsPage, openDetail, goToPage, filterByCategory, applyFilters, clearFilters, searchProducts };
})();
