const BACKEND_URL = 'https://snapgallery-jkz1.onrender.com';
const token = localStorage.getItem('token');

if (!token) window.location.href = '/';

const uploadZone = document.getElementById('uploadZone');
const imageInput = document.getElementById('imageInput');
const uploadBtn = document.getElementById('uploadBtn');
const errorAlert = document.getElementById('errorAlert');
const successAlert = document.getElementById('successAlert');

let selectedFile = null;

function showError(msg) {
  errorAlert.textContent = msg;
  errorAlert.style.display = 'block';
  successAlert.style.display = 'none';
  setTimeout(() => { errorAlert.style.display = 'none'; }, 4000);
}

function showSuccess(msg) {
  successAlert.textContent = msg;
  successAlert.style.display = 'block';
  errorAlert.style.display = 'none';
  setTimeout(() => { successAlert.style.display = 'none'; }, 4000);
}

// Click to upload
uploadZone.addEventListener('click', () => imageInput.click());

// Drag and drop
uploadZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadZone.style.borderColor = 'var(--accent)';
  uploadZone.style.background = 'var(--accent-soft)';
});

uploadZone.addEventListener('dragleave', () => {
  uploadZone.style.borderColor = '';
  uploadZone.style.background = '';
});

uploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadZone.style.borderColor = '';
  uploadZone.style.background = '';
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    handleFile(file);
  } else {
    showError('Please select a valid image file');
  }
});

imageInput.addEventListener('change', (e) => {
  if (e.target.files[0]) handleFile(e.target.files[0]);
});

function handleFile(file) {
  if (file.size > 5 * 1024 * 1024) {
    showError('Image must be under 5MB');
    return;
  }

  selectedFile = file;
  uploadBtn.disabled = false;

  const reader = new FileReader();
  reader.onload = (e) => {
    uploadZone.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    uploadZone.classList.add('has-preview');
  };
  reader.readAsDataURL(file);
}

uploadBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  uploadBtn.disabled = true;
  uploadBtn.innerHTML = '<div class="spinner"></div> Uploading...';

  const formData = new FormData();
  formData.append('image', selectedFile);
  formData.append('caption', document.getElementById('caption').value);

  try {
    const res = await fetch(`${BACKEND_URL}/api/posts`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    showSuccess('Pin published!');
    selectedFile = null;
    uploadZone.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
      <p>Click or drag to upload an image</p>
      <small>JPG, PNG, WEBP — Max 5MB</small>
    `;
    uploadZone.classList.remove('has-preview');
    document.getElementById('caption').value = '';

    setTimeout(() => { window.location.href = '/feed.html'; }, 1500);
  } catch (err) {
    showError(err.message || 'Upload failed');
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
      Publish Pin
    `;
  }
});
