import { API_BASE_URL } from './api';

export function fetchWithAdminAuth(input, init = {}) {
  const headers = new Headers(input instanceof Request ? input.headers : undefined);
  new Headers(init.headers).forEach((value, key) => headers.set(key, value));

  const requestUrl = typeof input === 'string' || input instanceof URL ? input : input.url;
  const apiOrigin = new URL(API_BASE_URL, window.location.origin).origin;
  const targetOrigin = new URL(requestUrl, window.location.origin).origin;

  if (targetOrigin === apiOrigin) {
    try {
      const session = JSON.parse(localStorage.getItem('nvshop_admin_session') || 'null');
      if (session?.token) {
        headers.set('Authorization', `Bearer ${session.token}`);
      }
    } catch (error) {
      console.error('Unable to read the administrator session.', error);
    }
  }

  return window.fetch(input, { ...init, headers });
}
