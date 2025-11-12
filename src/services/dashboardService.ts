import { DashboardSummary } from '@/types';
import api from './api';
import { logger } from '@/lib/logger';

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const { data } = await api.get('/admin/dashboard/summary');
  
  // Debug detalhado para verificar lógica de vendas
  if (process.env.NODE_ENV === 'development') {
    logger.debug('📊 Dashboard API Response:', {
      raw: data,
      salesToday: data.summary?.salesToday || data.salesToday,
      pendingOrders: data.summary?.pendingOrders || data.pendingOrders,
      note: 'Vendas devem excluir pedidos cancelados e pendentes'
    });
  }
  
  // O backend retorna { summary: { ... } }, então acessamos data.summary
  const summary = data.summary || data;
  
  return {
    pendingOrders: summary.pendingOrders || 0,
    salesToday: summary.salesToday || 0,
    totalActiveProducts: summary.totalActiveProducts || 0,
  };
};