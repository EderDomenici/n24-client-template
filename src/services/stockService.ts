import api from './api';

export interface StockMovement {
  id: number;
  productId: number;
  orderId?: number;
  quantityChange: number;
  reason: string;
  createdAt: string;
}

export interface AdjustStockRequest {
  quantity: number;
  reason: string;
}

export interface StockTrend {
  direction: 'up' | 'down' | 'stable';
  change: number;
  percentage: number;
}

export const stockService = {
  /**
   * Ajusta o estoque de um produto
   */
  async adjustStock(productId: number, data: AdjustStockRequest): Promise<void> {
    await api.post(`/admin/products/${productId}/stock`, data);
  },

  /**
   * Busca o histórico de movimentações de estoque de um produto
   */
  async getStockHistory(productId: number): Promise<StockMovement[]> {
    const response = await api.get(`/admin/products/${productId}/stock/history`);
    return response.data;
  },

  /**
   * Calcula a tendência de estoque baseado no histórico dos últimos 7 dias
   */
  calculateStockTrend(movements: StockMovement[], currentStock: number): StockTrend {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Filtra movimentações dos últimos 7 dias
    const recentMovements = movements.filter(m => 
      new Date(m.createdAt) >= sevenDaysAgo
    );

    // Calcula a mudança total
    const totalChange = recentMovements.reduce((sum, m) => sum + m.quantityChange, 0);

    // Calcula estoque de 7 dias atrás
    const stockSevenDaysAgo = currentStock - totalChange;
    
    // Calcula porcentagem de mudança
    const percentage = stockSevenDaysAgo > 0 
      ? Math.abs((totalChange / stockSevenDaysAgo) * 100)
      : 0;

    // Define direção (considera estável se mudança < 5%)
    let direction: 'up' | 'down' | 'stable' = 'stable';
    if (percentage >= 5) {
      direction = totalChange > 0 ? 'up' : 'down';
    }

    return {
      direction,
      change: totalChange,
      percentage: Math.round(percentage)
    };
  }
};
