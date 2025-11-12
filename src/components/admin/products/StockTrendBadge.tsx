import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StockTrendBadgeProps {
  direction: 'up' | 'down' | 'stable';
  change: number;
  currentStock: number;
}

const StockTrendBadge = ({ direction, change, currentStock }: StockTrendBadgeProps) => {
  const getIcon = () => {
    switch (direction) {
      case 'up':
        return <TrendingUp className="h-3 w-3" />;
      case 'down':
        return <TrendingDown className="h-3 w-3" />;
      default:
        return <Minus className="h-3 w-3" />;
    }
  };

  const getColor = () => {
    switch (direction) {
      case 'up':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'down':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-amber-600 bg-amber-50 border-amber-200';
    }
  };

  const getChangeText = () => {
    if (direction === 'stable') return '0';
    return change > 0 ? `+${change}` : change.toString();
  };

  return (
    <div className={cn(
      "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border",
      getColor()
    )}>
      <span className="font-semibold">{currentStock} un</span>
      {getIcon()}
      <span>{getChangeText()}</span>
    </div>
  );
};

export default StockTrendBadge;
