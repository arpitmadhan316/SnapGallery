const BACKEND_URL = 'https://snapgallery-jkz1.onrender.com';
const token = localStorage.getItem('token');
const currentUserId = localStorage.getItem('userId');

if (!token) window.location.href = '/';

function getHeaders() {
  return { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Feed
async function loadFeed() {
  const loading = document.getElementById('loadingState');
  const empty = document.getElementById('emptyState');
  const grid = document.getElementById('feedGrid');

  try {
    const res = await fetch(`${BACKEND_URL}/api/posts/feed`, { headers: getHeaders() });
    if (res.status === 401) { localStorage.clear(); window.location.href = '/'; return; }
    const posts = await res.json();

    loading.style.display = 'none';

    if (posts.length === 0) {
      empty.style.display = 'block';
      return;
    }

    grid.innerHTML = posts.map(post => createPinCard(post)).join('');
  } catch (err) {
    loading.innerHTML = `<p style="color:var(--text-secondary)">Failed to load feed</p>`;
  }
}

function createPinCard(post) {
  const isLiked = post.likes.includes(currentUserId);
  const isOwner = post.author._id === currentUserId;

  return `
    <div class="pin-card fade-in">
      <img src="${post.imageUrl}" alt="${post.caption || 'Pin'}" loading="lazy">
      <div class="pin-info">
        ${post.caption ? `<p class="pin-caption">${escapeHtml(post.caption)}</p>` : ''}
        <div class="pin-meta">
          <div class="pin-author" onclick="viewProfile('${post.author._id}')">
            <img src="${post.author.profilePic}" alt="${post.author.username}">
            <span>${escapeHtml(post.author.username)}</span>
          </div>
          <div class="pin-actions">
            <button class="like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${post._id}', this)">
              <svg viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              <span>${post.likes.length}</span>
            </button>
            ${isOwner ? `
              <button class="delete-btn" onclick="deletePost('${post._id}', this)" title="Delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Like
async function toggleLike(postId, btn) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/posts/${postId}/like`, {
      method: 'PUT',
      headers: getHeaders()
    });
    const post = await res.json();
    const isLiked = post.likes.includes(currentUserId);

    btn.className = `like-btn ${isLiked ? 'liked' : ''}`;
    const svg = btn.querySelector('svg');
    svg.setAttribute('fill', isLiked ? 'currentColor' : 'none');
    btn.querySelector('span').textContent = post.likes.length;
  } catch {
    showToast('Failed to update like', 'error');
  }
}

// Delete
async function deletePost(postId, btn) {
  if (!confirm('Delete this post?')) return;
  try {
    await fetch(`${BACKEND_URL}/api/posts/${postId}`, { method: 'DELETE', headers: getHeaders() });
    btn.closest('.pin-card').remove();
    showToast('Post deleted');
  } catch {
    showToast('Failed to delete post', 'error');
  }
}

// Profile nav
function viewProfile(userId) {
  window.location.href = `/profile.html?id=${userId}`;
}

// Search
let searchTimeout;
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  const q = e.target.value.trim();
  if (q.length < 2) { searchResults.classList.remove('active'); return; }

  searchTimeout = setTimeout(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/users/search?q=${encodeURIComponent(q)}`, { headers: getHeaders() });
      const users = await res.json();

      if (users.length === 0) {
        searchResults.innerHTML = '<div style="padding:16px;color:var(--text-muted);text-align:center">No users found</div>';
      } else {
        searchResults.innerHTML = users.map(u => `
          <div class="search-result-item" onclick="viewProfile('${u._id}')">
            <img src="${u.profilePic}" alt="${u.username}">
            <span>${escapeHtml(u.username)}</span>
          </div>
        `).join('');
      }
      searchResults.classList.add('active');
    } catch { searchResults.classList.remove('active'); }
  }, 300);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-container')) searchResults.classList.remove('active');
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = '/';
});

loadFeed();
