import { useMutation } from '@tanstack/react-query';
import { createOrder } from '@/services/orderService';
import { CartItem } from '@/types';

interface CheckoutData {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: CartItem[];
}

export const useCreateOrder = () => {
  return useMutation({
    mutationFn: (checkoutData: CheckoutData) => {
      // Transformar os dados para o formato esperado pelo backend (snake_case)
      const orderData = {
        customer_name: checkoutData.customerName,
        customer_phone: checkoutData.customerPhone,
        delivery_address: checkoutData.deliveryAddress,
        OrderItem: checkoutData.items.map(item => ({
          id: item.product.id, // ID do produto
          quantity: item.quantity
        }))
      };
      
      return createOrder(orderData);
    },
  });
};