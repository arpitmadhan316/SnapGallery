const BACKEND_URL = 'https://snapgallery-jkz1.onrender.com';

if (localStorage.getItem('token')) {
  window.location.href = '/feed.html';
}

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const toggleLink = document.getElementById('toggleLink');
const toggleText = document.getElementById('toggleText');
const authSubtitle = document.getElementById('authSubtitle');
const errorAlert = document.getElementById('errorAlert');

let isLogin = true;

function showError(msg) {
  errorAlert.textContent = msg;
  errorAlert.style.display = 'block';
  setTimeout(() => { errorAlert.style.display = 'none'; }, 4000);
}

toggleLink.addEventListener('click', (e) => {
  e.preventDefault();
  isLogin = !isLogin;
  errorAlert.style.display = 'none';

  if (isLogin) {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    toggleText.textContent = "Don't have an account?";
    toggleLink.textContent = 'Sign up';
    authSubtitle.textContent = 'Sign in to your account';
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    toggleText.textContent = 'Already have an account?';
    toggleLink.textContent = 'Sign in';
    authSubtitle.textContent = 'Create a new account';
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  btn.disabled = true;
  btn.textContent = 'Signing in...';

  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem('token', data.token);
    localStorage.setItem('userId', data.user._id);
    localStorage.setItem('username', data.user.username);
    window.location.href = '/feed.html';
  } catch (err) {
    showError(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('registerBtn');
  btn.disabled = true;
  btn.textContent = 'Creating account...';

  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('regUsername').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem('token', data.token);
    localStorage.setItem('userId', data.user._id);
    localStorage.setItem('username', data.user.username);
    window.location.href = '/feed.html';
  } catch (err) {
    showError(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
});
