import React from 'react';
import { Product } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, Edit, Plus } from 'lucide-react';
import AddStockModal from './AddStockModal';
import StockTrendBadge from './StockTrendBadge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Skeleton } from '@/components/ui/skeleton';
import { stockService } from '@/services/stockService';

interface AdminProductDetailsModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (product: Product) => void;
}

const AdminProductDetailsModal: React.FC<AdminProductDetailsModalProps> = ({
  product,
  isOpen,
  onClose,
  onEdit
}) => {
  const [isAddStockOpen, setIsAddStockOpen] = React.useState(false);
  
  // Buscar detalhes completos do produto via API
  const { data: productDetails, isLoading } = useQuery({
    queryKey: ['adminProduct', product?.id],
    queryFn: () => api.get(`/admin/products/${product?.id}`).then(res => res.data),
    enabled: !!product?.id && isOpen,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Buscar histórico de estoque e calcular tendência
  const { data: stockHistory } = useQuery({
    queryKey: ['stockHistory', product?.id],
    queryFn: () => stockService.getStockHistory(product!.id),
    enabled: !!product?.id && isOpen,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  const currentProduct = productDetails || product;

  if (!currentProduct) return null;

  // Garantir que os campos essenciais existem e converter tipos
  const safeProduct = {
    ...currentProduct,
    price: (() => {
      const price = currentProduct.price;
      if (typeof price === 'number') return price;
      if (typeof price === 'string') return parseFloat(price) || 0;
      return 0;
    })(),
    inStock: (() => {
      const stock = currentProduct.inStock;
      if (typeof stock === 'number') return stock;
      if (typeof stock === 'string') return parseInt(stock) || 0;
      return 0;
    })(),
    name: currentProduct.name || 'Nome não disponível',
    brand: currentProduct.brand || 'Marca não informada',
    id: currentProduct.id || 0,
    isActive: Boolean(currentProduct.isActive)
  };

  const isOutOfStock = safeProduct.inStock <= 0;
  const isLowStock = safeProduct.inStock > 0 && safeProduct.inStock <= 5;

  // Calcular tendência de estoque
  const stockTrend = stockHistory 
    ? stockService.calculateStockTrend(stockHistory, safeProduct.inStock)
    : null;



  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Package className="h-5 w-5" />
            Detalhes do Produto
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton className="aspect-square rounded-lg" />
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Informações Principais */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Imagem */}
              <div className="relative aspect-square overflow-hidden rounded-lg bg-muted/30">
                {safeProduct.imgUrl && typeof safeProduct.imgUrl === 'object' ? (
                  <img
                    src={safeProduct.imgUrl.large || safeProduct.imgUrl.original}
                    alt={safeProduct.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-16 w-16 text-muted-foreground/50" />
                  </div>
                )}
                
                {/* Status Badges na Imagem */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                    <div className={cn(
                      "w-3 h-3 rounded-full",
                      safeProduct.isActive ? "bg-emerald-500" : "bg-slate-400"
                    )} />
                    <span className="text-sm font-medium text-white">
                      {safeProduct.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  
                  {isOutOfStock ? (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-sm font-medium text-white">
                        Esgotado
                      </span>
                    </div>
                  ) : isLowStock ? (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-sm font-medium text-white">
                        Baixo Estoque
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-sm font-medium text-white">
                        {safeProduct.inStock} em estoque
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Informações Básicas */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-1">
                    {safeProduct.name}
                  </h3>
                  <p className="text-lg text-muted-foreground font-medium">
                    {safeProduct.brand}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">
                      ID: {safeProduct.id}
                    </Badge>
                    {safeProduct.category && (
                      <Badge variant="outline" className="text-xs">
                        {typeof safeProduct.category === 'object' ? safeProduct.category.name : safeProduct.category}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-3xl font-bold text-primary">
                  R$ {safeProduct.price.toFixed(2).replace('.', ',')}
                </div>

                {safeProduct.description && (
                  <div>
                    <h4 className="font-semibold mb-2">Descrição</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {safeProduct.description}
                    </p>
                  </div>
                )}

                {/* Datas */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Criado em:</span>
                    <p className="font-medium">
                      {safeProduct.createdAt 
                        ? new Date(safeProduct.createdAt).toLocaleDateString('pt-BR')
                        : 'N/A'
                      }
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Atualizado em:</span>
                    <p className="font-medium">
                      {safeProduct.updatedAt 
                        ? new Date(safeProduct.updatedAt).toLocaleDateString('pt-BR')
                        : 'N/A'
                      }
                    </p>
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    onClick={() => onEdit(safeProduct)}
                    className="bg-gradient-primary hover:opacity-90"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button 
                    onClick={() => setIsAddStockOpen(true)}
                    variant="outline"
                    className="border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/20"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Estoque
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Informações do Produto */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-3">Informações do Produto</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ID:</span>
                      <span className="font-mono">#{safeProduct.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Marca:</span>
                      <span>{safeProduct.brand}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Categoria:</span>
                      <span>
                        {safeProduct.category 
                          ? (typeof safeProduct.category === 'object' ? safeProduct.category.name : safeProduct.category)
                          : 'Não definida'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Status:</span>
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          safeProduct.isActive ? "bg-emerald-500" : "bg-slate-400"
                        )} />
                        <span className="text-sm font-medium">
                          {safeProduct.isActive ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Estoque:</span>
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          isOutOfStock ? "bg-red-500" : 
                          isLowStock ? "bg-amber-500" : "bg-emerald-500"
                        )} />
                        <span className={cn(
                          "text-sm font-medium",
                          isOutOfStock ? "text-red-600" : 
                          isLowStock ? "text-amber-600" : "text-emerald-600"
                        )}>
                          {isOutOfStock ? 'Esgotado' : 
                           isLowStock ? `Baixo (${safeProduct.inStock})` : 
                           `${safeProduct.inStock} unidades`}
                        </span>
                      </div>
                    </div>
                    {stockTrend && !isOutOfStock && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Tendência (7 dias):</span>
                        <StockTrendBadge 
                          direction={stockTrend.direction}
                          change={stockTrend.change}
                          currentStock={safeProduct.inStock}
                        />
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Preço:</span>
                      <span className="font-bold text-primary">
                        R$ {safeProduct.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Informações Adicionais */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-3">Informações Adicionais</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                      <span className="text-muted-foreground">Última atualização:</span>
                      <span className="font-medium">
                        {safeProduct.updatedAt 
                          ? new Date(safeProduct.updatedAt).toLocaleString('pt-BR')
                          : 'N/A'
                        }
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                      <span className="text-muted-foreground">Data de criação:</span>
                      <span className="font-medium">
                        {safeProduct.createdAt 
                          ? new Date(safeProduct.createdAt).toLocaleString('pt-BR')
                          : 'N/A'
                        }
                      </span>
                    </div>

                    {safeProduct.category && (
                      <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                        <span className="text-muted-foreground">Categoria:</span>
                        <span className="font-medium">
                          {typeof safeProduct.category === 'object' ? safeProduct.category.name : safeProduct.category}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </DialogContent>

      {/* Modal de Adicionar Estoque */}
      <AddStockModal
        product={safeProduct ? {
          id: safeProduct.id,
          name: safeProduct.name,
          inStock: safeProduct.inStock,
          price: safeProduct.price,
          brand: safeProduct.brand,
          description: safeProduct.description,
          isActive: safeProduct.isActive
        } : null}
        isOpen={isAddStockOpen}
        onClose={() => setIsAddStockOpen(false)}
      />
    </Dialog>
  );
};

export default AdminProductDetailsModal;