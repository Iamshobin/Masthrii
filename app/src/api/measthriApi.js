const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://192.168.137.1:8000/api/v1';

const DEFAULT_TIMEOUT_MS = 4000;

let authToken = null;
let onUnauthorized = null;

export function setAuth(token, handleUnauthorized) {
  authToken = token || null;
  onUnauthorized = handleUnauthorized || null;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs / 1000}s`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function request(path, options = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...fetchOptions } = options;

  const response = await fetchWithTimeout(
    `${API_BASE_URL}${path}`,
    {
      ...fetchOptions,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(headers || {}),
      },
    },
    timeoutMs
  );

  if (!response.ok) {
    if (response.status === 401 && authToken) onUnauthorized?.();
    const text = await response.text().catch(() => '');
    throw new Error(`API ${response.status}: ${text || response.statusText}`);
  }

  return response.json();
}

export const measthriApi = {
  baseUrl: API_BASE_URL,
  health: (timeoutMs = 2500) =>
    fetchWithTimeout(
      `${API_BASE_URL.replace(/\/api\/v1$/, '')}/health`,
      {},
      timeoutMs
    ).then((r) => r.json()),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listProjects: () => request('/projects'),
  createProject: (payload) =>
    request('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createDailyLog: (payload) =>
    request('/daily-logs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  inspectQuality: (payload) =>
    request('/quality/inspect', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateRecoveryPlan: (payload) =>
    request('/recovery/plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getReportsSummary: (projectId = 'default-1') =>
    request(`/reports/summary?projectId=${encodeURIComponent(projectId)}`),
  syncQueue: (items) =>
    request('/sync/queue', {
      method: 'POST',
      body: JSON.stringify({ items }),
      timeoutMs: 8000,
    }),
};