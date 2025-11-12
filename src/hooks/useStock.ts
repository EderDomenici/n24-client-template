import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { stockService, AdjustStockRequest } from '@/services/stockService';

/**
 * Hook para ajustar estoque de um produto
 */
export const useAdjustStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, data }: { productId: number; data: AdjustStockRequest }) =>
      stockService.adjustStock(productId, data),
    onSuccess: () => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['stockHistory'] });
    }
  });
};

/**
 * Hook para buscar histórico de movimentações de estoque
 */
export const useStockHistory = (productId: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['stockHistory', productId],
    queryFn: () => stockService.getStockHistory(productId),
    enabled: enabled && productId > 0
  });
};
