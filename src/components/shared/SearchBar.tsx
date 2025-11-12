import React, { useState, useEffect, useRef } from 'react';
import { Search, X, DollarSign, Tag } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';

interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  img_url?: string;
  brand?: string;
}

interface SearchBarProps {
  products: Product[];
  onFilterChange: (filters: { searchTerm?: string; minPrice?: number; maxPrice?: number }) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ products, onFilterChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const searchBarRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = searchTerm
    ? products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.brand?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    onFilterChange({
      searchTerm: term,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    });
  };

  const handleApplyPriceFilter = () => {
    onFilterChange({
      searchTerm: searchTerm,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    });
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setMinPrice('');
    setMaxPrice('');
    onFilterChange({});
    setIsOpen(false);
  };

  return (
    <div className="relative flex items-center" ref={searchBarRef}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="relative"
          >
            <Search className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          className="w-80 p-0" 
          align="end"
          // Adicionado onPointerDownOutside para evitar o fechamento ao interagir com os inputs de preço
          onPointerDownOutside={(e) => {
            // Verifica se o clique foi dentro de um input de preço ou do botão "Aplicar"
            const target = e.target as HTMLElement;
            if (target.closest('input[type="number"]') || target.closest('button')) {
              e.preventDefault();
            }
          }}
        >
          <Command>
            <CommandInput
              placeholder="Buscar produtos ou marcas..."
              value={searchTerm}
              onValueChange={(value) => handleSearch(value)}
            />
            <CommandList>
              {filteredSuggestions.length === 0 && searchTerm && (
                <CommandEmpty>Nenhum produto encontrado.</CommandEmpty>
              )}
              {filteredSuggestions.length > 0 && (
                <CommandGroup heading="Sugestões">
                  {filteredSuggestions.map((product) => (
                    <CommandItem
                      key={product.id}
                      onSelect={() => {
                        setSearchTerm(product.name);
                        handleSearch(product.name);
                        setIsOpen(false); // Fechar o popover após selecionar uma sugestão
                      }}
                    >
                      {product.name} ({product.brand})
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
            <div className="p-2 border-t border-border flex flex-col gap-2">
              <div className="flex items-center gap-2"> {/* Removido onMouseDown daqui */}
                <Label htmlFor="minPrice" className="sr-only">Preço Mínimo</Label>
                <Input
                  id="minPrice"
                  type="number"
                  placeholder="Min. Preço"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="h-8"
                />
                <Label htmlFor="maxPrice" className="sr-only">Preço Máximo</Label>
                <Input
                  id="maxPrice"
                  type="number"
                  placeholder="Max. Preço"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="h-8"
                />
                <Button size="sm" onClick={handleApplyPriceFilter}>Aplicar</Button>
              </div>
              <Button variant="ghost" size="sm" onClick={handleClearSearch} className="w-full">
                <X className="h-4 w-4 mr-2" /> Limpar Filtros
              </Button>
            </div>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default SearchBar;