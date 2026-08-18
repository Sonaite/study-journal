// src/services/api.js

// Detecta automaticamente se está acessando via IP da rede ou localhost
const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  // Se o hostname não for localhost (ex: é 192.168.1.7), usa ele com a porta 8080
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return `http://${hostname}:8080/api`;
  }
  return 'http://localhost:8080/api';
};

const API_BASE_URL = getApiBaseUrl();

/**
 * Função utilitária global para lidar com requisições HTTP de forma padronizada.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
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
      throw new Error(data.message || 'Erro na comunicação com o servidor.');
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
};