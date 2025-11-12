import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types';
import { Package, Plus, Minus, AlertTriangle } from 'lucide-react';
import ShareButton from '@/components/shared/ShareButton';
import { animatedToast } from '@/components/ui/animated-toast';

interface ProductCardProps {
  product: Product;
  quantity: number;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: number, newQuantity: number) => void;
  onOpenDetails: (product: Product) => void;
  isStoreOpen?: boolean;
}

const ProductCard = ({ 
  product, 
  quantity, 
  onAddToCart, 
  onUpdateQuantity, 
  onOpenDetails,
  isStoreOpen = true
}: ProductCardProps) => {
  // Usar o campo 'available' que vem da API
  const isOutOfStock = product.available === false;
  const isLowStock = false; // Não temos essa informação no storefront
  const isStoreClosed = !isStoreOpen;

  return (
    <Card 
      className={`border-0 shadow-sm cursor-pointer hover:shadow-md transition-all duration-200 ${
        isOutOfStock ? 'opacity-75' : 'hover:scale-[1.02]'
      }`}
      onClick={() => onOpenDetails(product)}
    >
      <CardContent className="p-3">
        <div className="flex gap-3">
          {/* Image */}
          <div className="w-16 h-16 bg-muted/30 rounded-xl flex-shrink-0 overflow-hidden relative">
            {product.imgUrl?.thumbnail ? (
              <img
                src={product.imgUrl.thumbnail}
                alt={product.name}
                className={`w-full h-full object-cover transition-all ${
                  isOutOfStock ? 'grayscale' : ''
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="h-6 w-6 text-muted-foreground/50" />
              </div>
            )}


          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-1">
              <div className="flex-1 min-w-0">
                {/* Badges de Status */}
                {(isOutOfStock || isLowStock) && (
                  <div className="flex items-center gap-1 mb-1">
                    {isOutOfStock ? (
                      <Badge variant="destructive" className="text-[10px] font-bold px-1.5 py-0.5">
                        ESGOTADO
                      </Badge>
                    ) : isLowStock ? (
                      <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0.5 border-orange-500 text-orange-600 bg-orange-50 dark:bg-orange-950 dark:text-orange-400">
                        <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                        ÚLTIMAS {product.inStock}
                      </Badge>
                    ) : null}
                  </div>
                )}

                <h3 className={`font-semibold text-sm mb-0.5 line-clamp-2 leading-tight ${
                  isOutOfStock ? 'text-muted-foreground' : 'text-foreground'
                }`}>
                  {product.name}
                </h3>
                
                <p className="text-xs text-muted-foreground font-medium">
                  {product.brand}
                </p>
              </div>

              {/* Share Button */}
              <div onClick={(e) => e.stopPropagation()}>
                <ShareButton 
                  product={product} 
                  className="h-6 w-6 p-0 hover:bg-muted/50 text-muted-foreground hover:text-foreground" 
                />
              </div>
            </div>

            {/* Price and Controls */}
            <div className="flex items-center justify-between mt-2">
              <span className={`text-base font-bold ${
                isOutOfStock 
                  ? 'text-muted-foreground line-through' 
                  : 'text-primary'
              }`}>
                R$ {product.price.toFixed(2).replace('.', ',')}
              </span>

              {/* Quantity Controls */}
              <div onClick={(e) => e.stopPropagation()}>
                {quantity === 0 ? (
                  isOutOfStock ? (
                    <span className="text-xs text-destructive font-semibold">
                      Indisponível
                    </span>
                  ) : isStoreClosed ? (
                    <span className="text-xs text-muted-foreground font-semibold">
                      Loja Fechada
                    </span>
                  ) : (
                    <Button
                      size="icon"
                      className="h-8 w-8 bg-primary hover:bg-primary/90 rounded-full shadow-md hover:shadow-lg transition-all"
                      onClick={() => {
                        if (product.available === false) {
                          animatedToast.error('Produto indisponível');
                          return;
                        }
                        onAddToCart(product);
                      }}
                    >
                      <Plus className="h-4 w-4 text-white" />
                    </Button>
                  )
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-7 w-7 rounded-full border-primary/20 hover:border-primary/40"
                      onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                    >
                      <Minus className="h-3 w-3 text-primary" />
                    </Button>
                    <span className="text-base font-bold min-w-[1.5rem] text-center">
                      {quantity}
                    </span>
                    <Button
                      size="icon"
                      className="h-7 w-7 bg-primary hover:bg-primary/90 rounded-full"
                      onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                      disabled={isStoreClosed}
                    >
                      <Plus className="h-3 w-3 text-white" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;