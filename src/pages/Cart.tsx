import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingCart, Package } from 'lucide-react';
import CheckoutProgress from '@/components/shared/CheckoutProgress';
import SimpleThemeToggle from '@/components/shared/SimpleThemeToggle';
import { useMemo } from 'react';
import { useStoreConfig } from '@/hooks/usePublicStoreSettings';

const CartPage = () => {
  const navigate = useNavigate();
  const { items, getTotalPrice, updateQuantity, removeItem, getTotalItems } = useCartStore();
  const { getDeliveryFee, getConfig } = useStoreConfig();

  // Calcular taxa de entrega usando configurações reais
  const deliveryFee = useMemo(() => {
    return getDeliveryFee(getTotalPrice());
  }, [getTotalPrice(), getDeliveryFee]);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-lg font-semibold mb-2">Carrinho Vazio</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Adicione produtos ao carrinho para continuar
            </p>
            <Button onClick={() => navigate('/')} className="bg-gradient-primary">
              Ver Produtos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="h-10 w-10"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">Carrinho</h1>
            <div className="ml-auto">
              <SimpleThemeToggle />
            </div>
          </div>
        </div>
        <CheckoutProgress currentStep={1} />
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-md md:max-w-2xl pb-24">
        <div className="space-y-4 md:grid md:grid-cols-3 md:gap-6 md:space-y-0">
          {/* Items do Carrinho */}
          <div className="md:col-span-2 space-y-4">
          {/* Itens do Carrinho */}
          {items.map((item) => (
            <Card key={item.product.id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Imagem */}
                  <div className="w-16 h-16 bg-muted/30 rounded-lg flex-shrink-0 overflow-hidden">
                    {item.product.imgUrl?.thumbnail ? (
                      <img
                        src={item.product.imgUrl.thumbnail}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-6 w-6 text-muted-foreground/50" />
                      </div>
                    )}
                  </div>

                  {/* Conteúdo */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-foreground mb-1 line-clamp-1">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {item.product.brand}
                        </p>
                        <p className="text-sm font-medium text-primary mt-1">
                          R$ {item.product.price.toFixed(2)}
                        </p>
                      </div>

                      {/* Botão Remover */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.product.id)}
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* Controles de Quantidade */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full border-primary/20"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        >
                          <Minus className="h-4 w-4 text-primary" />
                        </Button>
                        <span className="text-lg font-bold min-w-[1.5rem] text-center">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          className="h-8 w-8 bg-primary hover:bg-primary/90 rounded-full"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4 text-white" />
                        </Button>
                      </div>

                      {/* Subtotal do item */}
                      <span className="text-lg font-bold text-foreground">
                        R$ {(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          </div>

          {/* Resumo - Desktop Sidebar */}
          <div className="md:col-span-1">
            <Card className="bg-muted/20 border-0 md:sticky md:top-24">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3 hidden md:block">Resumo do Pedido</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Subtotal ({getTotalItems()} {getTotalItems() === 1 ? 'item' : 'itens'})
                    </span>
                    <span className="font-medium">
                      R$ {getTotalPrice().toFixed(2)}
                    </span>
                  </div>
                  
                  {/* Taxa de entrega estimada */}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Taxa de entrega (estimada)</span>
                    <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : ''}`}>
                      {deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>

                  {/* Mensagem de frete grátis */}
                  {deliveryFee > 0 && (
                    <div className="text-xs text-blue-600 bg-blue-50 dark:bg-blue-950/20 p-2 rounded">
                      Adicione mais R$ {(parseFloat(getConfig('free_delivery_minimum', '50.00')) - getTotalPrice()).toFixed(2)} para frete grátis!
                    </div>
                  )}
                  
                  <div className="border-t border-border/50 pt-2 flex justify-between font-semibold">
                    <span>Total estimado</span>
                    <span className="text-primary text-lg">
                      R$ {(getTotalPrice() + deliveryFee).toFixed(2)}
                    </span>
                  </div>
                  
                  {/* Botão Desktop */}
                  <Button
                    onClick={() => navigate('/checkout')}
                    className="w-full h-10 bg-gradient-primary hover:opacity-90 font-semibold text-white rounded-xl mt-4 hidden md:flex"
                  >
                    Continuar Compra
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Button - Apenas Mobile */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t border-border/50 md:hidden safe-area-inset-bottom">
        <div className="container mx-auto max-w-md">
          <Button
            onClick={() => navigate('/checkout')}
            className="w-full h-12 bg-gradient-primary hover:opacity-90 font-semibold text-white rounded-xl"
          >
            Continuar Compra
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
