import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/admin/dashboard/StatCard';
import SalesChart from '../../components/admin/dashboard/SalesChart';
import RecentOrders from '../../components/admin/dashboard/RecentOrders';
import StockAlerts from '../../components/admin/dashboard/StockAlerts';
import { useDashboardSummary } from '../../hooks/useDashboardSummary';
import { useAdminOrders } from '@/hooks/useAdminOrders';
import {
  DollarSign,
  ClipboardList,
  Users,
  Package,
  Plus,
  Eye,
  AlertTriangle,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Receipt,
  Settings as SettingsIcon,
  Clock,
  CheckCircle,
  Truck,
  XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import CreateProductModal from '@/components/admin/products/CreateProductModal';
import { useCreateProduct, useCreateProductSilent, useUploadProductImageSilent } from '@/hooks/useProducts';
import { useQueryClient } from '@tanstack/react-query';
import { animatedToast } from '@/components/ui/animated-toast';

const Dashboard: React.FC = () => {
  const { data, isLoading, error } = useDashboardSummary();
  const { data: allOrders } = useAdminOrders(); // Buscar todos os pedidos para validação
  const [showSalesChart, setShowSalesChart] = useState(true);
  const [showCreateProductModal, setShowCreateProductModal] = useState(false);

  // Mutations para criar produto
  const createProductSilentMutation = useCreateProductSilent();
  const uploadProductImageSilentMutation = useUploadProductImageSilent();
  const queryClient = useQueryClient();



  // Validação da lógica de vendas (apenas em desenvolvimento)
  const validateSalesLogic = () => {
    if (!allOrders || process.env.NODE_ENV !== 'development') return null;

    const today = new Date().toDateString();
    const todayOrders = allOrders.filter(order =>
      new Date(order.createdAt).toDateString() === today
    );

    const confirmedOrders = todayOrders.filter(order =>
      ['aceito', 'em_preparo', 'enviado', 'entregue'].includes(order.status)
    );

    const cancelledOrders = todayOrders.filter(order => order.status === 'cancelado');
    const pendingOrders = todayOrders.filter(order => order.status === 'pendente');

    const calculatedSales = confirmedOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const apiSales = Number(data?.salesToday) || 0;

    // Validação removida para produção

    return {
      calculatedSales,
      apiSales,
      isCorrect: Math.abs(calculatedSales - apiSales) < 0.01,
      cancelledOrders: cancelledOrders.length,
      pendingOrders: pendingOrders.length
    };
  };

  const salesValidation = validateSalesLogic();



  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error) {
    // Error logging handled by error boundary
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-destructive text-lg font-semibold mb-2">
            Erro ao carregar dados do dashboard
          </div>
          <div className="text-muted-foreground mb-4">
            {error.message || 'Tente recarregar a página'}
          </div>
          <Button onClick={() => window.location.reload()}>
            Recarregar
          </Button>
        </div>
      </div>
    );
  }

  // Dados seguros com fallbacks
  const safeData = {
    pendingOrders: Number(data?.pendingOrders) || 0,
    salesToday: Number(data?.salesToday) || 0,
    totalActiveProducts: Number(data?.totalActiveProducts) || 0,
  };

  // Calcular contadores de pedidos por status
  const getOrderCountsByStatus = () => {
    if (!allOrders) return null;

    const counts = {
      pendente: 0,
      aceito: 0,
      em_preparo: 0,
      enviado: 0,
      entregue: 0,
      cancelado: 0
    };

    allOrders.forEach(order => {
      if (Object.prototype.hasOwnProperty.call(counts, order.status)) {
        counts[order.status as keyof typeof counts]++;
      }
    });

    return counts;
  };

  const orderCounts = getOrderCountsByStatus();

  // Função para criar produto
  const handleCreateProduct = async (data: any) => {
    try {
      // Log removido para produção

      const apiData = {
        name: String(data.name || ''),
        description: String(data.description || ''),
        price: Number(data.price) || 0,
        inStock: Number(data.inStock) || 0,
        brand: String(data.brand || ''),
        isActive: Boolean(data.isActive ?? true),
      };

      // Criar produto SEM invalidar queries automaticamente
      const createResponse = await createProductSilentMutation.mutateAsync(apiData as any);
      // Log removido para produção

      // Extrair o produto da resposta (pode estar em .data)
      const createdProduct = (createResponse as { data?: any }).data || createResponse;

      // Se há imagem, fazer upload
      if (data.imageFile && createdProduct?.id) {
        await uploadProductImageSilentMutation.mutateAsync({
          productId: createdProduct.id,
          imageFile: data.imageFile
        });
      }

      // Agora invalidar as queries manualmente para atualizar a lista
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });

      animatedToast.success('Produto criado com sucesso!');
      setShowCreateProductModal(false);

    } catch (error) {
      // Error logging handled by error boundary

      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string; details?: any[] } } };
        const errorMessage = axiosError.response?.data?.error || 'Erro ao criar produto. Tente novamente.';
        animatedToast.error(errorMessage);
      } else {
        animatedToast.error('Erro ao criar produto. Tente novamente.');
      }
    }
  };

  // Função para determinar status dos produtos
  const getProductsStatus = (totalProducts: number) => {
    if (totalProducts === 0) return {
      status: 'danger',
      text: 'Sem produtos',
      color: 'bg-red-500',
      dotColor: 'bg-red-500',
      textColor: 'text-red-600'
    };
    if (totalProducts < 5) return {
      status: 'warning',
      text: 'Catálogo pequeno',
      color: 'bg-amber-500',
      dotColor: 'bg-amber-500',
      textColor: 'text-amber-600'
    };
    if (totalProducts < 20) return {
      status: 'info',
      text: 'Catálogo médio',
      color: 'bg-blue-500',
      dotColor: 'bg-blue-500',
      textColor: 'text-blue-600'
    };
    return {
      status: 'success',
      text: 'Catálogo completo',
      color: 'bg-emerald-500',
      dotColor: 'bg-emerald-500',
      textColor: 'text-emerald-600'
    };
  };



  const getSalesTodayStatus = (sales: number): 'success' | 'warning' | 'danger' | 'info' => {
    // Verde para vendas (sempre positivo)
    return 'success';
  };

  const getPendingOrdersStatus = (orders: number): 'success' | 'warning' | 'danger' | 'info' => {
    // Laranja para pedidos (ação necessária)
    if (orders === 0) return 'success';
    if (orders > 10) return 'danger';
    return 'warning';
  };

  const getActiveProductsStatus = (products: number): 'success' | 'warning' | 'danger' | 'info' => {
    // Azul/info para produtos (informativo)
    return 'info';
  };

  return (
    <>
      {/* MOBILE VERSION - Simples e Direto */}
      <div className="md:hidden space-y-4 py-2">
        {/* Alerta Urgente - Destaque */}
        {safeData.pendingOrders > 0 && (
          <Link to="/admin/orders">
            <Card className="bg-gradient-to-r from-red-500 to-orange-500 border-0 shadow-lg">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-white animate-pulse" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">
                    {safeData.pendingOrders} {safeData.pendingOrders === 1 ? 'Pedido Novo' : 'Pedidos Novos'}
                  </p>
                  <p className="text-xs text-white/80">Toque para ver</p>
                </div>
                <ChevronUp className="h-5 w-5 text-white rotate-90" />
              </CardContent>
            </Card>
          </Link>
        )}

        {/* Validação de Vendas - Apenas em desenvolvimento */}
        {process.env.NODE_ENV === 'development' && salesValidation && !salesValidation.isCorrect && (
          <Card className="bg-yellow-100 dark:bg-yellow-900/20 border-yellow-500/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    ⚠️ Possível Inconsistência nas Vendas
                  </p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                    API: R$ {Number(salesValidation.apiSales).toFixed(2)} |
                    Calculado: R$ {Number(salesValidation.calculatedSales).toFixed(2)}
                  </p>
                  {salesValidation.cancelledOrders > 0 && (
                    <p className="text-xs text-yellow-700 dark:text-yellow-300">
                      {salesValidation.cancelledOrders} pedidos cancelados hoje
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Métricas Essenciais - Só 2 principais */}
        <div className="grid grid-cols-2 gap-4">
          <Link to="/admin/orders" className="block">
            <Card className="bg-gradient-primary text-primary-foreground shadow-primary/25 hover:shadow-primary/40 transition-shadow">
              <CardContent className="p-5 text-center">
                <DollarSign className="h-7 w-7 mx-auto mb-3 text-white" />
                <p className="text-sm opacity-90 mb-1">Vendas Hoje</p>
                <p className="text-xl font-bold">R$ {safeData.salesToday.toFixed(2)}</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/products" className="block">
            <Card className="bg-gradient-secondary text-secondary-foreground shadow-secondary/25 hover:shadow-secondary/40 transition-shadow relative">
              <CardContent className="p-5 text-center">
                <Package className="h-7 w-7 mx-auto mb-3 text-white" />
                <p className="text-sm opacity-90 mb-1">Produtos</p>
                <p className="text-xl font-bold">{safeData.totalActiveProducts}</p>

                {/* Status Indicator - Estilo Profissional */}
                <div className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow-lg">
                  <div className="flex items-center gap-1 px-2 py-1">
                    <div className={`w-2 h-2 rounded-full ${getProductsStatus(safeData.totalActiveProducts).dotColor}`} />
                    <span className={`text-[10px] font-medium ${getProductsStatus(safeData.totalActiveProducts).textColor}`}>
                      {getProductsStatus(safeData.totalActiveProducts).text}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Contadores de Pedidos por Status - Estilo Compacto */}
        {orderCounts && (
          <Card className="bg-card border-border/50">
            <CardContent className="p-4">
              <div className="space-y-3">
                {/* Título */}
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <ClipboardList className="h-4 w-4" />
                    Pedidos Ativos
                  </h3>
                  <Link to="/admin/orders">
                    <Button variant="ghost" size="sm" className="text-xs h-6 px-2 text-primary hover:text-primary/80">
                      Ver todos →
                    </Button>
                  </Link>
                </div>

                {/* Lista de Status - Apenas os urgentes */}
                <div className="space-y-2">
                  {/* Pendentes - Mais urgente */}
                  {orderCounts.pendente > 0 && (
                    <Link to="/admin/orders?status=pendente" className="block">
                      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-colors">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-amber-600" />
                          <span className="text-sm font-medium text-foreground">Pendentes</span>
                        </div>
                        <Badge className="bg-amber-500 text-white font-bold min-w-[28px] h-6 rounded-full">
                          {orderCounts.pendente}
                        </Badge>
                      </div>
                    </Link>
                  )}

                  {/* Aceitos - Próximo passo */}
                  {orderCounts.aceito > 0 && (
                    <Link to="/admin/orders?status=aceito" className="block">
                      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium text-foreground">Aceitos</span>
                        </div>
                        <Badge className="bg-blue-500 text-white font-bold min-w-[28px] h-6 rounded-full">
                          {orderCounts.aceito}
                        </Badge>
                      </div>
                    </Link>
                  )}

                  {/* Em Preparo - Em andamento */}
                  {orderCounts.em_preparo > 0 && (
                    <Link to="/admin/orders?status=em_preparo" className="block">
                      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 transition-colors">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-purple-600" />
                          <span className="text-sm font-medium text-foreground">Em Preparo</span>
                        </div>
                        <Badge className="bg-purple-500 text-white font-bold min-w-[28px] h-6 rounded-full">
                          {orderCounts.em_preparo}
                        </Badge>
                      </div>
                    </Link>
                  )}

                  {/* Estado vazio - Mais compacto */}
                  {orderCounts.pendente === 0 && orderCounts.aceito === 0 && orderCounts.em_preparo === 0 && (
                    <div className="text-center py-3">
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                        <span>Nenhum pedido ativo</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notificações e Ações Rápidas */}
        {safeData.pendingOrders > 0 ? (
          <Card className="bg-gradient-to-r from-orange-500 to-red-500 border-0 shadow-lg">
            <CardContent className="p-5 text-center">
              <AlertTriangle className="h-8 w-8 mx-auto mb-3 text-white animate-pulse" />
              <h3 className="text-white font-semibold mb-2">
                {safeData.pendingOrders} Pedido{safeData.pendingOrders > 1 ? 's' : ''} Pendente{safeData.pendingOrders > 1 ? 's' : ''}
              </h3>
              <p className="text-white/80 text-sm mb-4">Requer sua atenção</p>
              <Link to="/admin/orders">
                <Button variant="secondary" className="w-full h-10">
                  Gerenciar Pedidos
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-gradient-to-r from-green-500 to-emerald-500 border-0 shadow-lg">
            <CardContent className="p-5 text-center">
              <ClipboardList className="h-8 w-8 mx-auto mb-3 text-white" />
              <h3 className="text-white font-semibold mb-2">Tudo em Dia!</h3>
              <p className="text-white/80 text-sm mb-4">Nenhum pedido pendente</p>
              <Link to="/admin/orders">
                <Button variant="secondary" className="w-full h-10">
                  Ver Histórico de Pedidos
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Ações Principais */}
        <div className="grid grid-cols-1 gap-3">
          <Button
            className="h-14 w-full bg-gradient-primary hover:opacity-90 text-white font-semibold shadow-lg"
            onClick={() => setShowCreateProductModal(true)}
          >
            <Plus className="h-5 w-5 mr-2" />
            Adicionar Novo Produto
          </Button>

          <Button
            variant="outline"
            className="h-12 w-full bg-gradient-secondary text-white border-0 hover:opacity-90 font-medium shadow-md"
            onClick={async () => {
              try {
                const catalogUrl = `${window.location.origin}/storefront`;
                await navigator.clipboard.writeText(catalogUrl);
                animatedToast.success('Link do catálogo copiado!', {
                  description: 'Cole o link para compartilhar com seus clientes'
                });
              } catch (error) {
                // Fallback se clipboard não funcionar
                animatedToast.info('Link do catálogo', {
                  description: `${window.location.origin}/storefront`
                });
              }
            }}
          >
            <Eye className="h-4 w-4 mr-2" />
            Compartilhar Catálogo
          </Button>
        </div>
      </div>

      {/* DESKTOP VERSION - Completo e Panorâmico */}
      <div className="hidden md:block space-y-6">
        {/* Header Desktop */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Painel Inicial</h1>
            <p className="text-muted-foreground">Visão completa do seu negócio</p>
          </div>
          <div className="flex gap-3">
            {/* Link do Catálogo */}
            <Button
              variant="outline"
              className="bg-gradient-secondary text-white border-0 hover:opacity-90"
              onClick={async () => {
                try {
                  const catalogUrl = `${window.location.origin}/storefront`;
                  await navigator.clipboard.writeText(catalogUrl);
                  animatedToast.success('Link do catálogo copiado!', {
                    description: 'Cole o link para compartilhar com seus clientes'
                  });
                } catch (error) {
                  // Fallback se clipboard não funcionar
                  animatedToast.info('Link do catálogo', {
                    description: `${window.location.origin}/storefront`
                  });
                }
              }}
            >
              <Eye className="h-4 w-4 mr-2 text-current" />
              Compartilhar Catálogo
            </Button>

            <Button
              className="bg-gradient-primary hover:opacity-90"
              onClick={() => setShowCreateProductModal(true)}
            >
              <Plus className="h-4 w-4 mr-2 text-white" />
              Novo Produto
            </Button>
          </div>
        </div>

        {/* Alertas Desktop - Apenas dados reais */}
        {safeData.pendingOrders > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="bg-destructive/10 border-destructive/20">
              <CardContent className="p-4 flex items-center">
                <AlertTriangle className="h-5 w-5 text-destructive mr-3" />
                <div>
                  <p className="font-medium text-destructive">{safeData.pendingOrders} pedidos pendentes</p>
                  <p className="text-sm text-muted-foreground">Requer atenção</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Métricas Completas Desktop */}
        <div className="grid grid-cols-3 gap-4">
          <Link to="/admin/orders" className="block group">
            <StatCard
              title="Vendas Hoje"
              value={`R$ ${safeData.salesToday.toFixed(2)}`}
              icon={<DollarSign className="h-6 w-6 text-current" />}
              status={getSalesTodayStatus(safeData.salesToday)}
            />
          </Link>

          <Link to="/admin/orders?status=pending" className="block group">
            <StatCard
              title="Pedidos Pendentes"
              value={safeData.pendingOrders.toString()}
              icon={<ClipboardList className="h-6 w-6 text-current" />}
              status={getPendingOrdersStatus(safeData.pendingOrders)}
            />
          </Link>

          <Link to="/admin/products" className="block group">
            <StatCard
              title="Produtos Ativos"
              value={safeData.totalActiveProducts.toString()}
              icon={<Package className="h-6 w-6 text-current" />}
              status={getActiveProductsStatus(safeData.totalActiveProducts)}
            />
          </Link>
        </div>

        {/* Layout Desktop - 2 Colunas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna Principal - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Gráfico de Vendas */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Vendas dos Últimos 7 Dias
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowSalesChart(!showSalesChart)}
                  className="h-8 w-8 hover:bg-accent/50 transition-all duration-200"
                >
                  {showSalesChart ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </Button>
              </CardHeader>
              {showSalesChart && (
                <CardContent>
                  <SalesChart />
                </CardContent>
              )}
            </Card>

            {/* Pedidos Recentes */}
            <RecentOrders />
          </div>

          {/* Coluna Lateral - 1/3 */}
          <div className="space-y-4">
            {/* Alertas de Estoque */}
            <StockAlerts />

            {/* Notificações de Pedidos */}
            {safeData.pendingOrders > 0 ? (
              <Card className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-500/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2 text-orange-600 dark:text-orange-400">
                    <AlertTriangle className="h-4 w-4 animate-pulse" />
                    Ação Necessária
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                      {safeData.pendingOrders}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {safeData.pendingOrders === 1 ? 'Pedido Pendente' : 'Pedidos Pendentes'}
                    </p>
                  </div>

                  <Link to="/admin/orders" className="block">
                    <Button size="sm" className="w-full bg-gradient-primary hover:opacity-90">
                      Ver Pedidos
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
                <CardContent className="p-6 text-center">
                  <div className="bg-green-500/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <p className="font-medium text-green-700 mb-1">Tudo em Dia!</p>
                  <p className="text-xs text-muted-foreground">
                    Nenhum pedido pendente
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Ações Rápidas */}
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Ações Rápidas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/admin/products/new" className="block">
                  <Button variant="outline" size="sm" className="w-full justify-start h-8">
                    <Plus className="h-3 w-3 mr-2 text-current" />
                    Novo Produto
                  </Button>
                </Link>

                <Link to="/admin/orders" className="block">
                  <Button variant="outline" size="sm" className="w-full justify-start h-8">
                    <Receipt className="h-3 w-3 mr-2 text-current" />
                    Gerenciar Pedidos
                  </Button>
                </Link>

                <Link to="/admin/settings" className="block">
                  <Button variant="outline" size="sm" className="w-full justify-start h-8">
                    <SettingsIcon className="h-3 w-3 mr-2 text-current" />
                    Configurações
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Status Resumido */}
            <Card className="bg-card border-border/50">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Produtos</span>
                  <Badge variant="secondary" className="text-xs">
                    {safeData.totalActiveProducts}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Vendas Hoje</span>
                  <Badge variant="default" className="text-xs bg-green-500/20 text-green-600 border-green-500/30">
                    R$ {safeData.salesToday.toFixed(2)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modal de Criar Produto */}
      <CreateProductModal
        isOpen={showCreateProductModal}
        onClose={() => setShowCreateProductModal(false)}
        onSubmit={handleCreateProduct}
      />
    </>
  );
};

export default Dashboard;