import { useQuery } from '@tanstack/react-query';
import { stockService, StockTrend } from '@/services/stockService';
import { Product } from '@/types';

export const useStockTrends = (products: Product[]) => {
  return useQuery({
    queryKey: ['stock-trends', products.map(p => p.id)],
    queryFn: async () => {
      const trends: Record<number, StockTrend> = {};
      
      // Busca histórico de cada produto em paralelo
      const promises = products.map(async (product) => {
        try {
          const history = await stockService.getStockHistory(product.id);
          const trend = stockService.calculateStockTrend(history, product.inStock);
          trends[product.id] = trend;
        } catch (error) {
          // Se falhar, considera estável
          trends[product.id] = {
            direction: 'stable',
            change: 0,
            percentage: 0
          };
        }
      });

      await Promise.all(promises);
      return trends;
    },
    enabled: products.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchOnWindowFocus: false
  });
};
