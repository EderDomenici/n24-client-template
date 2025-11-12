import { Card, CardContent } from '@/components/ui/card';

const ProductSkeleton = () => {
  return (
    <Card className="border-0 shadow-sm animate-pulse">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Image skeleton */}
          <div className="w-16 h-16 bg-muted/50 rounded-lg flex-shrink-0" />
          
          {/* Content skeleton */}
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-muted/50 rounded w-20" />
            <div className="h-4 bg-muted/50 rounded w-full" />
            <div className="h-3 bg-muted/50 rounded w-3/4" />
            
            <div className="flex items-center justify-between pt-2">
              <div className="h-5 bg-muted/50 rounded w-16" />
              <div className="h-8 w-8 bg-muted/50 rounded-full" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductSkeleton;