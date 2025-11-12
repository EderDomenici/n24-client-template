import api from './api';
import { logger } from '@/lib/logger';

export interface PushSubscriptionData {
  subscription: PushSubscriptionJSON;
  userId?: number;
}

/**
 * Salvar subscription no backend
 */
export const savePushSubscription = async (subscription: PushSubscription) => {
  try {
    const response = await api.post('/admin/push-subscription', {
      subscription: subscription.toJSON()
    });
    
    logger.info('✅ Subscription salva no backend');
    return response.data;
  } catch (error) {
    logger.error('❌ Erro ao salvar subscription no backend', error);
    throw error;
  }
};

/**
 * Remover subscription do backend
 */
export const removePushSubscription = async () => {
  try {
    const response = await api.delete('/admin/push-subscription');
    
    logger.info('✅ Subscription removida do backend');
    return response.data;
  } catch (error) {
    logger.error('❌ Erro ao remover subscription do backend', error);
    throw error;
  }
};

/**
 * Verificar se o usuário tem subscription ativa
 */
export const checkPushSubscription = async () => {
  try {
    const response = await api.get('/admin/push-subscription');
    return response.data;
  } catch (error) {
    logger.error('❌ Erro ao verificar subscription', error);
    return null;
  }
};
