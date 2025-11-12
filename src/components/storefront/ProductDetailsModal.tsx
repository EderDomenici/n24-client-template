import React from 'react';
import { Product } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useCartStore } from '@/stores/useCartStore';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Skeleton } from '@/components/ui/skeleton';
import { animatedToast } from '@/components/ui/animated-toast';

interface ProductDetailsModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

interface ProductDetailsContentProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const ProductDetailsContent: React.FC<ProductDetailsContentProps> = ({ product, onAddToCart }) => {
  // Hooks agora são chamados incondicionalmente no topo do componente.
  const { data: currentProduct, isLoading } = useQuery({
    queryKey: ['product', product.id],
    queryFn: () => api.get(`/products/${product.id}`).then(res => res.data),
    enabled: !!product.id,
    staleTime: 30 * 1000, // 30 segundos - dados de estoque precisam ser frescos
    refetchOnWindowFocus: true, // Revalida quando volta para a aba
  });

  const { items, updateQuantity, removeItem } = useCartStore();
  const cartItem = items.find(item => item.product.id === product.id);
  const quantity = cartItem?.quantity || 0;

  // Usar dados atualizados da API ou fallback para os dados iniciais
  const productData = currentProduct || product;
  
  // Garantir que os campos essenciais existem
  const safeProduct = {
    ...productData,
    name: productData.name || 'Produto',
    brand: productData.brand || 'Marca não informada',
    price: typeof productData.price === 'number' ? productData.price : 
           typeof productData.price === 'string' ? parseFloat(productData.price) || 0 : 0,
    description: productData.description || '',
    category: productData.category || '',
    imgUrl: productData.imgUrl || null,
    available: productData.available !== false // Default true se não especificado
  };
  
  // Usar o campo 'available' que vem da API
  const isOutOfStock = !safeProduct.available;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      animatedToast.error('Produto esgotado');
      return;
    }
    
    onAddToCart(safeProduct);
  };

  const handleIncrement = () => {
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else if (quantity === 1) {
      removeItem(product.id);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold">
          {safeProduct.name}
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
        {/* Imagem e Info Básica */}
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
            
            {/* Status Badge - Só mostra se esgotado */}
            {isOutOfStock && (
              <div className="absolute top-3 right-3">
                <Badge className="bg-red-500 text-white font-medium">
                  ESGOTADO
                </Badge>
              </div>
            )}
          </div>

          {/* Informações */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">{safeProduct.name}</h3>
              <p className="text-muted-foreground">{safeProduct.brand}</p>
            </div>

            <div className="text-2xl font-bold text-primary">
              R$ {safeProduct.price.toFixed(2).replace('.', ',')}
            </div>

            {safeProduct.description && (
              <div>
                <h4 className="font-semibold mb-2">Descrição</h4>
                <p className="text-sm text-muted-foreground">{safeProduct.description}</p>
              </div>
            )}

            {/* Controles de Quantidade */}
            <div className="space-y-3">
              <h4 className="font-semibold">Quantidade</h4>
              <div className="flex items-center gap-3">
                {quantity > 0 ? (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleDecrement}
                      className="h-8 w-8"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleIncrement}

                      className="h-8 w-8"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="bg-gradient-primary hover:opacity-90"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Adicionar ao Carrinho
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Informações do Produto */}
        {safeProduct.category && (
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3">Informações do Produto</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Marca:</span>
                  <span>{safeProduct.brand}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Categoria:</span>
                  <span>
                    {typeof safeProduct.category === 'object' ? safeProduct.category.name : safeProduct.category}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        </div>
      )}
    </>
  );
};

const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart
}) => {
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {product ? (
          <ProductDetailsContent product={product} onAddToCart={onAddToCart} />
        ) : (
          // Opcional: Mostrar um estado de carregamento ou vazio se o modal abrir sem produto
          <div className="flex items-center justify-center h-48">
            <p className="text-muted-foreground">Nenhum produto selecionado.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailsModal;