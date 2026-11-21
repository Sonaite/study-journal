// src/services/api.js

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '');
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

let csrfToken = null;
let csrfTokenPromise = null;

async function loadCsrfToken() {
  const response = await fetch(`${API_BASE_URL}/autenticacao/csrf`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    const error = new Error('Não foi possível iniciar uma sessão segura.');
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  if (typeof data.token !== 'string' || !data.token) {
    throw new Error('O servidor não retornou o token CSRF esperado.');
  }

  csrfToken = data.token;
  return csrfToken;
}

async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  if (!csrfTokenPromise) {
    csrfTokenPromise = loadCsrfToken().finally(() => {
      csrfTokenPromise = null;
    });
  }
  return csrfTokenPromise;
}

/**
 * Função utilitária global para lidar com requisições HTTP de forma padronizada.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const method = options.method || 'GET';
  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (!SAFE_METHODS.has(method.toUpperCase())) {
    headers['X-CSRF-TOKEN'] = await getCsrfToken();
  }

  const config = {
    ...options,
    method,
    headers,
    credentials: 'include',
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    if (response.status === 204) return null;

    const contentType = response.headers.get('content-type');
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    if (!response.ok) {
      if (response.status === 403) csrfToken = null;
      const error = new Error(data.message || 'Erro na comunicação com o servidor.');
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`Erro na rota [${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
  patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body }), 
  clearCsrfToken: () => {
    csrfToken = null;
  },
};