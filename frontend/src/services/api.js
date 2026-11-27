const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ROOT_URL = API_BASE.replace(/\/api\/?$/, '');

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg =
      (data && data.message) ||
      (data && data.errors && data.errors.join(', ')) ||
      'An unexpected error occurred';
    throw new Error(errorMsg);
  }

  return data;
};

export const api = {
  // Check API health and diagnostics
  async checkHealth() {
    const res = await fetch(`${ROOT_URL}/health`);
    return handleResponse(res);
  },

  // Create short link
  async createLink({ originalUrl, customAlias, expiresAt }) {
    const res = await fetch(`${API_BASE}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl, customAlias, expiresAt }),
    });
    return handleResponse(res);
  },

  // Fetch list of links
  async getLinks(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await fetch(`${API_BASE}/links${query}`);
    return handleResponse(res);
  },

  // Delete a short link
  async deleteLink(code) {
    const res = await fetch(`${API_BASE}/links/${code}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Get link analytics
  async getAnalytics(code) {
    const res = await fetch(`${API_BASE}/analytics/${code}`);
    return handleResponse(res);
  },

  // Get platform overview statistics
  async getOverviewStats() {
    const res = await fetch(`${API_BASE}/analytics/overview`);
    return handleResponse(res);
  },
};
