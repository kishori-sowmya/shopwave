const Admin = (() => {
  async function renderDashboard() {
    const tab = document.getElementById('admin-tab-dashboard');
    tab.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
    try {
      const stats = await api.getAdminStats();
      tab.innerHTML = `
        <h2>Dashboard</h2>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">Total Revenue</div><div class="stat-value">$${stats.totalRevenue.toFixed(0)}</div></div>
          <div class="stat-card"><div class="stat-label">Orders</div><div class="stat-value">${stats.totalOrders}</div></div>
          <div class="stat-card"><div class="stat-label">Products</div><div class="stat-value">${stats.totalProducts}</div></div>
          <div class="stat-card"><div class="stat-label">Users</div><div class="stat-value">${stats.totalUsers}</div></div>
        </div>
        <h3 style="font-family:var(--font-display);font-size:1.1rem;margin-bottom:16px">Recent Orders</h3>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              ${stats.recentOrders.map(o => `
                <tr>
                  <td>#${o._id.slice(-8).toUpperCase()}</td>
                  <td>${o.user?.name || 'Unknown'}</td>
                  <td>$${o.total.toFixed(2)}</td>
                  <td><span class="order-status status-${o.status}">${o.status}</span></td>
                  <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } catch (err) { tab.innerHTML = `<p>Error: ${err.message}</p>`; }
  }

  async function renderProducts() {
    const tab = document.getElementById('admin-tab-products');
    tab.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
    try {
      const data = await api.getProducts({ limit: 100 });
      tab.innerHTML = `
        <h2>Products</h2>
        <button class="btn btn--dark admin-add-btn" onclick="Admin.showProductModal()">+ Add Product</button>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody id="adminProductsBody">
              ${data.products.map(p => productRow(p)).join('')}
            </tbody>
          </table>
        </div>`;
    } catch (err) { tab.innerHTML = `<p>Error: ${err.message}</p>`; }
  }

  function productRow(p) {
    return `
      <tr id="prow-${p._id}">
        <td><img src="${p.image}" alt="${p.name}" /></td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>$${p.price.toFixed(2)}</td>
        <td>${p.stock}</td>
        <td>
          <div class="admin-product-actions">
            <button class="btn-edit" onclick="Admin.showProductModal('${p._id}', ${JSON.stringify(p).replace(/"/g, '&quot;')})">Edit</button>
            <button class="btn-delete" onclick="Admin.deleteProduct('${p._id}')">Delete</button>
          </div>
        </td>
      </tr>`;
  }

  function showProductModal(id = null, product = null) {
    const isEdit = !!id;
    const p = product || {};
    document.getElementById('modalTitle').textContent = isEdit ? 'Edit Product' : 'Add Product';
    document.getElementById('modalBody').innerHTML = `
      <div class="form-group"><label>Name</label><input id="pName" value="${p.name || ''}" placeholder="Product name" /></div>
      <div class="form-row two-col">
        <div class="form-group"><label>Price ($)</label><input id="pPrice" type="number" value="${p.price || ''}" placeholder="0.00" /></div>
        <div class="form-group"><label>Stock</label><input id="pStock" type="number" value="${p.stock || ''}" placeholder="0" /></div>
      </div>
      <div class="form-group"><label>Category</label><input id="pCategory" value="${p.category || ''}" placeholder="Electronics" /></div>
      <div class="form-group"><label>Image URL</label><input id="pImage" value="${p.image || ''}" placeholder="https://..." /></div>
      <div class="form-group"><label>Description</label><textarea id="pDesc" rows="3" style="padding:10px 14px;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:14px;resize:vertical;width:100%;background:var(--bg);color:var(--text)">${p.description || ''}</textarea></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;margin-bottom:16px">
        <input type="checkbox" id="pFeatured" ${p.featured ? 'checked' : ''} /> Featured product
      </label>
      <button class="btn btn--dark" onclick="Admin.saveProduct('${id || ''}')">
        ${isEdit ? 'Save Changes' : 'Create Product'}
      </button>`;
    document.getElementById('modalOverlay').classList.remove('hidden');
  }

  async function saveProduct(id) {
    const body = {
      name: document.getElementById('pName').value.trim(),
      price: parseFloat(document.getElementById('pPrice').value),
      stock: parseInt(document.getElementById('pStock').value),
      category: document.getElementById('pCategory').value.trim(),
      image: document.getElementById('pImage').value.trim(),
      description: document.getElementById('pDesc').value.trim(),
      featured: document.getElementById('pFeatured').checked
    };
    if (!body.name || !body.price || !body.category) { toast('Please fill required fields', 'error'); return; }
    try {
      if (id) await api.updateProduct(id, body);
      else await api.createProduct(body);
      toast(id ? 'Product updated' : 'Product created', 'success');
      closeModal();
      await renderProducts();
    } catch (err) { toast(err.message, 'error'); }
  }

  async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    try {
      await api.deleteProduct(id);
      document.getElementById('prow-' + id)?.remove();
      toast('Product deleted');
    } catch (err) { toast(err.message, 'error'); }
  }

  async function renderOrders() {
    const tab = document.getElementById('admin-tab-orders');
    tab.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
    try {
      const orders = await api.getAdminOrders();
      const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
      tab.innerHTML = `
        <h2>All Orders</h2>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Items</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td>#${o._id.slice(-8).toUpperCase()}</td>
                  <td>${o.user?.name || '—'}<br><small style="color:var(--text-3)">${o.user?.email || ''}</small></td>
                  <td>$${o.total.toFixed(2)}</td>
                  <td>${o.items.length}</td>
                  <td>
                    <select class="status-select" onchange="Admin.updateStatus('${o._id}', this.value)">
                      ${statuses.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
                    </select>
                  </td>
                  <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } catch (err) { tab.innerHTML = `<p>Error: ${err.message}</p>`; }
  }

  async function updateStatus(id, status) {
    try {
      await api.updateOrderStatus(id, status);
      toast('Order status updated');
    } catch (err) { toast(err.message, 'error'); }
  }

  async function renderUsers() {
    const tab = document.getElementById('admin-tab-users');
    tab.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
    try {
      const users = await api.getAdminUsers();
      tab.innerHTML = `
        <h2>Users</h2>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td>${u.name}</td>
                  <td>${u.email}</td>
                  <td><span class="order-status ${u.role === 'admin' ? 'status-shipped' : 'status-confirmed'}">${u.role}</span></td>
                  <td>${new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } catch (err) { tab.innerHTML = `<p>Error: ${err.message}</p>`; }
  }

  function switchTab(tabName) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.add('hidden'));
    document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('admin-tab-' + tabName)?.classList.remove('hidden');
    document.querySelector(`.admin-nav-btn[data-tab="${tabName}"]`)?.classList.add('active');
    if (tabName === 'dashboard') renderDashboard();
    else if (tabName === 'products') renderProducts();
    else if (tabName === 'orders') renderOrders();
    else if (tabName === 'users') renderUsers();
  }

  function init() {
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });
  }

  return { init, switchTab, renderDashboard, showProductModal, saveProduct, deleteProduct, updateStatus };
})();
