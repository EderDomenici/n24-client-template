import { useQuery } from '@tanstack/react-query';
import { getOrderById } from '@/services/orderService';
import { Order } from '@/types';

export const useAdminOrderDetail = (orderId: number | null) => {
  return useQuery<Order, Error>({
    queryKey: ['adminOrder', orderId],
    queryFn: () => getOrderById(orderId!),
    enabled: !!orderId, // Only run the query if orderId is not null
  });
};
