export interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  imgUrl: {
    '200x200': string;
    '600x600': string;
    '800x800': string;
    original: string;
  } | null;
  isActive: boolean;
  inStock: number;
  brand: string;
  categoryId?: number;
  category?: Category;
  available?: boolean; // Campo para storefront indicando disponibilidade
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface OrderItem {
  id: number;
  quantity: number;
  priceAtPurchase: number;
  orderId: number;
  productId: number;
  product?: Product;
}

export interface Order {
  id: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  status: 'pendente' | 'aceito' | 'em_preparo' | 'enviado' | 'entregue' | 'cancelado';
  createdAt: string;
  updatedAt: string;
  totalPrice: number;
  items?: OrderItem[];
  deliveryType?: 'delivery' | 'pickup'; // Novo campo para identificar tipo
}

export interface DashboardSummary {
  pendingOrders: number;
  salesToday: number;
  totalActiveProducts: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Setting {
  key: string;
  value: string;
}
