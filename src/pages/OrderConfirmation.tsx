import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Package, ArrowLeft, MessageCircle } from 'lucide-react';
import { getPublicOrderById } from '@/services/orderService';
import { Order } from '@/types';
import { animatedToast } from '@/components/ui/animated-toast';
import { logger } from '@/lib/logger';

const OrderConfirmation = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      
      try {
        const orderData = await getPublicOrderById(parseInt(orderId));
        setOrder(orderData);
      } catch (error) {
        logger.error('Erro ao buscar pedido:', error);
        animatedToast.error('Erro ao carregar dados do pedido');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'aceito':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'em_preparo':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'enviado':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
      case 'entregue':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'cancelado':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'Pendente';
      case 'aceito':
        return 'Aceito';
      case 'em_preparo':
        return 'Em Preparo';
      case 'enviado':
        return 'Enviado';
      case 'entregue':
        return 'Entregue';
      case 'cancelado':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const handleWhatsAppContact = () => {
    if (!order) return;
    
    const message = `Olá! Gostaria de saber sobre o meu pedido #${order.id}`;
    const whatsappUrl = `https://wa.me/5511999999999?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p>Carregando dados do pedido...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-lg font-semibold mb-2">Pedido não encontrado</h2>
            <p className="text-sm text-muted-foreground mb-4">
              O pedido solicitado não foi encontrado
            </p>
            <Button onClick={() => navigate('/')} className="bg-gradient-primary">
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card/50 backdrop-blur-sm border-b border-border/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 max-w-md">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className="h-10 w-10 p-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Pedido Confirmado</h1>
              <p className="text-sm text-muted-foreground">#{order.id}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-md space-y-6">
        {/* Success Message */}
        <Card className="bg-green-500/10 border-green-500/20">
          <CardContent className="p-6 text-center">
            <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
            <h2 className="text-xl font-bold mb-2">Pedido Realizado!</h2>
            <p className="text-sm text-muted-foreground">
              Seu pedido foi recebido e está sendo processado
            </p>
          </CardContent>
        </Card>

        {/* Order Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Detalhes do Pedido</span>
              <Badge className={getStatusColor(order.status)}>
                {getStatusLabel(order.status)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Cliente</p>
              <p className="font-medium">{order.customerName}</p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground">Telefone</p>
              <p className="font-medium">{order.customerPhone}</p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground">Endereço de Entrega</p>
              <p className="font-medium">{order.deliveryAddress}</p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-xl font-bold text-primary">
                R$ {order.totalPrice.toFixed(2)}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground">Data do Pedido</p>
              <p className="font-medium">
                {new Date(order.createdAt).toLocaleString('pt-BR')}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Items */}
        {order.items && order.items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Itens do Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{item.product?.name || 'Produto'}</p>
                      <p className="text-sm text-muted-foreground">
                        Qtd: {item.quantity}
                      </p>
                    </div>
                    <p className="font-medium">
                      R$ {(item.priceAtPurchase * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={handleWhatsAppContact}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Entrar em Contato
          </Button>
          
          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="w-full"
          >
            Continuar Comprando
          </Button>
        </div>
      </main>
    </div>
  );
};

export default OrderConfirmation;