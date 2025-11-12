import { cn } from "@/lib/utils";

interface AnimatedSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'shimmer' | 'wave' | 'pulse';
  speed?: 'slow' | 'normal' | 'fast';
}

function AnimatedSkeleton({ 
  className, 
  variant = 'shimmer',
  speed = 'normal',
  ...props 
}: AnimatedSkeletonProps) {
  const speedClasses = {
    slow: 'animate-pulse [animation-duration:2s]',
    normal: 'animate-pulse',
    fast: 'animate-pulse [animation-duration:0.8s]'
  };

  const variantClasses = {
    default: 'bg-muted',
    shimmer: 'bg-gradient-to-r from-muted via-muted/50 to-muted bg-[length:200%_100%] animate-shimmer',
    wave: 'bg-muted animate-wave',
    pulse: 'bg-muted animate-pulse'
  };

  return (
    <div
      className={cn(
        "rounded-md",
        variantClasses[variant],
        variant === 'default' && speedClasses[speed],
        className
      )}
      {...props}
    />
  );
}

// Componentes específicos para diferentes tipos de conteúdo
const ProductSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("space-y-3", className)}>
    <AnimatedSkeleton variant="shimmer" className="h-48 w-full rounded-lg" />
    <div className="space-y-2">
      <AnimatedSkeleton variant="shimmer" className="h-4 w-3/4" />
      <AnimatedSkeleton variant="shimmer" className="h-3 w-1/2" />
      <div className="flex justify-between items-center">
        <AnimatedSkeleton variant="shimmer" className="h-5 w-20" />
        <AnimatedSkeleton variant="shimmer" className="h-8 w-8 rounded-full" />
      </div>
    </div>
  </div>
);

const CartItemSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("flex gap-4 p-4", className)}>
    <AnimatedSkeleton variant="shimmer" className="h-16 w-16 rounded-lg flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <AnimatedSkeleton variant="shimmer" className="h-4 w-3/4" />
      <AnimatedSkeleton variant="shimmer" className="h-3 w-1/2" />
      <div className="flex justify-between items-center">
        <AnimatedSkeleton variant="shimmer" className="h-4 w-16" />
        <div className="flex gap-2">
          <AnimatedSkeleton variant="shimmer" className="h-6 w-6 rounded-full" />
          <AnimatedSkeleton variant="shimmer" className="h-4 w-4" />
          <AnimatedSkeleton variant="shimmer" className="h-6 w-6 rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

const HeaderSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("flex justify-between items-center p-4", className)}>
    <AnimatedSkeleton variant="shimmer" className="h-6 w-24" />
    <div className="flex gap-2">
      <AnimatedSkeleton variant="shimmer" className="h-8 w-8 rounded-full" />
      <AnimatedSkeleton variant="shimmer" className="h-8 w-8 rounded-full" />
    </div>
  </div>
);

const CategorySkeleton = ({ className }: { className?: string }) => (
  <div className={cn("flex gap-2 p-4", className)}>
    {[1, 2, 3, 4].map((i) => (
      <AnimatedSkeleton 
        key={i} 
        variant="shimmer" 
        className="h-8 w-20 rounded-full" 
        style={{ animationDelay: `${i * 100}ms` }}
      />
    ))}
  </div>
);

export { 
  AnimatedSkeleton, 
  ProductSkeleton, 
  CartItemSkeleton, 
  HeaderSkeleton,
  CategorySkeleton 
};