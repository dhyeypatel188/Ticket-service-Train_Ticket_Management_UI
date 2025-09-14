import { getAuth, saveAuth } from './Auth';

// Base URL for API calls
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Store if a refresh token request is in progress to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
// Queue of failed requests waiting for token refresh
let failedQueue = [];

/**
 * Process the queue of failed requests after token refresh
 * @param {string} token - New access token
 */
const processQueue = (token) => {
  failedQueue.forEach(prom => {
    prom.resolve(token);
  });
  failedQueue = [];
}

const refreshToken = async () => {
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;
  try {
    const auth = getAuth();
    if (!auth?.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${BASE_URL}/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: auth.refreshToken })
    });

    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }

    const data = await response.json();
    saveAuth(data);
    processQueue(data.token);
    isRefreshing = false;
    return data;
  } catch (error) {
    failedQueue.forEach(prom => {
      prom.reject(error);
    });
    failedQueue = [];
    isRefreshing = false;
    throw error;
  }
};


const requestWithRetry = async (url, options) => {
  // Only attempt token refresh if the original request had an Authorization header
  const hadAuthHeader = !!(options?.headers && (options.headers.Authorization || options.headers['Authorization']));
  const response = await fetch(url, options);

  if (response.status === 401 && hadAuthHeader) {
    try {
      const newTokenData = await refreshToken();
      const authHeader = `Bearer ${newTokenData.token}`;
      options.headers = {
        ...options.headers,
        'Authorization': authHeader
      };
      return fetch(url, options);
    } catch (error) {
      // Return the original 401 response so the caller can parse the server-provided error message
      return response;
    }
  }
  return response;
};


export const get = async (endpoint, options = {}) => {
  const auth = getAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(auth?.token && { 'Authorization': `Bearer ${auth.token}` }),
    ...(options.headers || {})
  };

  const response = await requestWithRetry(`${BASE_URL}${endpoint}`, {
    method: 'GET',
    headers,
    ...options
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'API request failed');
  }

  return response.json();
};


export const post = async (endpoint, data, options = {}) => {
  const auth = getAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(auth?.token && { 'Authorization': `Bearer ${auth.token}` }),
    ...(options.headers || {})
  };

  const response = await requestWithRetry(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    ...options
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message =
      errorData?.responseStatusList?.statusList?.[0]?.statusDesc ||
      errorData?.statusDesc ||
      errorData?.message ||
      errorData?.error ||
      (response.status === 401 ? 'Invalid credentials' : '') ||
      'API request failed';
    throw new Error(message);
  }

  return response.json();
};

/**
 * Makes a PUT request to the specified endpoint
 * @param {string} endpoint - API endpoint to call
 * @param {Object} data - Data to send in the request body
 * @param {Object} options - Additional fetch options
 * @returns {Promise<Object>} Response data
 */
export const put = async (endpoint, data, options = {}) => {
  const auth = getAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(auth?.token && { 'Authorization': `Bearer ${auth.token}` }),
    ...(options.headers || {})
  };

  const response = await requestWithRetry(`${BASE_URL}${endpoint}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(data),
    ...options
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'API request failed');
  }

  return response.json();
};

/**
 * Makes a DELETE request to the specified endpoint
 * @param {string} endpoint - API endpoint to call
 * @param {Object} options - Additional fetch options
 * @returns {Promise<Object>} Response data
 */
export const del = async (endpoint, options = {}) => {
  const auth = getAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(auth?.token && { 'Authorization': `Bearer ${auth.token}` }),
    ...(options.headers || {})
  };

  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const response = await requestWithRetry(url, {
    method: 'DELETE',
    headers,
    ...options
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'API request failed');
  }

  return response.json();
};
