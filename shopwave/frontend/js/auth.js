const Auth = (() => {
  let currentUser = null;

  function getUser() { return currentUser; }
  function isLoggedIn() { return !!currentUser; }
  function isAdmin() { return currentUser?.role === 'admin'; }

  function setUser(user) {
    currentUser = user;
    updateNav();
  }

  function updateNav() {
    const authArea = document.getElementById('authArea');
    const profileMenu = document.getElementById('profileMenu');
    const ordersLink = document.getElementById('ordersLink');
    const adminLink = document.getElementById('adminLink');
    const avatarEl = document.getElementById('avatarInitial');
    const dropdownName = document.getElementById('dropdownName');

    if (currentUser) {
      authArea.classList.add('hidden');
      profileMenu.classList.remove('hidden');
      ordersLink.classList.remove('hidden');
      if (avatarEl) avatarEl.textContent = currentUser.name.charAt(0).toUpperCase();
      if (dropdownName) dropdownName.textContent = currentUser.name;
      if (adminLink) {
        if (currentUser.role === 'admin') adminLink.classList.remove('hidden');
        else adminLink.classList.add('hidden');
      }
    } else {
      authArea.classList.remove('hidden');
      profileMenu.classList.add('hidden');
      ordersLink.classList.add('hidden');
      if (adminLink) adminLink.classList.add('hidden');
    }
  }

  async function init() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const data = await api.getMe();
      currentUser = data.user;
      updateNav();
    } catch {
      localStorage.removeItem('token');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    currentUser = null;
    updateNav();
    Cart.clear();
    Router.navigate('home');
    toast('Logged out successfully');
  }

  function renderAuthPage(mode = 'login') {
    const isLogin = mode === 'login';
    document.getElementById('authTitle').textContent = isLogin ? 'Welcome back' : 'Create account';
    document.getElementById('authSubtitle').textContent = isLogin ? 'Sign in to your account' : 'Join ShopWave today';

    document.getElementById('authForm').innerHTML = `
      <div id="authError" class="auth-error hidden"></div>
      ${!isLogin ? `<div class="form-group"><label>Full Name</label><input type="text" id="authName" placeholder="Jane Doe" /></div>` : ''}
      <div class="form-group"><label>Email</label><input type="email" id="authEmail" placeholder="jane@example.com" /></div>
      <div class="form-group"><label>Password</label><input type="password" id="authPassword" placeholder="••••••••" /></div>
      <button class="btn btn--dark btn--lg" id="authSubmit" style="width:100%;margin-top:8px">
        ${isLogin ? 'Sign In' : 'Create Account'}
      </button>
    `;

    document.getElementById('authToggle').innerHTML = isLogin
      ? `Don't have an account? <a id="authSwitchLink">Sign up</a>`
      : `Already have an account? <a id="authSwitchLink">Sign in</a>`;

    document.getElementById('authSwitchLink').onclick = () => renderAuthPage(isLogin ? 'signup' : 'login');

    document.getElementById('authSubmit').onclick = async () => {
      const email = document.getElementById('authEmail').value.trim();
      const password = document.getElementById('authPassword').value;
      const errEl = document.getElementById('authError');
      errEl.classList.add('hidden');

      try {
        let data;
        if (isLogin) {
          data = await api.login({ email, password });
        } else {
          const name = document.getElementById('authName').value.trim();
          data = await api.register({ name, email, password });
        }
        localStorage.setItem('token', data.token);
        currentUser = data.user;
        updateNav();
        await Cart.syncWithServer();
        toast(`Welcome, ${data.user.name}!`, 'success');
        Router.navigate('home');
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    };

    // Allow enter key
    document.getElementById('authPassword').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('authSubmit').click();
    });
  }

  return { init, getUser, isLoggedIn, isAdmin, setUser, logout, updateNav, renderAuthPage };
})();
