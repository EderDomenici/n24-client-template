import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Package, TrendingUp } from 'lucide-react';
import { useAdminProducts } from '@/hooks/useProducts';

const StockAlerts = () => {
  const { data: products, isLoading } = useAdminProducts();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Alertas de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-32 bg-muted/30 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  const outOfStock = products?.filter(p => p.inStock === 0) || [];
  const lowStock = products?.filter(p => p.inStock > 0 && p.inStock <= 5) || [];

  const hasAlerts = outOfStock.length > 0 || lowStock.length > 0;

  if (!hasAlerts) {
    return (
      <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
        <CardContent className="p-6 text-center">
          <div className="bg-green-500/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
            <Package className="h-6 w-6 text-green-600" />
          </div>
          <p className="font-medium text-green-700 mb-1">Estoque OK!</p>
          <p className="text-xs text-muted-foreground">
            Todos os produtos com estoque adequado
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-amber-500/20">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm flex items-center gap-2 text-amber-700">
          <AlertTriangle className="h-4 w-4" />
          Atenção: Estoque
        </CardTitle>
        <Link to="/admin/stock">
          <Button variant="ghost" size="sm" className="h-7 text-xs">
            Ver estoque
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Sem estoque */}
        {outOfStock.length > 0 && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-red-700">Sem Estoque</span>
              <span className="text-lg font-bold text-red-600">{outOfStock.length}</span>
            </div>
            <div className="space-y-1">
              {outOfStock.slice(0, 3).map(product => (
                <div key={product.id} className="text-xs text-muted-foreground truncate">
                  • {product.name}
                </div>
              ))}
              {outOfStock.length > 3 && (
                <div className="text-xs text-muted-foreground">
                  + {outOfStock.length - 3} outros
                </div>
              )}
            </div>
          </div>
        )}

        {/* Estoque baixo */}
        {lowStock.length > 0 && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-amber-700">Estoque Baixo</span>
              <span className="text-lg font-bold text-amber-600">{lowStock.length}</span>
            </div>
            <div className="space-y-1">
              {lowStock.slice(0, 3).map(product => (
                <div key={product.id} className="text-xs text-muted-foreground truncate flex justify-between">
                  <span>• {product.name}</span>
                  <span className="font-medium">{product.inStock} un</span>
                </div>
              ))}
              {lowStock.length > 3 && (
                <div className="text-xs text-muted-foreground">
                  + {lowStock.length - 3} outros
                </div>
              )}
            </div>
          </div>
        )}

        <Link to="/admin/stock">
          <Button size="sm" variant="outline" className="w-full">
            <TrendingUp className="h-3 w-3 mr-2" />
            Gerenciar Estoque
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

export default StockAlerts;
