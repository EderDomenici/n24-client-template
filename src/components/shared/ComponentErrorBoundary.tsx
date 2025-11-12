import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';
import { logger } from '@/lib/logger';

interface ComponentErrorBoundaryProps {
  children: React.ReactNode;
  componentName?: string;
  showDetails?: boolean;
}

const ComponentErrorFallback: React.FC<{ componentName?: string; onRetry?: () => void }> = ({ 
  componentName = 'Componente', 
  onRetry 
}) => {
  return (
    <Card className="border-destructive/20 bg-destructive/5">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-destructive/10 rounded-full">
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-destructive">
              Erro no {componentName}
            </h4>
            <p className="text-xs text-muted-foreground">
              Este componente encontrou um problema
            </p>
          </div>

          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="text-xs border-destructive/20 hover:bg-destructive/10"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Tentar Novamente
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const ComponentErrorBoundary: React.FC<ComponentErrorBoundaryProps> = ({ 
  children, 
  componentName,
  showDetails = false 
}) => {
  const [retryKey, setRetryKey] = React.useState(0);

  const handleRetry = () => {
    setRetryKey(prev => prev + 1);
  };

  return (
    <ErrorBoundary
      key={retryKey}
      fallback={
        <ComponentErrorFallback 
          componentName={componentName}
          onRetry={handleRetry}
        />
      }
      onError={(error, errorInfo) => {
        if (showDetails) {
          logger.error(`Erro no componente ${componentName}:`, error, errorInfo);
        }
      }}
    >
      {children}
    </ErrorBoundary>
  );
};

export default ComponentErrorBoundary;