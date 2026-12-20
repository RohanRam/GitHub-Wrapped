const API = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:4000' : '');
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
  return body;
}
export const api = {
  health: async (timeoutMs = 8000) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${API}/health`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) return false;
      const body = await response.json().catch(() => ({}));
      return Boolean(body?.ok);
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  },
  me: () => request('/api/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  generate: (year) => request(`/api/recaps/${year}/generate`, { method: 'POST' }),
  recap: (year) => request(`/api/recaps/${year}`),
  publish: (year, isPublic) => request(`/api/recaps/${year}/visibility`, { method: 'PATCH', body: JSON.stringify({ isPublic }) }),
  publicRecap: (username, year) => request(`/api/public/${encodeURIComponent(username)}/${year}`),
  deleteAccount: () => request('/api/account', { method: 'DELETE' }),
};
export const githubLoginUrl = `${API}/auth/github`;
