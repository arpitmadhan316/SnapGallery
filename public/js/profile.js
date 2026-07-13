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

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

const params = new URLSearchParams(window.location.search);
const profileId = params.get('id') || currentUserId;
const isOwnProfile = profileId === currentUserId;

async function loadProfile() {
  const loading = document.getElementById('loadingState');
  const content = document.getElementById('profileContent');

  try {
    const [userRes, postsRes] = await Promise.all([
      fetch(`${BACKEND_URL}/api/users/${profileId}`, { headers: getHeaders() }),
      fetch(`${BACKEND_URL}/api/posts/user/${profileId}`, { headers: getHeaders() })
    ]);

    if (userRes.status === 401) { localStorage.clear(); window.location.href = '/'; return; }

    const user = await userRes.json();
    const posts = await postsRes.json();

    loading.style.display = 'none';
    content.style.display = 'block';

    document.getElementById('profileAvatar').src = user.profilePic;
    document.getElementById('profileUsername').textContent = user.username;
    const emailEl = document.getElementById('profileEmail');
    if (user.email) {
      emailEl.textContent = user.email;
      emailEl.style.display = '';
    } else {
      emailEl.style.display = 'none';
    }
    document.getElementById('postsCount').textContent = posts.length;
    document.getElementById('followersCount').textContent = user.followers.length;
    document.getElementById('followingCount').textContent = user.following.length;
    document.title = `SnapGallery — ${user.username}`;

    // Follow button
    const actions = document.getElementById('profileActions');
    if (!isOwnProfile) {
      const isFollowing = user.followers.some(f => (f._id || f) === currentUserId);
      actions.innerHTML = `
        <button class="btn ${isFollowing ? 'btn-secondary' : 'btn-primary'} btn-sm" id="followBtn" style="width:auto;margin:0 auto;">
          ${isFollowing ? 'Unfollow' : 'Follow'}
        </button>
      `;
      document.getElementById('followBtn').addEventListener('click', () => handleFollow());
    }

    // Posts grid
    const grid = document.getElementById('postsGrid');
    if (posts.length === 0) {
      document.getElementById('emptyPosts').style.display = 'block';
    } else {
      grid.innerHTML = posts.map(post => `
        <div class="pin-card fade-in">
          <img src="${post.imageUrl}" alt="${post.caption || 'Pin'}" loading="lazy">
          <div class="pin-info">
            ${post.caption ? `<p class="pin-caption">${escapeHtml(post.caption)}</p>` : ''}
            <div class="pin-meta">
              <div class="pin-actions">
                <button class="like-btn ${post.likes.includes(currentUserId) ? 'liked' : ''}" onclick="toggleLike('${post._id}', this)">
                  <svg viewBox="0 0 24 24" fill="${post.likes.includes(currentUserId) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  <span>${post.likes.length}</span>
                </button>
                ${isOwnProfile ? `
                  <button class="delete-btn" onclick="deletePost('${post._id}', this)" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
  } catch {
    loading.innerHTML = '<p style="color:var(--text-secondary)">Failed to load profile</p>';
  }
}

async function handleFollow() {
  const btn = document.getElementById('followBtn');
  try {
    const res = await fetch(`${BACKEND_URL}/api/users/${profileId}/follow`, {
      method: 'PUT',
      headers: getHeaders()
    });
    const data = await res.json();

    btn.textContent = data.isFollowing ? 'Unfollow' : 'Follow';
    btn.className = `btn ${data.isFollowing ? 'btn-secondary' : 'btn-primary'} btn-sm`;
    btn.style.width = 'auto';
    btn.style.margin = '0 auto';
    document.getElementById('followersCount').textContent = data.followersCount;

    showToast(data.isFollowing ? 'Following!' : 'Unfollowed');
  } catch {
    showToast('Failed to update', 'error');
  }
}

async function toggleLike(postId, btn) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/posts/${postId}/like`, {
      method: 'PUT',
      headers: getHeaders()
    });
    const post = await res.json();
    const isLiked = post.likes.includes(currentUserId);

    btn.className = `like-btn ${isLiked ? 'liked' : ''}`;
    btn.querySelector('svg').setAttribute('fill', isLiked ? 'currentColor' : 'none');
    btn.querySelector('span').textContent = post.likes.length;
  } catch {
    showToast('Failed to update like', 'error');
  }
}

async function deletePost(postId, btn) {
  if (!confirm('Delete this post?')) return;
  try {
    await fetch(`${BACKEND_URL}/api/posts/${postId}`, { method: 'DELETE', headers: getHeaders() });
    btn.closest('.pin-card').remove();
    const count = document.getElementById('postsCount');
    count.textContent = parseInt(count.textContent) - 1;
    showToast('Post deleted');
  } catch {
    showToast('Failed to delete post', 'error');
  }
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = '/';
});

loadProfile();
