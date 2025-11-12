import { usePWA } from '@/hooks/usePWA';
import { Badge } from '@/components/ui/badge';
import { WifiOff, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';

const OfflineIndicator = () => {
  const { isOffline } = usePWA();
  const [showIndicator, setShowIndicator] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (isOffline) {
      setShowIndicator(true);
      setWasOffline(true);
    } else if (wasOffline) {
      // Mostrar "Conectado" por 3 segundos quando voltar online
      setShowIndicator(true);
      const timer = setTimeout(() => {
        setShowIndicator(false);
        setWasOffline(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOffline, wasOffline]);

  if (!showIndicator) return null;

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
      <Badge 
        variant={isOffline ? "destructive" : "default"}
        className={`
          px-3 py-1 text-xs font-medium shadow-lg
          ${isOffline 
            ? 'bg-destructive text-destructive-foreground' 
            : 'bg-secondary text-secondary-foreground'
          }
          animate-in slide-in-from-top-2 duration-300
        `}
      >
        {isOffline ? (
          <>
            <WifiOff className="h-3 w-3 mr-1" />
            Modo Offline
          </>
        ) : (
          <>
            <Wifi className="h-3 w-3 mr-1" />
            Conectado
          </>
        )}
      </Badge>
    </div>
  );
};

export default OfflineIndicator;