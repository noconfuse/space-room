/**
 * HTTP 客户端：统一封装 fetch，自动附带 JWT。
 */
const BASE = '/api';

export function getToken() {
  return localStorage.getItem('spaceroam_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('spaceroam_token', token);
  else localStorage.removeItem('spaceroam_token');
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || '请求失败');
    err.status = res.status;
    throw err;
  }
  return data;
}
