import { useCallback } from 'react';
import { animatedToast } from '@/components/ui/animated-toast';
import { logger } from '@/lib/logger';

interface ErrorHandlerOptions {
  showToast?: boolean;
  logError?: boolean;
  fallbackMessage?: string;
}

interface ErrorDetails {
  error: Error;
  context?: string;
  timestamp: string;
  url: string;
  userAgent: string;
}

export const useErrorHandler = () => {
  const handleError = useCallback((
    error: Error | unknown,
    context?: string,
    options: ErrorHandlerOptions = {}
  ) => {
    const {
      showToast = true,
      logError = true,
      fallbackMessage = 'Algo deu errado. Tente novamente.'
    } = options;

    // Normalizar erro
    const normalizedError = error instanceof Error 
      ? error 
      : new Error(String(error));

    // Detalhes do erro
    const errorDetails: ErrorDetails = {
      error: {
        name: normalizedError.name,
        message: normalizedError.message,
        stack: normalizedError.stack || ''
      } as Error,
      context,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    // Log do erro
    if (logError) {
      logger.error('🚨 Erro capturado:', errorDetails);
    }

    // Salvar no localStorage para debugging
    try {
      const errorId = `async_error_${Date.now()}`;
      localStorage.setItem(errorId, JSON.stringify(errorDetails));
      
      // Limpar erros antigos (manter apenas os últimos 10)
      const allKeys = Object.keys(localStorage);
      const errorKeys = allKeys
        .filter(key => key.startsWith('async_error_'))
        .sort()
        .reverse();
      
      if (errorKeys.length > 10) {
        errorKeys.slice(10).forEach(key => {
          localStorage.removeItem(key);
        });
      }
    } catch (e) {
      logger.warn('Não foi possível salvar erro no localStorage:', e);
    }

    // Mostrar toast
    if (showToast) {
      const message = getErrorMessage(normalizedError);
      animatedToast.error(message || fallbackMessage, {
        description: context ? `Contexto: ${context}` : undefined,
        haptic: true
      });
    }

    // Retornar detalhes para uso opcional
    return errorDetails;
  }, []);

  const handleAsyncError = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    context?: string,
    options?: ErrorHandlerOptions
  ): Promise<T | null> => {
    try {
      return await asyncFn();
    } catch (error) {
      handleError(error, context, options);
      return null;
    }
  }, [handleError]);

  const createErrorHandler = useCallback((
    context: string,
    options?: ErrorHandlerOptions
  ) => {
    return (error: Error | unknown) => handleError(error, context, options);
  }, [handleError]);

  return {
    handleError,
    handleAsyncError,
    createErrorHandler
  };
};

// Função para extrair mensagens de erro amigáveis
function getErrorMessage(error: Error): string {
  const message = error.message.toLowerCase();

  // Erros de rede
  if (message.includes('network') || message.includes('fetch')) {
    return 'Problema de conexão. Verifique sua internet.';
  }

  // Erros de timeout
  if (message.includes('timeout')) {
    return 'A operação demorou muito. Tente novamente.';
  }

  // Erros de autorização
  if (message.includes('unauthorized') || message.includes('401')) {
    return 'Sessão expirada. Faça login novamente.';
  }

  // Erros de permissão
  if (message.includes('forbidden') || message.includes('403')) {
    return 'Você não tem permissão para esta ação.';
  }

  // Erros de não encontrado
  if (message.includes('not found') || message.includes('404')) {
    return 'Recurso não encontrado.';
  }

  // Erros de servidor
  if (message.includes('500') || message.includes('server')) {
    return 'Erro no servidor. Tente novamente em alguns minutos.';
  }

  // Erros de validação
  if (message.includes('validation') || message.includes('invalid')) {
    return 'Dados inválidos. Verifique as informações.';
  }

  // Retornar mensagem original se não houver correspondência
  return error.message;
}