const Orders = (() => {
  async function renderMyOrders() {
    const container = document.getElementById('ordersList');
    container.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
    try {
      const orders = await api.getMyOrders();
      if (!orders.length) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">📦</div>
            <h3>No orders yet</h3>
            <p>When you place an order, it will appear here.</p>
            <button class="btn btn--dark" onclick="Router.navigate('products')">Start Shopping</button>
          </div>`;
        return;
      }
      container.innerHTML = orders.map(order => `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <div class="order-id">Order #${order._id.slice(-8).toUpperCase()}</div>
              <div class="order-date">${new Date(order.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</div>
            </div>
            <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
          </div>
          <div class="order-items-preview">
            ${order.items.slice(0, 4).map(item => `
              <div class="order-thumb"><img src="${item.image}" alt="${item.name}" /></div>`).join('')}
            ${order.items.length > 4 ? `<div class="order-thumb" style="display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-3)">+${order.items.length - 4}</div>` : ''}
          </div>
          <div class="order-footer">
            <span style="font-size:13px;color:var(--text-2)">${order.items.reduce((s,i)=>s+i.quantity,0)} items</span>
            <span class="order-total">$${order.total.toFixed(2)}</span>
          </div>
        </div>`).join('');
    } catch (err) {
      container.innerHTML = `<p style="color:var(--text-3)">Failed to load orders. ${err.message}</p>`;
    }
  }

  async function renderCheckout() {
    const summaryEl = document.getElementById('checkoutSummary');
    const items = Cart.getItems();

    if (!items.length) {
      Router.navigate('cart');
      return;
    }

    summaryEl.innerHTML = `
      <h3>Order Summary</h3>
      ${items.map(item => `
        <div class="co-item">
          <div class="co-item-img"><img src="${item.product.image}" alt="${item.product.name}" /></div>
          <div>
            <div class="co-item-name">${item.product.name}</div>
            <div class="co-item-sub">${item.quantity} × $${item.product.price.toFixed(2)}</div>
          </div>
        </div>`).join('')}
      <div style="border-top:1px solid var(--border);margin-top:16px;padding-top:16px">
        <div class="summary-row"><span>Subtotal</span><span>$${Cart.getSubtotal().toFixed(2)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${Cart.getShipping() === 0 ? 'Free' : '$' + Cart.getShipping().toFixed(2)}</span></div>
        <div class="summary-row total"><span>Total</span><span>$${Cart.getTotal().toFixed(2)}</span></div>
      </div>`;

    // Payment radio
    document.querySelectorAll('.payment-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.payment-opt').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
      });
    });

    document.getElementById('placeOrderBtn').onclick = placeOrder;
  }

  async function placeOrder() {
    if (!Auth.isLoggedIn()) { Router.navigate('auth'); return; }

    const fields = ['fullName', 'address', 'city', 'state', 'zip', 'country'];
    const vals = {};
    for (const f of fields) {
      const v = document.getElementById(f)?.value?.trim();
      if (!v) { toast('Please fill in all shipping fields', 'error'); return; }
      vals[f] = v;
    }

    const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || 'Card';
    const items = Cart.getItems();
    const btn = document.getElementById('placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Placing order…';

    try {
      const orderData = {
        items: items.map(i => ({
          product: i.product._id,
          name: i.product.name,
          image: i.product.image,
          price: i.product.price,
          quantity: i.quantity
        })),
        shippingAddress: { fullName: vals.fullName, address: vals.address, city: vals.city, state: vals.state, zip: vals.zip, country: vals.country },
        paymentMethod,
        subtotal: Cart.getSubtotal(),
        shippingCost: Cart.getShipping(),
        total: Cart.getTotal()
      };

      await api.createOrder(orderData);
      Cart.clear();
      toast('Order placed successfully! 🎉', 'success');
      Router.navigate('orders');
    } catch (err) {
      toast(err.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Place Order';
    }
  }

  return { renderMyOrders, renderCheckout };
})();
