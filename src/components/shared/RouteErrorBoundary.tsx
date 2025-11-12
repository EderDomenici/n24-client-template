import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ArrowLeft, Home, RefreshCw } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';

interface RouteErrorBoundaryProps {
  children: React.ReactNode;
}

const RouteErrorFallback = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-lg text-destructive">
            Erro na Página
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">
              Não foi possível carregar esta página corretamente.
            </p>
            <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded font-mono">
              Rota: {location.pathname}
            </p>
          </div>

          <div className="space-y-2">
            {/* Botão principal - Voltar */}
            <Button 
              onClick={handleGoBack}
              className="w-full bg-primary hover:bg-primary/90"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            {/* Botões secundários */}
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant="outline" 
                onClick={handleGoHome}
                className="text-xs"
              >
                <Home className="h-3 w-3 mr-1" />
                Início
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleRetry}
                className="text-xs"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Tentar Novamente
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const RouteErrorBoundary: React.FC<RouteErrorBoundaryProps> = ({ children }) => {
  return (
    <ErrorBoundary fallback={<RouteErrorFallback />}>
      {children}
    </ErrorBoundary>
  );
};

export default RouteErrorBoundary;