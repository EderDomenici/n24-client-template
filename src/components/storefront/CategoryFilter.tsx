import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ProductCategory = 
  | 'cigarros' 
  | 'charutos' 
  | 'cachimbos' 
  | 'acessorios' 
  | 'isqueiros'
  | 'outros';

interface CategoryFilterProps {
  selectedCategories: ProductCategory[];
  onCategoryChange: (categories: ProductCategory[]) => void;
  className?: string;
}

const categoryConfig: Record<ProductCategory, {
  label: string;
}> = {
  cigarros: { label: 'Todos' }, // Primeiro será "Todos" como na imagem
  charutos: { label: 'Ervas' },
  cachimbos: { label: 'Sessão' },
  acessorios: { label: 'Acessórios' },
  isqueiros: { label: 'Isqueiros' },
  outros: { label: 'Outros' }
};

const CategoryFilter = ({ selectedCategories, onCategoryChange, className }: CategoryFilterProps) => {
  const categories = Object.keys(categoryConfig) as ProductCategory[];

  const handleCategoryToggle = (category: ProductCategory) => {
    // Se clicar em "Todos" (cigarros), limpa todas as seleções
    if (category === 'cigarros') {
      onCategoryChange([]);
      return;
    }

    const isSelected = selectedCategories.includes(category);
    
    if (isSelected) {
      onCategoryChange(selectedCategories.filter(c => c !== category));
    } else {
      onCategoryChange([...selectedCategories, category]);
    }
  };

  return (
    <div className={cn('', className)}>
      {/* Category Pills - Estilo da imagem */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => {
          const config = categoryConfig[category];
          const isSelected = category === 'cigarros' 
            ? selectedCategories.length === 0 // "Todos" ativo quando nada selecionado
            : selectedCategories.includes(category);

          return (
            <Button
              key={category}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              onClick={() => handleCategoryToggle(category)}
              className={cn(
                'h-8 px-4 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0',
                isSelected 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'bg-background border-border/50 text-muted-foreground hover:text-foreground hover:border-border'
              )}
            >
              {config.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryFilter;