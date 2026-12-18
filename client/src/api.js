const TOKEN_KEY = 'spotify_clone_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json()
    : { message: await res.text() };

  if (!res.ok) {
    throw new Error(data.message || data.error || `Request failed (${res.status})`);
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  getMe: () => request('/api/auth/me'),

  // Music & Albums
  getMusics: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/music${qs ? `?${qs}` : ''}`);
  },
  getAlbums: () => request('/api/music/albums'),
  getAlbumById: (albumId) => request(`/api/music/albums/${albumId}`),
  search: (q) => request(`/api/music/search?q=${encodeURIComponent(q)}`),
  toggleLike: (musicId) => request(`/api/music/like/${musicId}`, { method: 'POST' }),
  getLiked: () => request('/api/music/liked'),

  // Artist Uploads
  uploadMusic: (formData) =>
    request('/api/music/upload', { method: 'POST', body: formData }),
  createAlbum: (formData) =>
    request('/api/music/album', { method: 'POST', body: formData }),
};

export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
