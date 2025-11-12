import { useState, useEffect, useRef } from 'react';
import { Product } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, X, Filter, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';

interface SearchFilters {
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  inStock?: boolean;
}

interface IntelligentSearchProps {
  products: Product[];
  onFilterChange: (filters: SearchFilters) => void;
  className?: string;
}

const IntelligentSearch = ({ products, onFilterChange, className }: IntelligentSearchProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Get unique brands from products
  const availableBrands = Array.from(
    new Set(products.map(p => p.brand).filter(Boolean))
  ).sort();

  // Get price range from products
  const productPrices = products.map(p => p.price);
  const minProductPrice = Math.min(...productPrices, 0);
  const maxProductPrice = Math.max(...productPrices, 1000);

  // Update price range when products change
  useEffect(() => {
    if (productPrices.length > 0) {
      setPriceRange([minProductPrice, maxProductPrice]);
    }
  }, [minProductPrice, maxProductPrice, productPrices.length]);

  // Apply filters
  useEffect(() => {
    const filters: SearchFilters = {};
    
    if (searchTerm.trim()) {
      filters.searchTerm = searchTerm.trim();
    }
    
    if (priceRange[0] > minProductPrice) {
      filters.minPrice = priceRange[0];
    }
    
    if (priceRange[1] < maxProductPrice) {
      filters.maxPrice = priceRange[1];
    }
    
    if (selectedBrands.length > 0) {
      filters.brands = selectedBrands;
    }
    
    if (inStockOnly) {
      filters.inStock = true;
    }

    onFilterChange(filters);
  }, [searchTerm, priceRange, selectedBrands, inStockOnly, minProductPrice, maxProductPrice, onFilterChange]);

  const handleBrandToggle = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) 
        ? prev.filter(b => b !== brand)
        : [...prev, brand]
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setPriceRange([minProductPrice, maxProductPrice]);
    setSelectedBrands([]);
    setInStockOnly(false);
  };

  const hasActiveFilters = searchTerm || 
    priceRange[0] > minProductPrice || 
    priceRange[1] < maxProductPrice || 
    selectedBrands.length > 0 || 
    inStockOnly;

  const activeFilterCount = [
    searchTerm,
    priceRange[0] > minProductPrice || priceRange[1] < maxProductPrice,
    selectedBrands.length > 0,
    inStockOnly
  ].filter(Boolean).length;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Search Input */}
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={searchInputRef}
          type="text"
          placeholder="Buscar produtos, marcas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-10 bg-background/50 backdrop-blur-sm border-border/50"
        />
        {searchTerm && (
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2"
            onClick={() => setSearchTerm('')}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Advanced Filters */}
      <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={cn(
              'relative bg-background/50 backdrop-blur-sm border-border/50',
              hasActiveFilters && 'border-primary/50 bg-primary/5'
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeFilterCount > 0 && (
              <Badge 
                variant="secondary" 
                className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs bg-primary text-primary-foreground"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Filtros</h4>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  Limpar tudo
                </Button>
              )}
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Faixa de Preço: {priceRange[0].toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} - {priceRange[1].toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </Label>
              <Slider
                value={priceRange}
                onValueChange={(value) => setPriceRange(value as [number, number])}
                min={minProductPrice}
                max={maxProductPrice}
                step={1}
                className="w-full"
              />
            </div>

            {/* Brands */}
            {availableBrands.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Marcas</Label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {availableBrands.map((brand) => (
                    <div key={brand} className="flex items-center space-x-2">
                      <Checkbox
                        id={`brand-${brand}`}
                        checked={selectedBrands.includes(brand)}
                        onCheckedChange={() => handleBrandToggle(brand)}
                      />
                      <Label
                        htmlFor={`brand-${brand}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {brand}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Filter */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="in-stock"
                checked={inStockOnly}
                onCheckedChange={(checked) => setInStockOnly(checked === true)}
              />
              <Label htmlFor="in-stock" className="text-sm font-normal cursor-pointer">
                Apenas produtos em estoque
              </Label>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default IntelligentSearch;