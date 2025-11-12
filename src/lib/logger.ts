import log from 'loglevel';

// Configurar nível de log baseado no ambiente
const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;

// Configurar nível de log
if (isDevelopment) {
  log.setLevel('debug');
} else if (isProduction) {
  log.setLevel('warn'); // Apenas warnings e erros em produção
} else {
  log.setLevel('info');
}

// Criar logger customizado com contexto
class Logger {
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  private formatMessage(level: string, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const contextStr = this.context ? `[${this.context}]` : '';
    const dataStr = data ? ` ${JSON.stringify(data)}` : '';
    return `${timestamp} ${level.toUpperCase()} ${contextStr} ${message}${dataStr}`;
  }

  debug(message: string, data?: any) {
    if (isDevelopment) {
      log.debug(this.formatMessage('debug', message, data));
    }
  }

  info(message: string, data?: any) {
    log.info(this.formatMessage('info', message, data));
  }

  warn(message: string, data?: any) {
    log.warn(this.formatMessage('warn', message, data));
  }

  error(message: string, error?: Error | any, data?: any) {
    const errorData = error instanceof Error 
      ? { message: error.message, stack: error.stack, ...data }
      : { error, ...data };
    
    log.error(this.formatMessage('error', message, errorData));
    
    // Em produção, enviar erros para serviço de monitoramento
    if (isProduction) {
      this.sendToMonitoring('error', message, errorData);
    }
  }

  private sendToMonitoring(level: string, message: string, data: any) {
    // Aqui você pode integrar com Sentry, LogRocket, etc.
    // Por enquanto, apenas salvar no localStorage para debug
    try {
      const logEntry = {
        timestamp: new Date().toISOString(),
        level,
        context: this.context,
        message,
        data,
        url: window.location.href,
        userAgent: navigator.userAgent
      };
      
      const logs = JSON.parse(localStorage.getItem('n24-error-logs') || '[]');
      logs.push(logEntry);
      
      // Manter apenas os últimos 50 logs
      if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
      }
      
      localStorage.setItem('n24-error-logs', JSON.stringify(logs));
    } catch (e) {
      // Falha silenciosa se não conseguir salvar
    }
  }

  // Método para limpar logs antigos
  static clearLogs() {
    localStorage.removeItem('n24-error-logs');
  }

  // Método para exportar logs (útil para debug)
  static exportLogs(): any[] {
    try {
      return JSON.parse(localStorage.getItem('n24-error-logs') || '[]');
    } catch {
      return [];
    }
  }
}

// Factory function para criar loggers
export const createLogger = (context: string) => new Logger(context);

// Loggers pré-configurados para áreas principais
export const apiLogger = createLogger('API');
export const authLogger = createLogger('AUTH');
export const cartLogger = createLogger('CART');
export const productLogger = createLogger('PRODUCT');
export const orderLogger = createLogger('ORDER');
export const dashboardLogger = createLogger('DASHBOARD');
export const uiLogger = createLogger('UI');

// Logger padrão
export const logger = createLogger('APP');

export default logger;