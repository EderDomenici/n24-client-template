import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { logger } from '@/lib/logger';

export const usePushNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    // Verificar se o navegador suporta notificações
    const supported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
    setIsSupported(supported);

    if (supported) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    if (!isSupported) {
      logger.warn('Push notifications não suportadas neste navegador');
      return false;
    }

    if (!isAuthenticated) {
      logger.warn('Usuário não autenticado');
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'granted') {
        logger.info('Permissão de notificação concedida');
        await subscribeToPush();
        return true;
      } else {
        logger.warn('Permissão de notificação negada');
        return false;
      }
    } catch (error) {
      logger.error('Erro ao solicitar permissão de notificação', error);
      return false;
    }
  };

  const subscribeToPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Verificar se já existe uma subscription
      let sub = await registration.pushManager.getSubscription();

      if (!sub) {
        // Criar nova subscription
        // IMPORTANTE: Você precisa gerar uma VAPID key no backend
        // e usar a chave pública aqui
        const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY || '';
        
        if (!vapidPublicKey) {
          logger.warn('VAPID public key não configurada');
          return null;
        }

        sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
        });

        logger.info('Nova subscription criada');
      }

      setSubscription(sub);

      // Enviar subscription para o backend
      await sendSubscriptionToBackend(sub);

      return sub;
    } catch (error) {
      logger.error('Erro ao criar subscription', error);
      return null;
    }
  };

  const sendSubscriptionToBackend = async (sub: PushSubscription) => {
    try {
      const { savePushSubscription } = await import('@/services/pushNotificationService');
      await savePushSubscription(sub);
      logger.info('Subscription enviada para o backend', { userId: user?.id });
    } catch (error) {
      logger.error('Erro ao enviar subscription para backend', error);
    }
  };

  const unsubscribe = async () => {
    try {
      if (subscription) {
        await subscription.unsubscribe();
        setSubscription(null);
        logger.info('Unsubscribed de push notifications');
        
        // Remover subscription do backend
        const { removePushSubscription } = await import('@/services/pushNotificationService');
        await removePushSubscription();
      }
    } catch (error) {
      logger.error('Erro ao fazer unsubscribe', error);
    }
  };

  const testNotification = () => {
    if (permission === 'granted') {
      new Notification('N24 Admin - Teste', {
        body: 'As notificações estão funcionando! 🎉',
        icon: '/icon-placeholder.svg',
        badge: '/icon-placeholder.svg',
        tag: 'test-notification',
        requireInteraction: false
      });
    }
  };

  return {
    permission,
    subscription,
    isSupported,
    requestPermission,
    unsubscribe,
    testNotification,
    isSubscribed: !!subscription
  };
};

// Função auxiliar para converter VAPID key
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
