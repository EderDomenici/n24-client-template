import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Plus, Minus, ShoppingCart, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductRowProps {
  product: Product;
  quantity: number;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: number, newQuantity: number) => void;
}

export const ProductRow = ({ 
  product, 
  quantity, 
  onAddToCart, 
  onUpdateQuantity 
}: ProductRowProps) => {
  const isOutOfStock = product.inStock <= 0;

  return (
    <div className={cn(
      "relative flex flex-col sm:flex-row items-center gap-4 p-4 rounded-lg border border-white/10 bg-gray-800/50 backdrop-blur-sm shadow-lg transition-all duration-300 hover:shadow-primary/20 hover:border-primary/30",
      isOutOfStock && "opacity-60"
    )}>
      {/* Overlay de Esgotado */}
      {isOutOfStock && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 rounded-lg">
          <p className="text-lg font-bold text-white">Esgotado</p>
        </div>
      )}

      {/* Imagem */}
      <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md bg-gray-900">
        {product.imgUrl ? (
            <img 
              src={product.imgUrl.thumbnail} 
              alt={product.name} 
              className="h-full w-full object-cover"
            />
        ) : (
            <div className="h-full w-full flex items-center justify-center">
                <ShoppingCart className="h-10 w-10 text-gray-700" />
            </div>
        )}
      </div>

      {/* Informações */}
      <div className="flex-grow text-center sm:text-left">
        <h3 className="font-bold text-lg text-white">{product.name}</h3>
        {product.description && (
          <p className="mt-1 text-sm text-gray-400 line-clamp-2">
            {product.description}
          </p>
        )}
      </div>

      {/* Preço e Ações */}
      <div className="flex flex-shrink-0 flex-col items-center gap-3 sm:w-48">
        <span className="text-xl font-bold text-primary">
          {product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
        
        {quantity === 0 ? (
          <Button
            size="sm"
            className="w-full sm:w-auto bg-primary hover:bg-primary/90"
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
          >
            <Plus className="mr-2 h-4 w-4" />
            Adicionar
          </Button>
        ) : (
          <div className="flex items-center gap-2 bg-gray-900/50 rounded-full border border-white/10 p-1">
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full h-6 w-6 text-white hover:bg-primary/80 hover:text-white"
              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-10 text-center font-bold text-white">
              {quantity}
            </span>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full h-6 w-6 text-white hover:bg-primary/80 hover:text-white"
              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
              disabled={isOutOfStock && quantity >= product.inStock}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};