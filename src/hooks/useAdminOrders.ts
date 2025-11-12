import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getOrders, updateOrderStatus, cancelOrder } from '@/services/orderService';
import { Order } from '@/types';

export const useAdminOrders = (status?: string) => {
  return useQuery<Order[], Error>({
    queryKey: ['adminOrders', status],
    queryFn: () => getOrders(status),
    staleTime: 0, // Pedidos precisam estar sempre atualizados
    gcTime: 1000 * 60 * 2, // 2 minutos
    refetchOnMount: true,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: number; status: string }) =>
      updateOrderStatus(orderId, status),
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      
      // Invalidar queries de produtos quando pedido é cancelado (estoque volta)
      if (status === 'cancelado') {
        queryClient.invalidateQueries({ queryKey: ['products'] });
        queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
        queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      }
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (orderId: number) => cancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      
      // Invalidar queries de produtos quando pedido é cancelado (estoque volta)
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
    },
  });
};
