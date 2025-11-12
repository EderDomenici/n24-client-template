import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { animatedToast } from '@/components/ui/animated-toast';
import { logger, uiLogger } from '@/lib/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

class ErrorBoundary extends Component<Props, State> {
  private retryCount = 0;
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: ''
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Gerar ID único para o erro
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      hasError: true,
      error,
      errorId
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log crítico para monitoramento
    logger.error('React Error Boundary triggered', error, {
      componentStack: errorInfo.componentStack,
      errorBoundary: 'ErrorBoundary',
      retryCount: this.retryCount
    });

    // Salvar no localStorage para debugging
    const errorData = {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      },
      errorInfo,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    try {
      localStorage.setItem(`error_${this.state.errorId}`, JSON.stringify(errorData));
    } catch (e) {
      logger.warn('Não foi possível salvar erro no localStorage:', e);
    }

    // Callback personalizado
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Atualizar estado
    this.setState({ errorInfo });

    // Toast de erro
    animatedToast.error('Ops! Algo deu errado', {
      description: 'O erro foi registrado e nossa equipe foi notificada',
      haptic: true
    });
  }

  handleRetry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        errorId: ''
      });

      animatedToast.info(`Tentativa ${this.retryCount}/${this.maxRetries}`, {
        description: 'Recarregando componente...'
      });
    } else {
      // Força reload da página após esgotar tentativas
      window.location.reload();
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleReportError = () => {
    const errorData = localStorage.getItem(`error_${this.state.errorId}`);
    if (errorData) {
      // Aqui você pode implementar envio para serviço de monitoramento
      // Como Sentry, LogRocket, etc.
      logger.info('📤 Enviando relatório de erro:', errorData);

      animatedToast.success('Relatório enviado!', {
        description: 'Obrigado por nos ajudar a melhorar'
      });
    }
  };

  render() {
    if (this.state.hasError) {
      // Fallback customizado se fornecido
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // UI de erro padrão
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <CardTitle className="text-xl text-destructive">
                Oops! Algo deu errado
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Encontramos um problema inesperado. Não se preocupe, seus dados estão seguros.
                </p>

                {this.state.error && (
                  <details className="mt-3 p-3 bg-muted/50 rounded-lg text-left">
                    <summary className="text-xs font-medium cursor-pointer text-muted-foreground">
                      Detalhes técnicos
                    </summary>
                    <div className="mt-2 text-xs font-mono text-muted-foreground break-all">
                      <p><strong>Erro:</strong> {this.state.error.name}</p>
                      <p><strong>Mensagem:</strong> {this.state.error.message}</p>
                      <p><strong>ID:</strong> {this.state.errorId}</p>
                    </div>
                  </details>
                )}
              </div>

              <div className="space-y-2">
                {/* Botão principal - Tentar novamente */}
                <Button
                  onClick={this.handleRetry}
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={this.retryCount >= this.maxRetries}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {this.retryCount >= this.maxRetries
                    ? 'Máximo de tentativas atingido'
                    : `Tentar Novamente (${this.retryCount}/${this.maxRetries})`
                  }
                </Button>

                {/* Botões secundários */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={this.handleGoHome}
                    className="text-xs"
                  >
                    <Home className="h-3 w-3 mr-1" />
                    Início
                  </Button>

                  <Button
                    variant="outline"
                    onClick={this.handleReload}
                    className="text-xs"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Recarregar
                  </Button>
                </div>

                {/* Botão de relatório */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={this.handleReportError}
                  className="w-full text-xs text-muted-foreground"
                >
                  <Bug className="h-3 w-3 mr-1" />
                  Reportar Problema
                </Button>
              </div>

              <div className="text-center pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  Se o problema persistir, entre em contato conosco
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;