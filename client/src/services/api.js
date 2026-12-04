const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ACCESS_TOKEN_KEY = 'skillswap_token';
const REFRESH_TOKEN_KEY = 'skillswap_refresh_token';

export const getStoredToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);
export const getStoredRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const setStoredTokens = ({ token, accessToken, refreshToken } = {}) => {
  const nextAccess = accessToken || token;
  if (nextAccess) {
    localStorage.setItem(ACCESS_TOKEN_KEY, nextAccess);
  }
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const clearStoredTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

let refreshPromise = null;

async function refreshAccessSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = getStoredRefreshToken();
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      });

      if (!response.ok) {
        clearStoredTokens();
        return false;
      }

      const data = await response.json();
      setStoredTokens(data);
      return true;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

const SKIP_REFRESH_ENDPOINTS = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
]);

/**
 * Reusable Fetch API wrapper handling JSON payloads, auth headers/cookies,
 * automatic refresh-token retry on 401, HTTP errors, and network failures.
 */
async function request(endpoint, options = {}, hasRetried = false) {
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error(
      'Network error: Unable to reach the SkillSwap server. Please ensure the backend is running.'
    );
  }

  // Automatically attempt a one-time token refresh if access token expired (401)
  if (
    response.status === 401 &&
    !hasRetried &&
    !SKIP_REFRESH_ENDPOINTS.has(endpoint)
  ) {
    const refreshed = await refreshAccessSession();
    if (refreshed) {
      return request(endpoint, options, true);
    }
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const errorMessage =
      data?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  refresh: (refreshToken) =>
    request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
    }),
  logout: (refreshToken) =>
    request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
    }),
  getMe: () => request('/auth/me'),
};

export const skillsApi = {
  getAll: ({ search = '', category = '' } = {}) => {
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (category && category !== 'All') params.append('category', category);
    const query = params.toString();
    return request(`/skills${query ? `?${query}` : ''}`);
  },
  getMine: () => request('/skills/mine'),
  getById: (id) => request(`/skills/${id}`),
  create: (payload) =>
    request('/skills', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    request(`/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    request(`/skills/${id}`, {
      method: 'DELETE',
    }),
};

export const requestsApi = {
  create: (payload) =>
    request('/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getIncoming: () => request('/requests/incoming'),
  getOutgoing: () => request('/requests/outgoing'),
  updateStatus: (id, status) =>
    request(`/requests/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export const healthApi = {
  check: () => request('/health'),
};
