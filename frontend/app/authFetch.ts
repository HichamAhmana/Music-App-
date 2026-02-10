// authFetch.ts

export async function authFetch(url: string, options: RequestInit = {}) {
  const accessToken = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken') || localStorage.getItem('authToken');
  const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');

  // Attach access token
  options.headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${accessToken}`,
  };

  let response = await fetch(url, options);

  if (response.status === 401 && refreshToken) {
    // Try to refresh token
    const refreshRes = await fetch('/api/token/refresh/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    });
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      localStorage.setItem('accessToken', data.access);
      sessionStorage.setItem('accessToken', data.access);
      // Retry original request with new token
      options.headers = {
        ...(options.headers || {}),
        Authorization: `Bearer ${data.access}`,
      };
      response = await fetch(url, options);
    } else {
      // Both tokens expired, redirect to login
      window.location.href = '/login';
    }
  }
  return response;
}

// Helper to decode JWT and get expiration
function parseJwt(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

let silentRefreshTimeout: ReturnType<typeof setTimeout> | null = null;

export function scheduleSilentRefresh() {
  const accessToken = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken') || localStorage.getItem('authToken');
  const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
  if (!accessToken || !refreshToken) return;
  const payload = parseJwt(accessToken);
  if (!payload || !payload.exp) return;
  const exp = payload.exp * 1000; // ms
  const now = Date.now();
  // Refresh 2 minutes before expiry, but not less than 10 seconds from now
  const refreshIn = Math.max(exp - now - 2 * 60 * 1000, 10000);
  if (silentRefreshTimeout) clearTimeout(silentRefreshTimeout);
  silentRefreshTimeout = setTimeout(async () => {
    // Try to refresh silently
    const refreshResponse = await fetch('/api/token/refresh/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    });
    if (refreshResponse.ok) {
      const data = await refreshResponse.json();
      if (data.access) {
        localStorage.setItem('accessToken', data.access);
        sessionStorage.setItem('accessToken', data.access);
        // Schedule next refresh
        scheduleSilentRefresh();
      }
    } else {
      // If refresh fails, do nothing (authFetch will handle on next API call)
    }
  }, refreshIn);
}
// Call scheduleSilentRefresh() after login or on app load if tokens exist. 