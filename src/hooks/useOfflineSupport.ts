import { useState, useEffect } from 'react';
import { Product } from '@/types';
import { logger } from '@/lib/logger';

const CACHE_KEY = 'n24-products-cache';
const CACHE_TIMESTAMP_KEY = 'n24-products-cache-timestamp';
const CACHE_DURATION = 1000 * 60 * 30; // 30 minutos

export const useOfflineSupport = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [hasCache, setHasCache] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Verificar se há cache válido
    const cacheTimestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
    if (cacheTimestamp) {
      const isValid = Date.now() - parseInt(cacheTimestamp) < CACHE_DURATION;
      setHasCache(isValid);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const cacheProducts = (products: Product[]) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(products));
      localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
      setHasCache(true);
    } catch (error) {
      logger.warn('Erro ao salvar cache de produtos:', error);
    }
  };

  const getCachedProducts = (): Product[] | null => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
      
      if (!cached || !timestamp) return null;
      
      const isValid = Date.now() - parseInt(timestamp) < CACHE_DURATION;
      if (!isValid) {
        localStorage.removeItem(CACHE_KEY);
        localStorage.removeItem(CACHE_TIMESTAMP_KEY);
        setHasCache(false);
        return null;
      }
      
      return JSON.parse(cached);
    } catch (error) {
      logger.warn('Erro ao recuperar cache de produtos:', error);
      return null;
    }
  };

  const clearCache = () => {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(CACHE_TIMESTAMP_KEY);
    setHasCache(false);
  };

  return {
    isOnline,
    hasCache,
    cacheProducts,
    getCachedProducts,
    clearCache
  };
};

export default useOfflineSupport;