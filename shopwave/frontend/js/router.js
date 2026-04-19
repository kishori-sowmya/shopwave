const Router = (() => {
  const pages = ['home', 'products', 'product-detail', 'cart', 'checkout', 'orders', 'admin', 'auth'];

  function navigate(page, opts = {}) {
    // Guard routes
    if (['cart', 'checkout', 'orders'].includes(page) && !Auth.isLoggedIn()) {
      navigate('auth');
      toast('Please log in to continue');
      return;
    }
    if (page === 'admin' && !Auth.isAdmin()) {
      navigate('home');
      toast('Admin access required', 'error');
      return;
    }

    // Hide all pages
    pages.forEach(p => document.getElementById('page-' + p)?.classList.add('hidden'));
    document.getElementById('page-' + page)?.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('nav-link--active', l.dataset.page === page);
    });

    // Page-specific init
    if (page === 'home') Products.renderHome();
    else if (page === 'products') Products.renderProductsPage(opts.filters || {});
    else if (page === 'cart') Cart.renderCartPage();
    else if (page === 'checkout') { if (!Cart.getItems().length) { navigate('cart'); return; } Orders.renderCheckout(); }
    else if (page === 'orders') Orders.renderMyOrders();
    else if (page === 'admin') { Admin.init(); Admin.switchTab('dashboard'); }
    else if (page === 'auth') Auth.renderAuthPage(opts.mode || 'login');
  }

  return { navigate };
})();
