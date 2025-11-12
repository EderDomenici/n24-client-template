import React from 'react';
import { Home, Package, ShoppingBag, Users, Settings, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDashboardSummary } from '@/hooks/useDashboardSummary';
import { useStockAlerts } from '@/hooks/useStockAlerts';

interface TabItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: 'destructive' | 'primary' | 'warning';
}

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ activeTab, onTabChange }) => {
  const { data: dashboardData } = useDashboardSummary();
  const { outOfStock, criticalStock } = useStockAlerts();
  const pendingOrders = dashboardData?.pendingOrders || 0;

  // Determinar badge de estoque (prioridade: sem estoque > crítico)
  const stockBadge = outOfStock > 0 
    ? outOfStock 
    : criticalStock > 0 
    ? criticalStock 
    : undefined;
  
  const stockBadgeColor = outOfStock > 0 ? 'destructive' : 'warning';

  const tabs: TabItem[] = [
    {
      id: 'dashboard',
      label: 'Início',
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
      badge: stockBadge,
      badgeColor: stockBadgeColor as 'destructive' | 'warning',
    },
    {
      id: 'orders',
      label: 'Pedidos',
      icon: ShoppingBag,
      badge: pendingOrders > 0 ? pendingOrders : undefined,
      badgeColor: 'destructive' as const,
    },
    {
      id: 'settings',
      label: 'Config',
      icon: Settings,
    },
  ];

  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border safe-area-pb">
      <div className="relative flex items-center justify-around px-1 py-2">
        {/* Sliding indicator background */}
        <div 
          className="absolute top-2 bottom-2 bg-primary/10 rounded-lg transition-all duration-500 ease-out"
          style={{
            left: `${(activeIndex * 100) / tabs.length}%`,
            width: `${100 / tabs.length}%`,
            marginLeft: '4px',
            marginRight: '4px'
          }}
        />
        
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-lg relative min-w-0 flex-1 max-w-[80px] z-10",
                "transition-all duration-300 ease-out",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative mb-1">
                <Icon className={cn(
                  "h-5 w-5 transition-all duration-300",
                  isActive && "text-primary"
                )} />
                
                {/* Badge com animação suave e fluida */}
                {tab.badge && (
                  <div className={cn(
                    "absolute -top-1 -right-1 rounded-full transition-all duration-500 ease-out transform",
                    tab.id === 'stock'
                      ? "h-2 w-2" // Badge pequeno para estoque
                      : "h-4 w-4 text-xs font-medium flex items-center justify-center min-w-[16px]", // Badge com número
                    tab.badgeColor === 'destructive' 
                      ? tab.id === 'stock' 
                        ? "bg-red-500 animate-pulse" 
                        : "bg-red-500 text-white animate-gentle-pulse animate-soft-glow border border-red-400"
                      : tab.badgeColor === 'warning'
                      ? tab.id === 'stock'
                        ? "bg-amber-500 animate-pulse"
                        : "bg-amber-500 text-white animate-gentle-pulse border border-amber-400"
                      : "bg-primary text-primary-foreground animate-gentle-bounce shadow-md shadow-primary/40"
                  )}>
                    {tab.id !== 'stock' && (typeof tab.badge === 'number' && tab.badge > 9 ? '9+' : tab.badge)}
                  </div>
                )}
              </div>
              
              <span className={cn(
                "text-xs font-medium truncate w-full text-center leading-tight",
                "transition-all duration-300",
                isActive && "text-primary font-semibold"
              )}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;