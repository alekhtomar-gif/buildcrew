import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'buildcrew_token';

const listeners = new Set();
let activeSlowRequests = 0;
let wakeMessage = '';

function notifyWakeListeners() {
  const payload = {
    isWaking: activeSlowRequests > 0,
    message: wakeMessage,
  };
  listeners.forEach((cb) => cb(payload));
}

export function subscribeServerWake(callback) {
  listeners.add(callback);
  callback({
    isWaking: activeSlowRequests > 0,
    message: wakeMessage,
  });
  return () => listeners.delete(callback);
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 22000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track slow requests (e.g., Render free-tier cold starts) & attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    config._wakeTimer = setTimeout(() => {
      config._countedAsSlow = true;
      activeSlowRequests += 1;
      wakeMessage = 'Waking up cloud server... please wait a moment';
      notifyWakeListeners();
    }, 2200);

    return config;
  },
  (error) => Promise.reject(error)
);

function clearWakeTracking(config) {
  if (!config) return;
  if (config._wakeTimer) {
    clearTimeout(config._wakeTimer);
    config._wakeTimer = null;
  }
  if (config._countedAsSlow) {
    config._countedAsSlow = false;
    activeSlowRequests = Math.max(0, activeSlowRequests - 1);
    if (activeSlowRequests === 0) {
      wakeMessage = '';
    }
    notifyWakeListeners();
  }
}

api.interceptors.response.use(
  (response) => {
    clearWakeTracking(response.config);
    return response;
  },
  async (error) => {
    const config = error.config;
    clearWakeTracking(config);

    const isColdStartFailure =
      !error.response ||
      error.code === 'ECONNABORTED' ||
      [502, 503, 504].includes(error.response?.status);

    const isRetryableMethod =
      config && (config.method === 'get' || config.url?.includes('/auth/login'));

    if (config && isColdStartFailure && isRetryableMethod && (config._retryCount || 0) < 2) {
      config._retryCount = (config._retryCount || 0) + 1;
      activeSlowRequests += 1;
      wakeMessage = `Waking up cloud server (retry ${config._retryCount}/2)... please wait a moment`;
      notifyWakeListeners();

      await new Promise((resolve) => setTimeout(resolve, 2000 * config._retryCount));

      activeSlowRequests = Math.max(0, activeSlowRequests - 1);
      if (activeSlowRequests === 0) wakeMessage = '';
      notifyWakeListeners();

      return api(config);
    }

    return Promise.reject(error);
  }
);

// Extract readable API error message helper
export const getApiErrorMessage = (error, fallback = 'Something went wrong') => {
  if (!error?.response && (error?.code === 'ECONNABORTED' || error?.message === 'Network Error')) {
    return 'Cloud server is still waking up or unreachable. Please try again in a moment.';
  }
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.message ||
    error?.message ||
    fallback
  );
};

export default api;
