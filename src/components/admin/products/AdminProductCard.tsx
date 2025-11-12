import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types';
import { Package, Edit, Trash2, AlertTriangle, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (productId: number, productName: string) => void;
  onViewDetails: (product: Product) => void;
  isDeleting?: boolean;
}

const AdminProductCard = ({ 
  product, 
  onEdit, 
  onDelete, 
  onViewDetails,
  isDeleting = false
}: AdminProductCardProps) => {
  const isOutOfStock = product.inStock <= 0;
  const isLowStock = product.inStock > 0 && product.inStock <= 5;

  return (
    <Card className="bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all duration-200 cursor-pointer group">
      <CardContent className="p-4">
        <div className="flex gap-3">
          {/* Image */}
          <div 
            className="w-16 h-16 bg-muted/30 rounded-xl flex-shrink-0 overflow-hidden relative group-hover:scale-105 transition-transform"
            onClick={() => onViewDetails(product)}
          >
            {product.imgUrl && typeof product.imgUrl === 'object' ? (
              <img
                src={product.imgUrl['200x200'] || product.imgUrl['600x600'] || product.imgUrl.original}
                alt={product.name}
                className="w-full h-full object-cover transition-all"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="h-6 w-6 text-muted-foreground/50" />
              </div>
            )}

            {/* View Details Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Eye className="h-5 w-5 text-white" />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                {/* Status Badges */}
                <div className="flex items-center gap-1 mb-1 flex-wrap">
                  {/* Status com dot indicator */}
                  <div className="flex items-center gap-1">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      product.isActive ? "bg-emerald-500" : "bg-slate-400"
                    )} />
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {product.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>

                  {/* Status de Estoque - Só mostra se for crítico */}
                  {isOutOfStock ? (
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-[10px] font-medium text-red-600">
                        Esgotado
                      </span>
                    </div>
                  ) : isLowStock ? (
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="text-[10px] font-medium text-amber-600">
                        Baixo ({product.inStock})
                      </span>
                    </div>
                  ) : null}
                </div>

                <h3 
                  className="font-semibold text-sm mb-0.5 line-clamp-2 leading-tight cursor-pointer hover:text-primary transition-colors text-foreground"
                  onClick={() => onViewDetails(product)}
                >
                  {product.name}
                </h3>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="bg-muted px-1.5 py-0.5 rounded">ID: {product.id}</span>
                  <span>•</span>
                  <span className="font-medium">{product.brand}</span>
                  {product.category && (
                    <>
                      <span>•</span>
                      <span className="font-medium">{product.category.name}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-base font-bold text-primary">
                R$ {product.price.toFixed(2).replace('.', ',')}
              </span>

              {/* Action Buttons */}
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs hover:bg-primary/10 hover:border-primary/40"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(product);
                  }}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 border-destructive/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(product.id, product.name);
                  }}
                  disabled={isDeleting}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminProductCard;