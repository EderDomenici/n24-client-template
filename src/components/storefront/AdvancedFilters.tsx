import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Filter, X } from 'lucide-react';
import { Category } from '@/types';

interface AdvancedFiltersProps {
  selectedCategories: number[];
  selectedBrands: string[];
  onCategoryChange: (categories: number[]) => void;
  onBrandChange: (brands: string[]) => void;
  availableBrands: string[];
  availableCategories: Category[];
  onClearFilters: () => void;
}

const AdvancedFilters = ({
  selectedCategories,
  selectedBrands,
  onCategoryChange,
  onBrandChange,
  availableBrands,
  availableCategories,
  onClearFilters
}: AdvancedFiltersProps) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const handleCategoryToggle = (categoryId: number) => {
    const newCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(c => c !== categoryId)
      : [...selectedCategories, categoryId];
    onCategoryChange(newCategories);
  };

  const handleBrandToggle = (brand: string) => {
    const newBrands = selectedBrands.includes(brand)
      ? selectedBrands.filter(b => b !== brand)
      : [...selectedBrands, brand];
    onBrandChange(newBrands);
  };

  const totalFilters = selectedCategories.length + selectedBrands.length;

  return (
    <div className="space-y-3">
      {/* Filtros Ativos - Sempre visíveis quando há filtros */}
      {totalFilters > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          {selectedCategories.map(categoryId => {
            const categoryData = availableCategories.find(c => c.id === categoryId);
            return (
              <Badge
                key={categoryId}
                variant="default"
                className="text-xs cursor-pointer hover:bg-primary/80"
                onClick={() => handleCategoryToggle(categoryId)}
              >
                {categoryData?.name}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            );
          })}
          
          {selectedBrands.map(brand => (
            <Badge
              key={brand}
              variant="outline"
              className="text-xs cursor-pointer hover:bg-muted"
              onClick={() => handleBrandToggle(brand)}
            >
              {brand}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          ))}

          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-xs text-muted-foreground hover:text-foreground h-6"
          >
            <X className="h-3 w-3 mr-1" />
            Limpar
          </Button>
        </div>
      )}

      {/* Filtros Collapsible */}
      <Card className="border-0 bg-muted/20">
        <Collapsible open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-between p-3 h-auto font-medium hover:bg-muted/30"
            >
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filtros
                {totalFilters > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {totalFilters}
                  </Badge>
                )}
              </span>
              {isFiltersOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0 pb-3 px-3 space-y-4">
              {/* Categorias */}
              <div>
                <h4 className="text-sm font-medium mb-2 text-muted-foreground">Categorias</h4>
                <div className="grid grid-cols-2 gap-2">
                  {availableCategories.map(category => (
                    <Button
                      key={category.id}
                      variant={selectedCategories.includes(category.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleCategoryToggle(category.id)}
                      className="justify-start text-xs h-8"
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Marcas */}
              {availableBrands.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2 text-muted-foreground">Marcas</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {availableBrands.map(brand => (
                      <Button
                        key={brand}
                        variant={selectedBrands.includes(brand) ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleBrandToggle(brand)}
                        className="justify-start text-xs h-8"
                      >
                        {brand}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </div>
  );
};

export default AdvancedFilters;