import { useAdminProducts } from './useProducts';

export const useStockAlerts = () => {
  const { data: products } = useAdminProducts();

  if (!products) {
    return {
      outOfStock: 0,
      criticalStock: 0,
      hasAlerts: false
    };
  }

  const outOfStock = products.filter(p => p.inStock === 0).length;
  const criticalStock = products.filter(p => p.inStock > 0 && p.inStock <= 5).length;

  return {
    outOfStock,
    criticalStock,
    hasAlerts: outOfStock > 0 || criticalStock > 0
  };
};
