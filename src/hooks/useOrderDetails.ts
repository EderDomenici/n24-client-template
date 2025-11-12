import { useQuery } from '@tanstack/react-query';
import { getOrderById } from '@/services/orderService';
import { Order } from '@/types';

export const useOrderDetails = (orderId: number, enabled: boolean = true) => {
  return useQuery<Order, Error>({
    queryKey: ['orderDetails', orderId],
    queryFn: () => getOrderById(orderId),
    enabled: enabled && !!orderId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};