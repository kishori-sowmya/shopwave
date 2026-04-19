const Cart = (() => {
  let items = []; // { product: {...}, quantity: N }

  function getItems() { return items; }
  function getCount() { return items.reduce((s, i) => s + i.quantity, 0); }
  function getSubtotal() { return items.reduce((s, i) => s + i.product.price * i.quantity, 0); }
  function getShipping() { return getSubtotal() >= 150 ? 0 : 9.99; }
  function getTotal() { return getSubtotal() + getShipping(); }

  function updateCountBadge() {
    const badge = document.getElementById('cartCount');
    const count = getCount();
    badge.textContent = count;
    if (count > 0) badge.classList.remove('hidden');
    else badge.classList.add('hidden');
  }

  function clear() { items = []; updateCountBadge(); renderDrawer(); }

  async function syncWithServer() {
    if (!Auth.isLoggedIn()) {
      const local = JSON.parse(localStorage.getItem('cart') || '[]');
      items = local;
      updateCountBadge();
      return;
    }
    try {
      const serverCart = await api.getCart();
      items = serverCart.filter(i => i.product);
      updateCountBadge();
    } catch { /* ignore */ }
  }

  function saveLocal() {
    if (!Auth.isLoggedIn()) localStorage.setItem('cart', JSON.stringify(items));
  }

  async function addItem(productId, product) {
    if (Auth.isLoggedIn()) {
      try {
        const updated = await api.addToCart(productId);
        items = updated.filter(i => i.product);
        updateCountBadge();
        renderDrawer();
        toast(`${product.name.slice(0, 30)}… added to cart`, 'success');
        openDrawer();
      } catch (err) { toast(err.message, 'error'); }
    } else {
      const existing = items.find(i => (i.product._id || i.product) === productId);
      if (existing) existing.quantity++;
      else items.push({ product, quantity: 1 });
      saveLocal();
      updateCountBadge();
      renderDrawer();
      toast('Added to cart', 'success');
      openDrawer();
    }
  }

  async function updateItem(productId, quantity) {
    if (Auth.isLoggedIn()) {
      try {
        const updated = await api.updateCartItem(productId, quantity);
        items = updated.filter(i => i.product);
      } catch { /* ignore */ }
    } else {
      if (quantity <= 0) items = items.filter(i => (i.product._id || i.product) !== productId);
      else { const it = items.find(i => (i.product._id || i.product) === productId); if (it) it.quantity = quantity; }
      saveLocal();
    }
    updateCountBadge();
    renderDrawer();
  }

  async function removeItem(productId) {
    if (Auth.isLoggedIn()) {
      try { await api.removeFromCart(productId); } catch { /* ignore */ }
    }
    items = items.filter(i => (i.product._id || i.product) !== productId);
    saveLocal();
    updateCountBadge();
    renderDrawer();
  }

  function openDrawer() {
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('cartOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    renderDrawer();
  }

  function closeDrawer() {
    document.getElementById('cartDrawer').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  function fmt(n) { return '$' + n.toFixed(2); }

  function renderDrawer() {
    const container = document.getElementById('drawerItems');
    const footer = document.getElementById('drawerFooter');
    if (!container) return;

    if (!items.length) {
      container.innerHTML = '';
      footer.innerHTML = `<button class="btn btn--dark" style="width:100%" onclick="Cart.closeDrawer();Router.navigate('products')">Shop Now</button>`;
      return;
    }

    container.innerHTML = items.map(item => {
      const p = item.product;
      const pid = p._id || p;
      const name = p.name || 'Product';
      const price = p.price || 0;
      const img = p.image || '';
      return `
        <div class="cart-item">
          <div class="cart-item-img"><img src="${img}" alt="${name}" loading="lazy" /></div>
          <div class="cart-item-info">
            <div class="cart-item-name">${name}</div>
            <div class="cart-item-price">${fmt(price)}</div>
            <div class="cart-item-controls">
              <div class="ci-qty">
                <button onclick="Cart.updateItem('${pid}', ${item.quantity - 1})">−</button>
                <span>${item.quantity}</span>
                <button onclick="Cart.updateItem('${pid}', ${item.quantity + 1})">+</button>
              </div>
              <span class="ci-remove" onclick="Cart.removeItem('${pid}')">Remove</span>
            </div>
          </div>
        </div>`;
    }).join('');

    const sub = getSubtotal(), ship = getShipping(), total = getTotal();
    footer.innerHTML = `
      <div class="drawer-totals">
        <div class="drawer-total-row"><span>Subtotal</span><span>${fmt(sub)}</span></div>
        <div class="drawer-total-row"><span>Shipping</span><span>${ship === 0 ? 'Free' : fmt(ship)}</span></div>
        <div class="drawer-total-row total"><span>Total</span><span>${fmt(total)}</span></div>
      </div>
      <button class="btn btn--outline" onclick="Cart.closeDrawer();Router.navigate('cart')">View Cart</button>
      <button class="btn btn--dark" onclick="Cart.closeDrawer();Router.navigate('checkout')" style="margin-top:8px">Checkout</button>
    `;
  }

  function renderCartPage() {
    const itemsEl = document.getElementById('cartPageItems');
    const summaryEl = document.getElementById('cartPageSummary');

    if (!items.length) {
      itemsEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🛍</div>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet.</p>
          <button class="btn btn--dark" onclick="Router.navigate('products')">Browse Products</button>
        </div>`;
      summaryEl.innerHTML = '';
      return;
    }

    itemsEl.innerHTML = `<h2>Shopping Cart (${getCount()} items)</h2>` +
      items.map(item => {
        const p = item.product;
        const pid = p._id || p;
        return `
          <div class="cart-full-item">
            <div class="cart-full-img"><img src="${p.image}" alt="${p.name}" /></div>
            <div class="cart-full-info">
              <div class="cart-full-name">${p.name}</div>
              <div class="cart-full-price">$${p.price.toFixed(2)} each</div>
              <div class="ci-qty">
                <button onclick="Cart.updateItem('${pid}', ${item.quantity - 1})">−</button>
                <span>${item.quantity}</span>
                <button onclick="Cart.updateItem('${pid}', ${item.quantity + 1})">+</button>
              </div>
            </div>
            <div style="font-weight:600;font-size:1rem">$${(p.price * item.quantity).toFixed(2)}</div>
          </div>`;
      }).join('');

    const sub = getSubtotal(), ship = getShipping(), total = getTotal();
    summaryEl.innerHTML = `
      <div class="cart-summary-box">
        <h3>Order Summary</h3>
        <div class="summary-row"><span>Subtotal (${getCount()} items)</span><span>$${sub.toFixed(2)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${ship === 0 ? 'Free' : '$' + ship.toFixed(2)}</span></div>
        ${sub < 150 ? `<p style="font-size:12px;color:var(--accent);margin-top:4px">Add $${(150-sub).toFixed(2)} more for free shipping!</p>` : ''}
        <div class="summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
        <button class="btn btn--dark" onclick="Router.navigate('checkout')">Proceed to Checkout</button>
        <button class="btn btn--outline" onclick="Router.navigate('products')" style="margin-top:8px">Continue Shopping</button>
      </div>`;
  }

  return { getItems, getCount, getSubtotal, getShipping, getTotal, clear, syncWithServer, addItem, updateItem, removeItem, openDrawer, closeDrawer, renderDrawer, renderCartPage, fmt };
})();
