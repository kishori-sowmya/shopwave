// ===== GLOBAL UTILITIES =====
function toast(message, type = '') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast${type ? ' toast--' + type : ''}`;
  const icons = { success: '✓', error: '✕', '': 'ℹ' };
  el.innerHTML = `<span class="toast-icon">${icons[type] || icons['']}</span>${message}`;
  container.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(16px)'; el.style.transition = '0.3s'; setTimeout(() => el.remove(), 300); }, 3000);
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

// ===== APP INIT =====
document.addEventListener('DOMContentLoaded', async () => {
  // Init auth
  await Auth.init();

  // Sync cart
  await Cart.syncWithServer();

  // Navigate to home
  Router.navigate('home');

  // ===== EVENT LISTENERS =====

  // Navbar links (data-page)
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      Router.navigate(el.dataset.page);
    });
  });

  // Auth buttons
  document.getElementById('loginBtn')?.addEventListener('click', () => Router.navigate('auth', { mode: 'login' }));
  document.getElementById('signupBtn')?.addEventListener('click', () => Router.navigate('auth', { mode: 'signup' }));
  document.getElementById('logoutBtn')?.addEventListener('click', Auth.logout);

  // Profile dropdown toggle
  document.getElementById('profileBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('profileMenu').classList.toggle('open');
  });
  document.addEventListener('click', () => document.getElementById('profileMenu')?.classList.remove('open'));

  // Cart
  document.getElementById('cartBtn')?.addEventListener('click', Cart.openDrawer);
  document.getElementById('closeCart')?.addEventListener('click', Cart.closeDrawer);
  document.getElementById('cartOverlay')?.addEventListener('click', Cart.closeDrawer);

  // Search
  let searchTimer;
  document.getElementById('searchInput')?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    const q = e.target.value.trim();
    if (q.length >= 2) {
      searchTimer = setTimeout(() => Products.searchProducts(q), 400);
    }
  });
  document.getElementById('searchInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value.trim();
      if (q) Products.searchProducts(q);
    }
  });

  // Filters
  document.getElementById('applyFilters')?.addEventListener('click', Products.applyFilters);
  document.getElementById('clearFilters')?.addEventListener('click', Products.clearFilters);

  // Mobile filter toggle
  document.getElementById('mobileFilterBtn')?.addEventListener('click', () => {
    document.getElementById('filtersPanel').classList.toggle('mobile-open');
  });

  // Hero learn more → categories
  document.getElementById('heroLearnMore')?.addEventListener('click', () => {
    document.getElementById('categoriesSection')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Modal close
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') closeModal();
  });

  // Navbar scroll effect
  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 10);
  });
});
