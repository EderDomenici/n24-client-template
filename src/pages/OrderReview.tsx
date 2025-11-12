import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { useCreateOrder } from '@/hooks/useCheckout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Package } from 'lucide-react';
import CheckoutProgress from '@/components/shared/CheckoutProgress';
import { animatedToast } from '@/components/ui/animated-toast';
import { logger } from '@/lib/logger';

import { useMemo } from 'react';
import { usePublicProducts } from '@/hooks/useProducts';
import { useStoreConfig } from '@/hooks/usePublicStoreSettings';

interface OrderData {
  name: string;
  address: string;
  phone: string;
  paymentMethod: string;
  observation: string;
  deliveryType: 'delivery' | 'pickup';
}

const OrderReview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, getTotalItems, getTotalPrice, clearCart } = useCartStore();
  const createOrderMutation = useCreateOrder();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { getDeliveryFee, getConfig, settings } = useStoreConfig();

  const { data: currentProducts } = usePublicProducts(); // Para verificar estoque atual

  // Recuperar dados do state (vindos do checkout)
  const { customerData, items: stateItems, totalPrice } = location.state || {};
  const orderData: OrderData = customerData || {};

  const subtotal = getTotalPrice();

  // Calcular taxa de entrega usando configurações reais
  const deliveryFee = useMemo(() => {
    if (orderData.deliveryType === 'pickup') return 0;
    
    return getDeliveryFee(subtotal);
  }, [orderData.deliveryType, subtotal, getDeliveryFee]);
  
  const total = subtotal + deliveryFee;

  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      'dinheiro': 'Dinheiro',
      'pix': 'PIX',
      'cartao-debito': 'Cartão de Débito',
      'cartao-credito': 'Cartão de Crédito'
    };
    return methods[method] || method;
  };

  const handleEditAddress = () => {
    navigate('/checkout', { state: { editMode: true } });
  };

  const handleEditPayment = () => {
    navigate('/checkout', { state: { editMode: true, focusPayment: true } });
  };

  const handleFinalizeOrder = async () => {
    setIsSubmitting(true);

    try {
      // Validar estoque atual antes de criar pedido
      const stockValidation = items.some(item => {
        // Buscar produto atual para verificar estoque atualizado
        const currentProduct = currentProducts?.find(p => p.id === item.product.id);
        const currentStock = currentProduct?.inStock ?? item.product.inStock;
        
        if (currentStock <= 0) {
          animatedToast.error(`${item.product.name} está fora de estoque!`);
          return true;
        }
        if (item.quantity > currentStock) {
          animatedToast.error(`${item.product.name}: quantidade solicitada (${item.quantity}) excede estoque atual (${currentStock})`);
          return true;
        }
        return false;
      });

      if (stockValidation) {
        setIsSubmitting(false);
        animatedToast.error('Alguns produtos não têm estoque suficiente. Volte ao carrinho para ajustar.');
        // Opcional: redirecionar para o carrinho após 3 segundos
        setTimeout(() => {
          navigate('/cart');
        }, 3000);
        return;
      }

      // Criar pedido via API
      const checkoutData = {
        customerName: orderData.name,
        customerPhone: orderData.phone,
        deliveryAddress: orderData.address,
        items: items
      };

      const newOrder = await createOrderMutation.mutateAsync(checkoutData);
      
      // Limpar carrinho após sucesso
      clearCart();
      
      // Mostrar sucesso e redirecionar
      animatedToast.success('Pedido criado com sucesso!');
      
      // Navegar para página de confirmação com ID do pedido
      navigate(`/order-confirmation/${newOrder.id}`);
      
    } catch (error: any) {
      logger.error('Erro ao criar pedido:', error);
      
      // Tratamento específico para erros de estoque
      if (error.response?.status === 400 || error.response?.status === 500) {
        const errorMessage = error.response?.data?.message || error.response?.data?.error;
        
        if (errorMessage && errorMessage.toLowerCase().includes('estoque')) {
          animatedToast.error('Produto sem estoque suficiente. Atualize seu carrinho.');
        } else if (errorMessage && errorMessage.toLowerCase().includes('stock')) {
          animatedToast.error('Produto sem estoque suficiente. Atualize seu carrinho.');
        } else if (errorMessage) {
          animatedToast.error(errorMessage);
        } else {
          animatedToast.error('Erro ao processar pedido. Verifique os produtos e tente novamente.');
        }
      } else {
        animatedToast.error('Erro ao processar pedido. Tente novamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (getTotalItems() === 0 || !orderData.name) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-lg font-semibold mb-2">Dados Incompletos</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Complete os dados de entrega primeiro
            </p>
            <Button onClick={() => navigate('/checkout')} className="bg-gradient-primary">
              Preencher Dados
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
              onClick={() => navigate(-1)}
              className="h-10 w-10"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">Revisar Pedido</h1>
          </div>
        </div>
        <CheckoutProgress currentStep={3} />
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-md md:max-w-4xl pb-24">
        <div className="space-y-6 md:grid md:grid-cols-3 md:gap-8 md:space-y-0">
          <div className="md:col-span-2 space-y-6">
          {/* Itens do Pedido */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4">Itens do Pedido</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                  {/* Imagem do produto */}
                  <div className="w-12 h-12 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                    {item.product.imgUrl?.thumbnail ? (
                      <img
                        src={item.product.imgUrl.thumbnail}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Detalhes do produto */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm text-foreground line-clamp-1">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {item.product.brand}
                    </p>
                  </div>

                  {/* Quantidade e preço */}
                  <div className="text-right">
                    <div className="text-sm font-medium text-foreground">
                      {item.quantity} x R$ {item.product.price.toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Informações de Entrega/Retirada */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4">
              {orderData.deliveryType === 'pickup' ? 'Retirada na Loja' : 'Endereço de Delivery'}
            </h2>
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {orderData.deliveryType === 'pickup' ? (
                    <>
                      <p className="font-medium text-sm text-foreground mb-1">
                        Retirar na Loja
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Você receberá uma confirmação via WhatsApp quando o pedido estiver pronto para retirada.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-sm text-foreground mb-1">
                        {orderData.address.split(',')[0] || orderData.address}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {orderData.address}
                      </p>
                    </>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEditAddress}
                  className="text-primary hover:text-primary/80 text-xs font-medium"
                >
                  Alterar
                </Button>
              </div>
            </div>
          </section>

          {/* Forma de Pagamento */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4">Forma de Pagamento</h2>
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-foreground">
                    {getPaymentMethodLabel(orderData.paymentMethod)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Pagamento na entrega
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEditPayment}
                  className="text-primary hover:text-primary/80 text-xs font-medium"
                >
                  Alterar
                </Button>
              </div>
            </div>
          </section>

          </div>

          {/* Resumo de Valores - Desktop Sidebar */}
          <div className="md:col-span-1">
            <Card className="bg-muted/20 border-0 md:sticky md:top-24">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4 hidden md:block">Resumo Final</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">R$ {subtotal.toFixed(2)}</span>
                  </div>
                  
                  {orderData.deliveryType === 'delivery' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Taxa de entrega
                        {deliveryFee === 0 && (
                          <span className="text-xs text-green-600 ml-1">
                            (Grátis acima de R$ {parseFloat(settings?.free_delivery_minimum || '0').toFixed(2)})
                          </span>
                        )}
                      </span>
                      <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : ''}`}>
                        {deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2)}`}
                      </span>
                    </div>
                  )}

                  {orderData.deliveryType === 'pickup' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Retirada na loja</span>
                      <span className="font-medium text-green-600">Grátis</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-border/50">
                    <span className="text-foreground">Total</span>
                    <span className="text-primary">R$ {total.toFixed(2)}</span>
                  </div>

                  {/* Botão Desktop */}
                  <Button
                    onClick={handleFinalizeOrder}
                    disabled={isSubmitting}
                    className="w-full h-10 bg-gradient-primary hover:opacity-90 font-semibold text-white rounded-xl mt-4 hidden md:flex"
                  >
                    {isSubmitting ? 'Finalizando...' : 'Finalizar Pedido'}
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
            onClick={handleFinalizeOrder}
            disabled={isSubmitting}
            className="w-full h-12 bg-gradient-primary hover:opacity-90 font-semibold text-white rounded-xl"
          >
            {isSubmitting ? 'Finalizando...' : 'Finalizar Pedido'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderReview;