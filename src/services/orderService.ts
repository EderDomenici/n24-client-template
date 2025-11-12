import { Order } from '@/types';
import api from './api';
import { logger } from '@/lib/logger';

interface CreateOrderData {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  OrderItem: Array<{
    id: number;
    quantity: number;
  }>;
}

interface OrderResponse {
  id: number;
  status: string;
  totalPrice: string | number;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

// Admin functions
export const getOrders = async (status?: string): Promise<Order[]> => {
  try {
    const params = status ? { status } : {};
    const response = await api.get('/admin/orders', { params });
    
    // A API retorna { data: orders[], meta: {...} }
    const apiData = response.data.data || response.data;
    
    const orders = apiData.map((order: any) => {
      return {
        id: order.id,
        customerName: order.customerName || order.customer_name || '',
        customerPhone: order.customerPhone || order.customer_phone || '',
        deliveryAddress: order.deliveryAddress || order.delivery_address || '',
        status: order.status || 'pendente',
        createdAt: order.createdAt || order.created_at || new Date().toISOString(),
        updatedAt: order.updatedAt || order.updated_at || new Date().toISOString(),
        totalPrice: parseFloat(order.totalPrice || order.total_price || '0'),
        items: (order.items || order.OrderItem || []).map((item: any) => ({
          id: item.id,
          quantity: item.quantity,
          priceAtPurchase: parseFloat(item.priceAtPurchase || item.price_at_purchase || '0'),
          orderId: item.orderId || item.order_id,
          productId: item.productId || item.product_id,
          product: item.product || { name: 'Produto não encontrado' }
        }))
      };
    });
    
    // Orders processed successfully
    return orders;
  } catch (error) {
    logger.error('❌ Erro ao buscar pedidos:', error);
    throw error;
  }
};

export const getOrderById = async (orderId: number): Promise<Order> => {
  const { data } = await api.get(`/admin/orders/${orderId}`);
  return {
    id: data.id,
    customerName: data.customerName || data.customer_name,
    customerPhone: data.customerPhone || data.customer_phone,
    deliveryAddress: data.deliveryAddress || data.delivery_address,
    status: data.status,
    createdAt: data.createdAt || data.created_at,
    updatedAt: data.updatedAt || data.updated_at,
    totalPrice: parseFloat(data.totalPrice || data.total_price),
    items: (data.items || data.OrderItem)?.map((item: any) => ({
      id: item.id,
      quantity: item.quantity,
      priceAtPurchase: item.priceAtPurchase || item.price_at_purchase,
      orderId: item.orderId || item.order_id,
      productId: item.productId || item.product_id,
      product: item.product
    })) || []
  };
};

export const updateOrderStatus = async (orderId: number, status: string): Promise<Order> => {
  const response = await api.patch(`/admin/orders/${orderId}`, { status });
  const data = response.data.data || response.data;
  return {
    id: data.id,
    customerName: data.customerName || data.customer_name,
    customerPhone: data.customerPhone || data.customer_phone,
    deliveryAddress: data.deliveryAddress || data.delivery_address,
    status: data.status,
    createdAt: data.createdAt || data.created_at,
    updatedAt: data.updatedAt || data.updated_at,
    totalPrice: parseFloat(data.totalPrice || data.total_price),
    items: data.items || data.OrderItem || []
  };
};

export const cancelOrder = async (orderId: number): Promise<Order> => {
  const response = await api.delete(`/admin/orders/${orderId}/cancel`);
  const data = response.data.data || response.data;
  return {
    id: data.id,
    customerName: data.customerName || data.customer_name,
    customerPhone: data.customerPhone || data.customer_phone,
    deliveryAddress: data.deliveryAddress || data.delivery_address,
    status: data.status,
    createdAt: data.createdAt || data.created_at,
    updatedAt: data.updatedAt || data.updated_at,
    totalPrice: parseFloat(data.totalPrice || data.total_price),
    items: data.items || data.OrderItem || []
  };
};

// Public functions
export const createOrder = async (orderData: CreateOrderData): Promise<Order> => {
  logger.info('📦 Enviando dados do pedido:', orderData);
  const response = await api.post('/orders', orderData);
  logger.info('✅ Resposta da API:', response.data);
  
  const data = response.data.data || response.data;
  return {
    id: data.id,
    customerName: data.customerName || data.customer_name,
    customerPhone: data.customerPhone || data.customer_phone,
    deliveryAddress: data.deliveryAddress || data.delivery_address,
    status: data.status,
    createdAt: data.createdAt || data.created_at,
    updatedAt: data.updatedAt || data.updated_at,
    totalPrice: parseFloat(data.totalPrice || data.total_price || '0'),
    items: data.items || data.OrderItem || []
  };
};

export const getPublicOrderById = async (orderId: number): Promise<Order> => {
  const { data } = await api.get(`/orders/${orderId}`);
  return { ...data, totalPrice: parseFloat(data.totalPrice) };
};
