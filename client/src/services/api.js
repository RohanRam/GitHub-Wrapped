const API = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:4000' : '');
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
  return body;
}
export const api = {
  me: () => request('/api/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  generate: (year) => request(`/api/recaps/${year}/generate`, { method: 'POST' }),
  recap: (year) => request(`/api/recaps/${year}`),
  publish: (year, isPublic) => request(`/api/recaps/${year}/visibility`, { method: 'PATCH', body: JSON.stringify({ isPublic }) }),
  publicRecap: (username, year) => request(`/api/public/${encodeURIComponent(username)}/${year}`),
  deleteAccount: () => request('/api/account', { method: 'DELETE' }),
};
export const githubLoginUrl = `${API}/auth/github`;
