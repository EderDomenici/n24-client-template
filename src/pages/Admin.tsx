import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Package, Settings as SettingsIcon, Receipt, UserCog, LogOut, User, TrendingUp } from 'lucide-react';
import Dashboard from './admin/Dashboard';
import Products from './admin/Products';
import Stock from './admin/Stock';
import Orders from './admin/Orders';
import Users from './admin/Users';
import Settings from './admin/Settings';
import SimpleThemeToggle from '@/components/shared/SimpleThemeToggle';
import BottomNavigation from '@/components/shared/BottomNavigation';
import PushNotificationPrompt from '@/components/admin/PushNotificationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDashboardSummary } from '@/hooks/useDashboardSummary';
import { useStockAlerts } from '@/hooks/useStockAlerts';
import { cn } from '@/lib/utils';

const Admin: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout } = useAuthStore();
  const { data: dashboardData } = useDashboardSummary();
  const { outOfStock, criticalStock, hasAlerts } = useStockAlerts();

  // Sincronizar tab ativa com a URL
  useEffect(() => {
    const path = location.pathname;
    if (path === '/admin' || path === '/admin/') {
      setActiveTab('dashboard');
    } else if (path === '/admin/products') {
      setActiveTab('products');
    } else if (path === '/admin/stock') {
      setActiveTab('stock');
    } else if (path === '/admin/orders') {
      setActiveTab('orders');
    } else if (path === '/admin/users') {
      setActiveTab('users');
    } else if (path === '/admin/settings') {
      setActiveTab('settings');
    }
  }, [location.pathname]);

  // Função para navegar entre tabs
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'dashboard') {
      navigate('/admin');
    } else {
      navigate(`/admin/${tabId}`);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'stock':
        return <Stock />;
      case 'orders':
        return <Orders />;
      case 'users':
        return <Users />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  const pendingOrders = dashboardData?.pendingOrders || 0;

  // Mostrar apenas um ponto de alerta (sem número)
  const hasStockAlert = outOfStock > 0 || criticalStock > 0;
  const stockBadgeColor = outOfStock > 0 ? 'destructive' : 'warning';

  const sidebarItems = [
    {
      id: 'dashboard',
      label: 'Painel Inicial',
      icon: Home,
    },
    {
      id: 'products',
      label: 'Produtos',
      icon: Package,
    },
    {
      id: 'stock',
      label: 'Estoque',
      icon: TrendingUp,
      badge: hasStockAlert ? '•' : undefined,
      badgeColor: stockBadgeColor as 'destructive' | 'warning',
    },
    {
      id: 'orders',
      label: 'Pedidos',
      icon: Receipt,
      badge: pendingOrders > 0 ? pendingOrders.toString() : undefined,
      badgeColor: 'destructive' as const,
    },
    {
      id: 'users',
      label: 'Administradores',
      icon: UserCog,
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: SettingsIcon,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      {/* Prompt de Notificações Push */}
      <PushNotificationPrompt />
      {/* Desktop Layout */}
      <div className="hidden md:flex h-screen">
        {/* Desktop Sidebar */}
        <div className="w-64 p-4 bg-card/50 backdrop-blur-lg border-r border-border flex flex-col shadow-lg">
          {/* Header com logo e tema */}
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-extrabold bg-gradient-primary bg-clip-text text-transparent animate-pulse">
              N24 Admin
            </h1>
            <SimpleThemeToggle />
          </div>

          {/* Saudação do usuário */}
          <div className="mb-6 p-3 bg-gradient-primary/10 rounded-lg border border-primary/20 animate-theme-fade-in hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center animate-slow-bounce">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Olá, {user?.name || 'Administrador'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Bem-vindo de volta!
                </p>
              </div>
            </div>
          </div>

          <nav className="flex-1">
            <div className="space-y-1">
              {sidebarItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabChange(item.id)}
                    className={cn(
                      "w-full flex items-center p-3 rounded-lg transition-all duration-300 group transform hover:scale-[1.02] hover:shadow-md animate-theme-fade-in relative overflow-hidden",
                      isActive
                        ? "text-foreground bg-gradient-primary/10 border-l-4 border-primary shadow-lg scale-[1.02]"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                    )}
                    style={{
                      animationDelay: `${index * 100}ms`
                    }}
                  >
                    {/* Efeito de hover background */}
                    <div className="absolute inset-0 bg-gradient-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <Icon className={cn(
                      "mr-3 h-5 w-5 transition-all duration-300 relative z-10",
                      isActive ? "text-primary scale-110" : "group-hover:text-primary group-hover:scale-110"
                    )} />
                    <span className={cn(
                      "flex-1 text-left transition-all duration-300 relative z-10",
                      isActive && "font-semibold"
                    )}>
                      {item.label}
                    </span>

                    {/* Badge de notificação */}
                    {item.badge && (
                      <div className={cn(
                        "relative z-10",
                        item.id === 'stock' 
                          ? "w-2 h-2 rounded-full animate-pulse" // Badge pequeno para estoque
                          : "text-xs px-2 py-1 rounded-full font-medium", // Badge com número para outros
                        item.badgeColor === 'destructive'
                          ? item.id === 'stock' ? "bg-red-500" : "bg-red-500 text-white animate-pulse"
                          : item.badgeColor === 'warning'
                          ? item.id === 'stock' ? "bg-amber-500" : "bg-amber-500 text-white animate-pulse"
                          : "bg-primary/20 text-primary"
                      )}>
                        {item.id !== 'stock' && item.badge}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Footer com logout */}
          <div className="mt-auto pt-4 border-t border-border space-y-3">
            <button
              onClick={handleLogout}
              className="w-full flex items-center p-3 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 group"
            >
              <LogOut className="mr-3 h-5 w-5 transition-all duration-300 group-hover:scale-110" />
              <span className="flex-1 text-left">Sair</span>
            </button>

            <div className="text-xs text-muted-foreground text-center">
              Sistema N24 Tabacaria
            </div>
          </div>
        </div>

        {/* Desktop Main Content */}
        <div className="flex-1 p-8 bg-gradient-card overflow-auto">
          {renderContent()}
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden">
        {/* Mobile Header - Compacto */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold bg-gradient-primary bg-clip-text text-transparent">
              N24
            </h1>
            <div className="text-sm text-muted-foreground">
              Olá, {user?.name?.split(' ')[0] || 'Admin'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SimpleThemeToggle />
            <button
              onClick={handleLogout}
              className="p-2 text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Content */}
        <div className="pt-16 pb-20 px-4 min-h-screen bg-gradient-card">
          {renderContent()}
        </div>

        {/* Bottom Navigation */}
        <BottomNavigation
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>
    </div>
  );
};

export default Admin;
