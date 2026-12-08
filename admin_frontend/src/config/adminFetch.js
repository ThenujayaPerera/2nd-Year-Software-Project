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

export function getAdminRequestErrorMessage(response, action) {
  if (response.status === 401) {
    return 'Your administrator session is invalid or expired. Sign out and sign in again.';
  }
  if (response.status === 403) {
    return 'Your administrator account does not have permission to perform this action.';
  }
  if (response.status === 400) {
    return `Please check the information and try again. Could not ${action}.`;
  }
  if (response.status === 404) {
    return `The requested record was not found. Could not ${action}.`;
  }
  return `Could not ${action} (HTTP ${response.status}). Please try again.`;
}

export async function fetchAdminJson(input, action) {
  const response = await fetchWithAdminAuth(input);
  if (!response.ok) {
    throw new Error(getAdminRequestErrorMessage(response, action));
  }
  return response.json();
}
