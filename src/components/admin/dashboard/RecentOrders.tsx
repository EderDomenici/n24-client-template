import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Package, ChevronRight } from 'lucide-react';
import { useAdminOrders } from '@/hooks/useAdminOrders';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const RecentOrders = () => {
  const { data: orders, isLoading } = useAdminOrders({ limit: 5 });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Pedidos Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-muted/30 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Package className="h-4 w-4" />
            Pedidos Recentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p className="text-sm">Nenhum pedido ainda</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'bg-amber-500/20 text-amber-700 border-amber-500/30';
      case 'aceito':
        return 'bg-blue-500/20 text-blue-700 border-blue-500/30';
      case 'em_preparo':
        return 'bg-purple-500/20 text-purple-700 border-purple-500/30';
      case 'enviado':
        return 'bg-indigo-500/20 text-indigo-700 border-indigo-500/30';
      case 'entregue':
        return 'bg-green-500/20 text-green-700 border-green-500/30';
      case 'cancelado':
        return 'bg-red-500/20 text-red-700 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-700 border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pendente: 'Novo',
      aceito: 'Aceito',
      em_preparo: 'Preparando',
      enviado: 'Enviado',
      entregue: 'Entregue',
      cancelado: 'Cancelado'
    };
    return labels[status] || status;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" />
          Últimos Pedidos
        </CardTitle>
        <Link to="/admin/orders">
          <Button variant="ghost" size="sm" className="h-7 text-xs">
            Ver todos
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {orders.slice(0, 5).map((order) => (
            <Link
              key={order.id}
              to={`/admin/orders`}
              className="block p-3 rounded-lg border hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">#{order.id}</span>
                  <Badge variant="outline" className={`text-xs ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </Badge>
                </div>
                <span className="text-sm font-bold text-primary">
                  R$ {order.totalPrice.toFixed(2)}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="truncate max-w-[150px]">{order.customerName}</span>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(order.createdAt), { 
                    addSuffix: true,
                    locale: ptBR 
                  })}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentOrders;
