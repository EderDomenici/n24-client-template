import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  status?: 'success' | 'warning' | 'danger' | 'info';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, status = 'info' }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'success':
        // Verde para vendas/sucesso
        return {
          border: 'border-l-green-500',
          iconBg: 'bg-green-500/20 text-green-600 dark:text-green-400',
          hoverBorder: 'hover:border-green-500/50'
        };
      case 'warning':
        // Laranja para pedidos/atenção
        return {
          border: 'border-l-orange-500',
          iconBg: 'bg-orange-500/20 text-orange-600 dark:text-orange-400',
          hoverBorder: 'hover:border-orange-500/50'
        };
      case 'danger':
        // Vermelho para problemas
        return {
          border: 'border-l-red-500',
          iconBg: 'bg-red-500/20 text-red-600 dark:text-red-400',
          hoverBorder: 'hover:border-red-500/50'
        };
      case 'info':
      default:
        // Azul para informações/produtos
        return {
          border: 'border-l-blue-500',
          iconBg: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
          hoverBorder: 'hover:border-blue-500/50'
        };
    }
  };

  const styles = getStatusStyles();

  return (
    <Card className={cn(
      "bg-card/50 backdrop-blur-sm border-border/50 shadow-md transition-all duration-200",
      "border-l-4 border-transparent",
      styles.border,
      styles.hoverBorder,
      "hover:shadow-lg hover:bg-card/70"
    )}>
      <CardContent className="p-3 md:p-4 flex items-center">
        <div className={cn(
          "p-2 md:p-3 rounded-lg mr-3 md:mr-4 transition-colors flex-shrink-0",
          styles.iconBg
        )}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs md:text-sm text-muted-foreground font-medium truncate">{title}</p>
          <p className="text-lg md:text-2xl font-bold text-foreground mt-0.5 md:mt-1 truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
