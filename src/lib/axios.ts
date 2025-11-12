import axios from 'axios';
import { apiLogger } from './logger';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 segundos de timeout
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  validateStatus: (status) => {
    return (status >= 200 && status < 300) || status === 304; // Allow 304 as a valid status
  },
});

// Interceptor para adicionar token de autenticação (se existir)
api.interceptors.request.use(
  (config) => {
    // Verificar se o usuário está autenticado
    const authData = localStorage.getItem('auth-storage');
    let isAuthenticated = false;
    
    if (authData) {
      try {
        const parsed = JSON.parse(authData);
        isAuthenticated = parsed.state?.isAuthenticated || false;
        
        // Se há token JWT, usar Bearer (caso a API mude para JWT no futuro)
        if (parsed.state?.token) {
          config.headers.Authorization = `Bearer ${parsed.state.token}`;
        }
      } catch (error) {
        apiLogger.error('Failed to parse auth data', error);
      }
    }
    
    // Log de requisições para monitoramento
    apiLogger.debug('API Request', {
      method: config.method?.toUpperCase(),
      url: `${config.baseURL}${config.url}`,
      hasAuth: isAuthenticated
    });
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    // Log de respostas bem-sucedidas (apenas em desenvolvimento)
    if (import.meta.env.DEV) {
      apiLogger.debug('API Response Success', {
        method: response.config.method?.toUpperCase(),
        url: response.config.url,
        status: response.status
      });
    }
    return response;
  },
  (error) => {
    // Log de erros de API (importante para monitoramento)
    apiLogger.error('API Error', error, {
      method: error.config?.method?.toUpperCase(),
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText
    });

    if (error.response?.status === 401) {
      apiLogger.warn('Unauthorized access - redirecting to login', {
        currentPath: window.location.pathname
      });
      
      // Só redirecionar se não estiver na página de login
      if (!window.location.pathname.includes('/admin/login')) {
        localStorage.removeItem('auth-storage');
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
