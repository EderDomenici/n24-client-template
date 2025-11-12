import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Package, Calendar, Hash } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getOrders } from '@/services/orderService';

interface StockMovement {
  id: string;
  date: string;
  type: 'sale' | 'return' | 'restock';
  quantity: number;
  orderId?: number;
  description: string;
}

interface ProductStockHistoryProps {
  productId: number;
  productName: string;
}

const ProductStockHistory: React.FC<ProductStockHistoryProps> = ({ 
  productId, 
  productName 
}) => {
  // Buscar todos os pedidos para analisar movimentações
  const { data: orders, isLoading } = useQuery({
    queryKey: ['stockHistory', productId],
    queryFn: () => getOrders(),
    staleTime: 1000 * 60 * 5, // 5 minutos
  });

  // Processar movimentações do produto
  const movements: StockMovement[] = React.useMemo(() => {
    if (!orders) return [];

    const productMovements: StockMovement[] = [];

    // TODO: Adicionar movimentações manuais de estoque quando o backend suportar
    // Por enquanto, apenas movimentações de pedidos são mostradas

    orders.forEach(order => {
      // Encontrar itens deste produto no pedido
      const productItems = order.items?.filter(item => 
        item.productId === productId || item.product?.id === productId
      ) || [];

      if (productItems.length === 0) return;

      // Calcular quantidade total do produto neste pedido
      const totalQuantity = productItems.reduce((sum, item) => sum + item.quantity, 0);

      if (order.status === 'cancelado') {
        // Pedido cancelado = devolução ao estoque
        productMovements.push({
          id: `return-${order.id}`,
          date: order.updatedAt || order.createdAt,
          type: 'return',
          quantity: totalQuantity,
          orderId: order.id,
          description: `Pedido #${order.id} cancelado`
        });
      } else if (['aceito', 'em_preparo', 'enviado', 'entregue'].includes(order.status)) {
        // Pedido confirmado = saída do estoque
        productMovements.push({
          id: `sale-${order.id}`,
          date: order.createdAt,
          type: 'sale',
          quantity: totalQuantity,
          orderId: order.id,
          description: `Venda - Pedido #${order.id}`
        });
      }
    });

    // Ordenar por data (mais recente primeiro)
    return productMovements.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [orders, productId]);

  const getMovementIcon = (type: StockMovement['type']) => {
    switch (type) {
      case 'sale':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'return':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'restock':
        return <Package className="h-4 w-4 text-blue-600" />;
    }
  };

  const getMovementColor = (type: StockMovement['type']) => {
    switch (type) {
      case 'sale':
        return 'bg-green-500/10 text-green-700 border-green-500/20';
      case 'return':
        return 'bg-red-500/10 text-red-700 border-red-500/20';
      case 'restock':
        return 'bg-blue-500/10 text-blue-700 border-blue-500/20';
    }
  };

  const getMovementLabel = (type: StockMovement['type']) => {
    switch (type) {
      case 'sale':
        return 'Venda';
      case 'return':
        return 'Devolução';
      case 'restock':
        return 'Reposição';
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-muted/20 border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Histórico de Movimentação
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-muted/20 border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Histórico de Movimentação
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          {productName}
        </p>
      </CardHeader>
      <CardContent>
        {movements.length === 0 ? (
          <div className="text-center py-8">
            <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground mb-1">
              Nenhuma movimentação registrada
            </p>
            <p className="text-xs text-muted-foreground">
              Histórico de entrada e saída será exibido aqui
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {movements.map((movement) => (
              <div
                key={movement.id}
                className="flex items-center gap-3 p-3 bg-background/50 rounded-lg border border-border/30"
              >
                {/* Ícone */}
                <div className="flex-shrink-0">
                  {getMovementIcon(movement.type)}
                </div>

                {/* Conteúdo */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getMovementColor(movement.type)}`}
                    >
                      {getMovementLabel(movement.type)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(movement.date), 'dd/MM/yyyy', { locale: ptBR })}
                    </span>
                  </div>
                  
                  <p className="text-sm text-foreground font-medium">
                    {movement.quantity} {movement.quantity === 1 ? 'unidade' : 'unidades'}
                  </p>
                  
                  <p className="text-xs text-muted-foreground">
                    {movement.description}
                  </p>
                </div>

                {/* Quantidade com sinal */}
                <div className="flex-shrink-0 text-right">
                  <span className={`text-sm font-bold ${
                    movement.type === 'sale' 
                      ? 'text-red-600' 
                      : 'text-green-600'
                  }`}>
                    {movement.type === 'sale' ? '-' : '+'}{movement.quantity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductStockHistory;