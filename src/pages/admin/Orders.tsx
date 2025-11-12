import React, { useState } from 'react'
import { Search, Eye, MessageCircle, Plus, Filter, ChevronDown, ChevronRight, Clock, CheckCircle, Truck, Package, XCircle, MapPin, Phone, User, Navigation } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useAdminOrders, useUpdateOrderStatus, useCancelOrder } from '@/hooks/useAdminOrders'
import { useOrderDetails } from '@/hooks/useOrderDetails'
import { animatedToast } from '@/components/ui/animated-toast'
import { Order } from '@/types'
import { CreateManualOrderModal } from '@/components/admin/orders/CreateManualOrderModal'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const statusConfig = {
  pendente: {
    label: 'Pendentes',
    color: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    bgColor: 'bg-amber-500/10 border-amber-500/20',
    icon: Clock
  },
  aceito: {
    label: 'Aceitos',
    color: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    bgColor: 'bg-blue-500/10 border-blue-500/20',
    icon: CheckCircle
  },
  em_preparo: {
    label: 'Em Preparo',
    color: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    bgColor: 'bg-purple-500/10 border-purple-500/20',
    icon: Package
  },
  enviado: {
    label: 'Enviados',
    color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    bgColor: 'bg-indigo-500/10 border-indigo-500/20',
    icon: Truck
  },
  entregue: {
    label: 'Finalizados',
    color: 'bg-green-500/20 text-green-300 border-green-500/30',
    bgColor: 'bg-green-500/10 border-green-500/20',
    icon: CheckCircle
  },
  cancelado: {
    label: 'Cancelados',
    color: 'bg-red-500/20 text-red-300 border-red-500/30',
    bgColor: 'bg-red-500/10 border-red-500/20',
    icon: XCircle
  }
}

// Função para identificar se é retirada na loja
const isPickupOrder = (order: Order): boolean => {
  return order.deliveryAddress === 'RETIRADA NA LOJA' || order.deliveryType === 'pickup';
};

// Função para abrir Google Maps com endereço
const openMaps = (address: string) => {
  const encodedAddress = encodeURIComponent(address);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  window.open(mapsUrl, '_blank');
};

// Componente separado para o card do pedido mobile
const OrderCard: React.FC<{ order: Order; onUpdateStatus: (orderId: number, status: string) => void }> = ({ order, onUpdateStatus }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Buscar detalhes do pedido apenas quando expandido
  const { data: orderDetails, isLoading: loadingDetails } = useOrderDetails(order.id, isExpanded);
  
  // Verificar se é pedido para retirada
  const isPickup = isPickupOrder(order);

  const openWhatsApp = (phone: string, orderId: string) => {
    const message = `Olá! Sobre o pedido #${orderId}...`;
    const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  return (
    <div className="bg-card border rounded-lg overflow-hidden">
      {/* Header do pedido */}
      <div className="p-3 space-y-3">
        {/* Info básica - Clicável para expandir detalhes */}
        <div
          className="flex items-start justify-between cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground">Pedido #{order.id}</h3>
              {isPickup && (
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                  Retirada
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">{order.customerName || 'Cliente não informado'}</p>
            <p className="text-sm font-semibold text-orange-500 mt-1">{formatCurrency(order.totalPrice || 0)}</p>
          </div>
          <div className="flex items-center gap-2 ml-2">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            )}
          </div>
        </div>

        {/* Botões de ação - Sempre visíveis */}
        <div className="flex gap-2">
          {/* Botões de ação principais baseados no status */}
          {order.status === 'pendente' && (
            <>
              <Button
                size="sm"
                className="flex-1 bg-green-600 hover:bg-green-700 h-9"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateStatus(order.id, 'aceito');
                }}
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                Aceitar
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1 h-9"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateStatus(order.id, 'cancelado');
                }}
              >
                <XCircle className="w-4 h-4 mr-1" />
                Recusar
              </Button>
            </>
          )}

          {order.status === 'aceito' && (
            <Button
              size="sm"
              className="flex-1 bg-purple-600 hover:bg-purple-700 h-9"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus(order.id, 'em_preparo');
              }}
            >
              <Package className="w-4 h-4 mr-2" />
              Iniciar Preparo
            </Button>
          )}

          {order.status === 'em_preparo' && !isPickup && (
            <Button
              size="sm"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 h-9"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus(order.id, 'enviado');
              }}
            >
              <Truck className="w-4 h-4 mr-2" />
              Enviar
            </Button>
          )}

          {order.status === 'em_preparo' && isPickup && (
            <Button
              size="sm"
              className="flex-1 bg-green-600 hover:bg-green-700 h-9"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus(order.id, 'entregue');
              }}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Pronto
            </Button>
          )}

          {order.status === 'enviado' && !isPickup && (
            <Button
              size="sm"
              className="flex-1 bg-green-600 hover:bg-green-700 h-9"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus(order.id, 'entregue');
              }}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Entregue
            </Button>
          )}

          {/* Botões secundários - sempre visíveis */}
          <Button
            size="sm"
            variant="ghost"
            className="text-green-600 hover:text-green-700 hover:bg-green-50 h-9 px-3"
            onClick={(e) => {
              e.stopPropagation();
              openWhatsApp(order.customerPhone, order.id.toString());
            }}
          >
            <MessageCircle className="w-4 h-4" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground h-9 px-3"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>

          {/* Botão de cancelar para status que permitem (exceto pendente que já tem recusar) */}
          {!['pendente', 'cancelado', 'entregue'].includes(order.status) && (
            <Button
              size="sm"
              variant="ghost"
              className="text-red-500 hover:text-red-600 hover:bg-red-50 h-9 px-3"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus(order.id, 'cancelado');
              }}
            >
              <XCircle className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Detalhes expandidos */}
      {isExpanded && (
        <div className="px-3 pb-3 space-y-3 border-t border-border pt-3 bg-muted/20">
          {/* Informações do cliente */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">{order.customerName || 'Nome não informado'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{order.customerPhone || 'Telefone não informado'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <span className="text-sm">{order.deliveryAddress || 'Endereço não informado'}</span>
                {!isPickup && order.deliveryAddress && order.deliveryAddress !== 'RETIRADA NA LOJA' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-1 h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      openMaps(order.deliveryAddress);
                    }}
                  >
                    <Navigation className="w-3 h-3 mr-1" />
                    Abrir no Maps
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Itens do pedido */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Itens do Pedido:</p>
            <div className="space-y-1 bg-background rounded-lg p-2">
              {loadingDetails ? (
                <p className="text-sm text-muted-foreground">Carregando itens...</p>
              ) : orderDetails?.items && orderDetails.items.length > 0 ? (
                orderDetails.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.quantity}x {item.product?.name || 'Produto'}</span>
                    <span className="font-medium">{formatCurrency((item.quantity || 0) * (item.priceAtPurchase || 0))}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhum item encontrado</p>
              )}
            </div>
          </div>

          {/* Total */}
          <div className="pt-2 border-t border-border">
            <div className="flex justify-between font-semibold">
              <span>Total:</span>
              <span className="text-orange-500">{formatCurrency(order.totalPrice || 0)}</span>
            </div>
          </div>

          {/* Datas */}
          <div className="text-xs text-muted-foreground space-y-1">
            <p>Criado: {formatDateTime(order.createdAt)}</p>
            <p>Atualizado: {formatDateTime(order.updatedAt)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    pendente: true,
    aceito: true,
    em_preparo: true,
    enviado: true,
    entregue: false,
    cancelado: false
  })

  const { data: orders, isLoading, error } = useAdminOrders(selectedStatus === 'all' ? undefined : selectedStatus)
  const updateOrderStatusMutation = useUpdateOrderStatus()
  const cancelOrderMutation = useCancelOrder()
  
  // Buscar detalhes do pedido selecionado quando o modal estiver aberto
  const { data: selectedOrderDetails, isLoading: loadingSelectedDetails } = useOrderDetails(
    selectedOrder?.id || 0, 
    isDetailsOpen && !!selectedOrder
  )

  // Debug logs removed for production

  const handleUpdateStatus = async (orderId: number, status: string) => {
    // Se for cancelamento, abrir dialog de confirmação
    if (status === 'cancelado') {
      const order = orders?.find(o => o.id === orderId);
      if (order) {
        setOrderToCancel(order);
        setIsCancelDialogOpen(true);
      }
      return;
    }

    try {
      // Para outros status, usar updateOrderStatus
      await updateOrderStatusMutation.mutateAsync({ orderId, status })
      
      // Verificar se é pedido de retirada
      const order = orders?.find(o => o.id === orderId);
      const isPickup = order ? isPickupOrder(order) : false;
      
      const statusMessages = {
        'aceito': 'aceito com sucesso!',
        'em_preparo': 'movido para preparo!',
        'enviado': 'marcado como enviado!',
        'entregue': isPickup ? 'marcado como pronto para retirada!' : 'marcado como entregue!'
      }
      
      const message = statusMessages[status as keyof typeof statusMessages] || 'atualizado com sucesso!'
      animatedToast.success(`Pedido #${orderId} foi ${message}`)
    } catch (error) {
      animatedToast.error('Não foi possível atualizar o status do pedido.')
    }
  }

  const confirmCancelOrder = async () => {
    if (!orderToCancel) return;

    try {
      await cancelOrderMutation.mutateAsync(orderToCancel.id)
      animatedToast.success(`Pedido #${orderToCancel.id} foi cancelado e estoque devolvido!`)
      setIsCancelDialogOpen(false);
      setOrderToCancel(null);
      setIsDetailsOpen(false);
    } catch (error) {
      animatedToast.error('Não foi possível cancelar o pedido.')
    }
  }

  // Usar apenas os dados reais da API
  const allOrders = orders || []

  const filteredOrders = allOrders?.filter((order: Order) => {
    const matchesSearch = (order.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.customerPhone || '').includes(searchTerm) ||
      order.id.toString().includes(searchTerm)
    return matchesSearch
  }) || []

  const groupedOrders = filteredOrders.reduce((acc: Record<string, Order[]>, order: Order) => {
    if (!acc[order.status]) {
      acc[order.status] = []
    }
    acc[order.status].push(order)
    return acc
  }, {} as Record<string, Order[]>)

  const toggleSection = (status: string) => {
    setOpenSections(prev => ({
      ...prev,
      [status]: !prev[status]
    }))
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const openWhatsApp = (phone: string, orderId: string) => {
    const message = `Olá! Sobre seu pedido #${orderId}...`
    const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order)
    setIsDetailsOpen(true)
  }



  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando pedidos...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <XCircle className="h-8 w-8 text-destructive mx-auto mb-4" />
          <p className="text-destructive">Erro ao carregar pedidos</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pedidos</h1>
          <p className="text-muted-foreground">
            Controle todos os pedidos da sua tabacaria
          </p>
        </div>
        <div className="hidden md:block">
          <Button
            className="bg-gradient-primary hover:opacity-90"
            onClick={() => setIsCreateOrderOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Novo Pedido Manual
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-2 justify-end">
          {/* Toggle de filtro */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={isFilterOpen ? "bg-primary/10 border-primary/30" : ""}
          >
            <Filter className="w-4 h-4" />
          </Button>
          
          {/* Toggle de busca */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={isSearchOpen ? "bg-primary/10 border-primary/30" : ""}
          >
            <Search className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Campo de busca expansível */}
        {isSearchOpen && (
          <div className="relative animate-in slide-in-from-top-2 duration-300">
            <Input
              placeholder="Buscar pedidos por cliente, ID ou telefone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
              autoFocus
            />
          </div>
        )}
        
        {/* Filtros expansíveis */}
        {isFilterOpen && (
          <div className="flex flex-wrap gap-2 animate-in slide-in-from-top-2 duration-300">
            <Button
              variant={selectedStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('all')}
            >
              Todos Status
            </Button>
            {Object.entries(statusConfig).map(([status, config]) => (
              <Button
                key={status}
                variant={selectedStatus === status ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedStatus(status)}
                className="flex items-center gap-1"
              >
                {React.createElement(config.icon, { className: "w-3 h-3" })}
                {config.label}
              </Button>
            ))}
          </div>
        )}
      </div>



      {/* Mobile View - Seções Colapsáveis por Status */}
      <div className="block lg:hidden space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum pedido encontrado</h3>
            <p className="text-muted-foreground">
              {searchTerm ? 'Tente buscar por outro termo' : 'Ainda não há pedidos cadastrados'}
            </p>
          </div>
        ) : (
          Object.entries(statusConfig).map(([status, config]) => {
            const statusOrders = groupedOrders[status] || []
            const isOpen = openSections[status]

            if (statusOrders.length === 0) return null;

            return (
              <Collapsible key={status} open={isOpen} onOpenChange={() => toggleSection(status)}>
                <CollapsibleTrigger asChild>
                  <div className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${config.bgColor}`}>
                    <div className="flex items-center gap-2">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                      {React.createElement(config.icon, { className: "w-5 h-5" })}
                      <div>
                        <h3 className="font-semibold text-foreground">{config.label}</h3>
                        <p className="text-xs text-muted-foreground">
                          {statusOrders.length} {statusOrders.length === 1 ? 'pedido' : 'pedidos'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-orange-500">
                        {formatCurrency(statusOrders.reduce((sum: number, order: Order) => sum + order.totalPrice, 0))}
                      </p>
                    </div>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent className="mt-2 space-y-2">
                  {statusOrders.map((order) => (
                    <OrderCard key={order.id} order={order} onUpdateStatus={handleUpdateStatus} />
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )
          })
        )}
      </div>

      {/* Desktop View - Collapsible Sections */}
      <div className="hidden lg:block space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum pedido encontrado</h3>
            <p className="text-muted-foreground">
              {searchTerm ? 'Tente buscar por outro termo' : 'Ainda não há pedidos cadastrados'}
            </p>
          </div>
        ) : (
          Object.entries(statusConfig).map(([status, config]) => {
            const orders = groupedOrders[status] || []
            const isOpen = openSections[status]

            return (
              <Collapsible key={status} open={isOpen} onOpenChange={() => toggleSection(status)}>
                <CollapsibleTrigger asChild>
                  <div className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${config.bgColor}`}>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {isOpen ? (
                          <ChevronDown className="w-5 h-5 text-muted-foreground transition-transform" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-muted-foreground transition-transform" />
                        )}
                        {React.createElement(config.icon, { className: "w-6 h-6" })}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-lg">{config.label}</h3>
                        <p className="text-sm text-muted-foreground">
                          {orders.length === 0 ? 'Nenhum pedido' :
                            orders.length === 1 ? '1 pedido' :
                              `${orders.length} pedidos`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {orders.length > 0 && (
                        <div className="text-right">
                          <p className="font-semibold text-foreground">
                            {formatCurrency(orders.reduce((sum: number, order: Order) => sum + order.totalPrice, 0))}
                          </p>
                          <p className="text-sm text-muted-foreground">Total</p>
                        </div>
                      )}
                      <Badge variant="secondary" className="text-lg px-3 py-1">
                        {orders.length}
                      </Badge>
                    </div>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent className="mt-2">
                  <div className="space-y-2 pl-4">
                    {orders.map((order) => {
                      const isPickup = isPickupOrder(order);
                      
                      return (
                        <div key={order.id} className="bg-card border rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-4">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-foreground">Pedido #{order.id}</h4>
                                    {isPickup && (
                                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                                        Retirada
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground">{order.customerName}</p>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {formatTime(order.createdAt)}
                                </div>
                                <div className="font-semibold text-orange-500">
                                  {formatCurrency(order.totalPrice)}
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2 ml-4">
                              {/* Botões de ação baseados no status */}
                              {order.status === 'pendente' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={() => handleUpdateStatus(order.id, 'aceito')}
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Aceitar
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => handleUpdateStatus(order.id, 'cancelado')}
                                  >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Recusar
                                  </Button>
                                </>
                              )}

                              {order.status === 'aceito' && (
                                <Button 
                                  size="sm" 
                                  className="bg-purple-600 hover:bg-purple-700"
                                  onClick={() => handleUpdateStatus(order.id, 'em_preparo')}
                                >
                                  <Package className="w-4 h-4 mr-2" />
                                  Iniciar Preparo
                                </Button>
                              )}

                              {order.status === 'em_preparo' && !isPickup && (
                                <Button 
                                  size="sm" 
                                  className="bg-indigo-600 hover:bg-indigo-700"
                                  onClick={() => handleUpdateStatus(order.id, 'enviado')}
                                >
                                  <Truck className="w-4 h-4 mr-2" />
                                  Marcar Enviado
                                </Button>
                              )}

                              {order.status === 'em_preparo' && isPickup && (
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => handleUpdateStatus(order.id, 'entregue')}
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Pronto p/ Retirada
                                </Button>
                              )}

                              {order.status === 'enviado' && (
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => handleUpdateStatus(order.id, 'entregue')}
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Marcar Entregue
                                </Button>
                              )}

                              {/* Botões secundários - sempre visíveis */}
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => openOrderDetails(order)}
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => openWhatsApp(order.customerPhone, order.id.toString())}
                              >
                                <MessageCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {orders.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground bg-card/50 rounded-lg border-2 border-dashed">
                        <div className="mb-2">
                          {React.createElement(config.icon, { className: "w-12 h-12 mx-auto opacity-50" })}
                        </div>
                        <p>Nenhum pedido {config.label.toLowerCase()}</p>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )
          }))}
      </div>

      {/* Modal de Detalhes do Pedido */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Detalhes do Pedido #{selectedOrder?.id}
            </DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Status e Valor */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <Badge className={statusConfig[selectedOrder.status as keyof typeof statusConfig]?.color || 'bg-gray-100 text-gray-800'}>
                  {React.createElement(statusConfig[selectedOrder.status as keyof typeof statusConfig]?.icon || Clock, { className: "w-4 h-4 mr-2" })}
                  {statusConfig[selectedOrder.status as keyof typeof statusConfig]?.label || selectedOrder.status}
                </Badge>
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-500">{formatCurrency(selectedOrder.totalPrice)}</p>
                  <p className="text-sm text-muted-foreground">Total do pedido</p>
                </div>
              </div>

              {/* Informações do Cliente */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informações do Cliente
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Nome</p>
                    <p className="font-medium">{selectedOrder.customerName}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Telefone</p>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <p className="font-medium">{selectedOrder.customerPhone}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Endereço de Entrega</p>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 mt-1" />
                    <div className="flex-1">
                      <p className="font-medium">{selectedOrder.deliveryAddress}</p>
                      {!isPickupOrder(selectedOrder) && selectedOrder.deliveryAddress && selectedOrder.deliveryAddress !== 'RETIRADA NA LOJA' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                          onClick={() => openMaps(selectedOrder.deliveryAddress)}
                        >
                          <Navigation className="w-4 h-4 mr-2" />
                          Abrir no Google Maps
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Itens do Pedido */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Itens do Pedido</h3>
                <div className="space-y-3">
                  {loadingSelectedDetails ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                      <p className="text-sm text-muted-foreground">Carregando itens...</p>
                    </div>
                  ) : selectedOrderDetails?.items && selectedOrderDetails.items.length > 0 ? (
                    selectedOrderDetails.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{item.product?.name || 'Produto'}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(item.priceAtPurchase)} × {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatCurrency(item.priceAtPurchase * item.quantity)}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                      <p className="text-sm text-muted-foreground">Nenhum item encontrado</p>
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-orange-500">{formatCurrency(selectedOrderDetails?.totalPrice || selectedOrder.totalPrice)}</span>
                  </div>
                </div>
              </div>

              {/* Datas */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Histórico</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Pedido Criado</p>
                    <p className="font-medium">{formatDateTime(selectedOrder.createdAt)}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Última Atualização</p>
                    <p className="font-medium">{formatDateTime(selectedOrder.updatedAt)}</p>
                  </div>
                </div>
              </div>

              {/* Ações */}
              <div className="space-y-3 pt-4 border-t">
                {/* Botões de mudança de status */}
                <div className="flex flex-wrap gap-2">
                  {selectedOrder.status === 'pendente' && (
                    <>
                      <Button
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => {
                          handleUpdateStatus(selectedOrder.id, 'aceito');
                          setIsDetailsOpen(false);
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Aceitar Pedido
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          handleUpdateStatus(selectedOrder.id, 'cancelado');
                          setIsDetailsOpen(false);
                        }}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Recusar Pedido
                      </Button>
                    </>
                  )}

                  {selectedOrder.status === 'aceito' && (
                    <Button
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => {
                        handleUpdateStatus(selectedOrder.id, 'em_preparo');
                        setIsDetailsOpen(false);
                      }}
                    >
                      <Package className="w-4 h-4 mr-2" />
                      Iniciar Preparo
                    </Button>
                  )}

                  {selectedOrder.status === 'em_preparo' && !isPickupOrder(selectedOrder) && (
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700"
                      onClick={() => {
                        handleUpdateStatus(selectedOrder.id, 'enviado');
                        setIsDetailsOpen(false);
                      }}
                    >
                      <Truck className="w-4 h-4 mr-2" />
                      Marcar como Enviado
                    </Button>
                  )}

                  {selectedOrder.status === 'em_preparo' && isPickupOrder(selectedOrder) && (
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        handleUpdateStatus(selectedOrder.id, 'entregue');
                        setIsDetailsOpen(false);
                      }}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Pronto para Retirada
                    </Button>
                  )}

                  {selectedOrder.status === 'enviado' && !isPickupOrder(selectedOrder) && (
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        handleUpdateStatus(selectedOrder.id, 'entregue');
                        setIsDetailsOpen(false);
                      }}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Marcar como Entregue
                    </Button>
                  )}
                </div>

                {/* Ações secundárias */}
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => openWhatsApp(selectedOrder.customerPhone, selectedOrder.id.toString())}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Enviar WhatsApp
                  </Button>
                  <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                    Fechar
                  </Button>
                </div>

                {/* Botão de cancelar (se aplicável) */}
                {!['cancelado', 'entregue'].includes(selectedOrder.status) && (
                  <Button
                    variant="outline"
                    className="w-full border-red-500 text-red-500 hover:bg-red-50"
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'cancelado');
                      setIsDetailsOpen(false);
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Cancelar Pedido
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de Confirmação de Cancelamento */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="w-5 h-5" />
              Confirmar Cancelamento
            </DialogTitle>
          </DialogHeader>

          {orderToCancel && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <p className="text-sm text-muted-foreground">Você está prestes a cancelar:</p>
                <div className="space-y-1">
                  <p className="font-semibold">Pedido #{orderToCancel.id}</p>
                  <p className="text-sm">{orderToCancel.customerName}</p>
                  <p className="text-sm font-semibold text-orange-500">
                    {formatCurrency(orderToCancel.totalPrice)}
                  </p>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-sm text-amber-800">
                  ⚠️ O estoque dos produtos será devolvido automaticamente.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setIsCancelDialogOpen(false);
                    setOrderToCancel(null);
                  }}
                >
                  Voltar
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={confirmCancelOrder}
                  disabled={cancelOrderMutation.isPending}
                >
                  {cancelOrderMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Cancelando...
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 mr-2" />
                      Sim, Cancelar
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Criar Pedido Manual */}
      <CreateManualOrderModal
        open={isCreateOrderOpen}
        onOpenChange={setIsCreateOrderOpen}
        onSuccess={() => {
          // Recarregar pedidos após criar
          animatedToast.success('Pedido criado com sucesso!');
        }}
      />

      {/* Floating Action Button - Mobile */}
      <div className="md:hidden">
        <Button
          className="fixed bottom-24 right-4 z-40 h-auto px-4 py-3 rounded-full bg-gradient-primary hover:opacity-90 shadow-lg shadow-primary/25 flex items-center gap-2"
          onClick={() => setIsCreateOrderOpen(true)}
        >
          <Plus className="h-5 w-5 text-white" />
          <span className="text-white font-medium text-sm">Pedido</span>
        </Button>
      </div>
    </div>
  )
}