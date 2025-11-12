import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Minus } from 'lucide-react';
import { useAnimation } from '@/lib/animations';
import { cn } from '@/lib/utils';

interface QuantityControlsProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  maxQuantity?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  haptic?: boolean;
}

const QuantityControls = ({
  quantity,
  onIncrease,
  onDecrease,
  maxQuantity,
  size = 'md',
  className,
  haptic = true
}: QuantityControlsProps) => {
  const { vibrate } = useAnimation();
  const [isAnimating, setIsAnimating] = useState<'increase' | 'decrease' | null>(null);

  const sizeClasses = {
    sm: {
      button: 'h-6 w-6',
      icon: 'h-3 w-3',
      text: 'text-sm min-w-[1rem]'
    },
    md: {
      button: 'h-8 w-8',
      icon: 'h-4 w-4',
      text: 'text-base min-w-[1.5rem]'
    },
    lg: {
      button: 'h-10 w-10',
      icon: 'h-5 w-5',
      text: 'text-lg min-w-[2rem]'
    }
  };

  const handleIncrease = () => {
    if (maxQuantity && quantity >= maxQuantity) return;
    
    if (haptic) vibrate(50);
    setIsAnimating('increase');
    onIncrease();
    
    setTimeout(() => setIsAnimating(null), 200);
  };

  const handleDecrease = () => {
    if (quantity <= 0) return;
    
    if (haptic) vibrate(50);
    setIsAnimating('decrease');
    onDecrease();
    
    setTimeout(() => setIsAnimating(null), 200);
  };

  if (quantity === 0) {
    return (
      <Button
        size="icon"
        onClick={handleIncrease}
        disabled={maxQuantity === 0}
        className={cn(
          sizeClasses[size].button,
          "bg-primary hover:bg-primary/90 rounded-full transition-all duration-200 hover:scale-110 active:scale-95",
          className
        )}
      >
        <Plus className={cn(sizeClasses[size].icon, "text-white")} />
      </Button>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        size="icon"
        variant="outline"
        onClick={handleDecrease}
        className={cn(
          sizeClasses[size].button,
          "rounded-full border-primary/20 hover:border-primary/40 transition-all duration-200 hover:scale-110 active:scale-95",
          isAnimating === 'decrease' && "animate-wiggle"
        )}
      >
        <Minus className={cn(sizeClasses[size].icon, "text-primary")} />
      </Button>
      
      <span 
        className={cn(
          sizeClasses[size].text,
          "font-bold text-center transition-all duration-200",
          isAnimating === 'increase' && "animate-bounce-subtle text-primary",
          isAnimating === 'decrease' && "animate-shake"
        )}
      >
        {quantity}
      </span>
      
      <Button
        size="icon"
        onClick={handleIncrease}
        disabled={maxQuantity ? quantity >= maxQuantity : false}
        className={cn(
          sizeClasses[size].button,
          "bg-primary hover:bg-primary/90 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50 disabled:hover:scale-100",
          isAnimating === 'increase' && "animate-bounce-subtle"
        )}
      >
        <Plus className={cn(sizeClasses[size].icon, "text-white")} />
      </Button>
    </div>
  );
};

export default QuantityControls;