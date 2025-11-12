import { useState, useEffect } from 'react';
import { Bell, BellOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { cn } from '@/lib/utils';

const PushNotificationPrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const { permission, isSupported, requestPermission, testNotification, isSubscribed } = usePushNotifications();

  useEffect(() => {
    // Verificar se já foi dispensado nesta sessão
    const dismissed = sessionStorage.getItem('notification-prompt-dismissed');
    if (dismissed) {
      setIsDismissed(true);
      return;
    }

    // Mostrar prompt apenas se:
    // 1. Notificações são suportadas
    // 2. Permissão ainda não foi concedida
    // 3. Não foi dispensado
    if (isSupported && permission === 'default' && !isDismissed) {
      // Aguardar 3 segundos antes de mostrar
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isSupported, permission, isDismissed]);

  const handleEnable = async () => {
    const granted = await requestPermission();
    if (granted) {
      setShowPrompt(false);
      // Mostrar notificação de teste
      setTimeout(() => {
        testNotification();
      }, 500);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setIsDismissed(true);
    sessionStorage.setItem('notification-prompt-dismissed', 'true');
  };

  if (!showPrompt || !isSupported || permission !== 'default') {
    return null;
  }

  return (
    <div className="fixed bottom-24 md:bottom-8 right-4 z-50 animate-in slide-in-from-bottom-4 duration-500">
      <Card className="w-80 shadow-2xl border-primary/20 bg-card/95 backdrop-blur-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Bell className="h-5 w-5 text-primary" />
            </div>
            
            <div className="flex-1">
              <h3 className="font-semibold text-sm mb-1">
                Ativar Notificações
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Receba alertas instantâneos quando novos pedidos chegarem, mesmo com o app fechado.
              </p>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleEnable}
                  className="flex-1 bg-gradient-primary hover:opacity-90"
                >
                  <Bell className="h-3 w-3 mr-1" />
                  Ativar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDismiss}
                  className="px-2"
                >
                  Agora não
                </Button>
              </div>
            </div>

            <button
              onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PushNotificationPrompt;
