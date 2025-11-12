import { useNavigate } from 'react-router-dom';
import { usePublicProducts } from '@/hooks/useProducts';
import { useCartStore } from '@/stores/useCartStore';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Product } from '@/types';
import { ShoppingCart, Search, Package, Plus, Minus, X } from 'lucide-react';
import { animatedToast } from '@/components/ui/animated-toast';
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import AdvancedFilters from '@/components/storefront/AdvancedFilters';
import { useAllCategories } from '@/hooks/useCategories';
import { Category } from '@/types';
import { ProductSkeleton } from '@/components/ui/animated-skeleton';
import ShareButton from '@/components/shared/ShareButton';
import ComponentErrorBoundary from '@/components/shared/ComponentErrorBoundary';
import SimpleThemeToggle from '@/components/shared/SimpleThemeToggle';

import ProductDetailsModal from '@/components/storefront/ProductDetailsModal';
import ProductCard from '@/components/storefront/ProductCard';
import { useStoreConfig } from '@/hooks/usePublicStoreSettings';

const Storefront = () => {
  const { items, addItem, updateQuantity, removeItem, getTotalItems } = useCartStore();
  const navigate = useNavigate();
  const { getConfig, isStoreOpen } = useStoreConfig();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // Fechar pesquisa com ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showSearch) {
        setShowSearch(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showSearch]);


  // Buscar categorias disponíveis
  const { data: categories } = useAllCategories();

  // Buscar produtos com filtros
  const selectedCategory = selectedCategories.length === 1 
    ? categories?.find(cat => cat.id === selectedCategories[0])
    : undefined;

  const { data: products, isLoading, error } = usePublicProducts({
    search: searchTerm || undefined,
    categorySlug: selectedCategory?.slug,
  });

  const getItemQuantity = (productId: number) => {
    const item = items.find((i) => i.product.id === productId);
    return item?.quantity || 0;
  };

  const handleOpenProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailsModalOpen(true);
  };

  const handleAddToCart = (product: Product) => {
    if (!storeIsOpen) {
      animatedToast.error('Loja fechada no momento', {
        description: 'Não é possível adicionar produtos ao carrinho quando a loja está fechada.'
      });
      return;
    }
    
    addItem(product);
    animatedToast.addedToCart(product.name, {
      viewCart: () => navigate('/cart')
    });
  };

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity === 0) {
      // Permitir remover itens mesmo com loja fechada
      const product = products?.find(p => p.id === productId);
      removeItem(productId);
      if (product) {
        animatedToast.removedFromCart(product.name);
      }
    } else {
      // Bloquear adicionar mais itens se loja estiver fechada
      if (!storeIsOpen) {
        animatedToast.error('Loja fechada no momento', {
          description: 'Não é possível adicionar mais produtos quando a loja está fechada.'
        });
        return;
      }
      updateQuantity(productId, newQuantity);
    }
  };



  // Obter marcas disponíveis
  const availableBrands = Array.from(new Set(products?.map(p => p.brand).filter(Boolean) || []));

  // Filtrar produtos (apenas marca, categoria já filtrada pela API)
  const filteredProducts = products?.filter((product) => {
    // Filtro de marca
    if (selectedBrands.length > 0 && product.brand) {
      if (!selectedBrands.includes(product.brand)) return false;
    }

    // Filtro de busca
    if (searchTerm &&
      !(product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brand?.toLowerCase().includes(searchTerm.toLowerCase()))) {
      return false;
    }

    return true;
  });



  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header Skeleton */}
        <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/50">
          <div className="container mx-auto px-4">
            <div className="flex h-12 items-center justify-between">
              <h1 className="text-base font-semibold text-foreground">Produtos</h1>
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 bg-muted/50 rounded animate-pulse" />
                <div className="h-7 w-7 bg-muted/50 rounded animate-pulse" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Skeleton */}
        <main className="container mx-auto px-4 py-4 space-y-4 max-w-md">
          {/* Featured Products Skeleton */}
          <section>
            <div className="h-5 bg-muted/50 rounded w-32 mb-3 animate-pulse" />
            <div className="grid grid-cols-2 gap-3">
              {[1, 2].map((i) => (
                <div key={i} className="bg-muted/30 rounded-lg animate-pulse">
                  <div className="aspect-square bg-muted/50 rounded-t-lg" />
                  <div className="p-2 space-y-2">
                    <div className="h-3 bg-muted/50 rounded w-full" />
                    <div className="h-3 bg-muted/50 rounded w-2/3" />
                    <div className="flex justify-between items-center">
                      <div className="h-4 bg-muted/50 rounded w-16" />
                      <div className="h-6 w-6 bg-muted/50 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Categories Skeleton */}
          <section>
            <div className="h-5 bg-muted/50 rounded w-24 mb-3 animate-pulse" />
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-7 bg-muted/50 rounded-full w-16 animate-pulse" />
              ))}
            </div>
          </section>

          {/* Products List Skeleton */}
          <section className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <ProductSkeleton key={i} />
            ))}
          </section>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-lg font-semibold mb-2 text-destructive">Erro ao Carregar</h2>
            <p className="text-sm text-muted-foreground mb-4">Verifique sua conexão</p>
            <Button onClick={() => window.location.reload()} className="bg-gradient-primary">
              Tentar Novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const storeIsOpen = isStoreOpen();

  return (
    <div className="min-h-screen bg-background">
      {/* Header Limpo */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Title com Status */}
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-foreground">
                {getConfig('store_name', 'N24')}
              </h1>
              {/* Status da loja usando configurações públicas */}
              <div className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${storeIsOpen ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-xs font-medium ${storeIsOpen ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {storeIsOpen ? 'Aberto' : 'Fechado'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {/* Theme Toggle */}
              <SimpleThemeToggle />

              {/* Search Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className={`h-12 w-12 transition-colors ${showSearch ? 'bg-muted text-primary' : ''}`}
                onClick={() => setShowSearch(!showSearch)}
              >
                <Search className="h-6 w-6" />
              </Button>

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                className="relative h-12 w-12"
                onClick={() => navigate('/cart')}
              >
                <ShoppingCart className="h-6 w-6" />
                {getTotalItems() > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-6 w-6 p-0 text-xs bg-primary text-primary-foreground flex items-center justify-center rounded-full font-bold">
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </div>
          </div>

          {/* Search Bar Expansível */}
          {showSearch && (
            <div className="pb-3 animate-in slide-in-from-top-2 duration-300">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos ou marcas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-11 pl-10 pr-12 bg-muted/30 border-border/30 rounded-xl text-sm focus:bg-background focus:border-primary/50"
                  autoFocus
                />
                {/* Botão para fechar */}
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 hover:bg-muted/50"
                    onClick={() => {
                      setSearchTerm('');
                      setShowSearch(false);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Aviso de Loja Fechada */}
      {!storeIsOpen && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4 mx-4 mt-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-200">Loja Fechada</h3>
              <p className="text-sm text-red-600 dark:text-red-300">
                Estamos fechados no momento. Você pode navegar pelo catálogo, mas não é possível fazer pedidos.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Mais compacto */}
      <main className="container mx-auto px-4 py-4 space-y-4 max-w-md md:max-w-4xl">


        {/* Filtros Compactos */}
        <section>
          <ComponentErrorBoundary componentName="Filtros">
            <AdvancedFilters
              selectedCategories={selectedCategories}
              selectedBrands={selectedBrands}
              onCategoryChange={setSelectedCategories}
              onBrandChange={setSelectedBrands}
              availableBrands={availableBrands}
              availableCategories={categories || []}
              onClearFilters={() => {
                setSelectedCategories([]);
                setSelectedBrands([]);
                setSearchTerm('');
              }}
            />
          </ComponentErrorBoundary>
        </section>

        {/* Lista de Produtos - Responsivo */}
        <section>
          {filteredProducts && filteredProducts.length > 0 ? (
            <div className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const quantity = getItemQuantity(product.id);

                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    quantity={quantity}
                    onAddToCart={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                    onOpenDetails={handleOpenProductDetails}
                    isStoreOpen={storeIsOpen}
                  />
                );
              })}
            </div>
          ) : (
            /* Empty State */
            <Card>
              <CardContent className="p-8 text-center">
                <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                <h3 className="font-semibold mb-2">
                  {searchTerm || selectedCategories.length > 0
                    ? 'Nenhum produto encontrado'
                    : 'Catálogo em atualização'
                  }
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchTerm || selectedCategories.length > 0 || selectedBrands.length > 0
                    ? 'Tente outros termos ou filtros'
                    : 'Em breve novos produtos'
                  }
                </p>
                {(searchTerm || selectedCategories.length > 0 || selectedBrands.length > 0) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategories([]);
                      setSelectedBrands([]);
                    }}
                  >
                    Limpar Filtros
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </section>
      </main>

      {/* Floating Cart Button - Mais compacto */}
      {getTotalItems() > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-50">
          <Button
            size="lg"
            className={`w-full h-10 rounded-xl font-semibold shadow-lg text-sm md:h-12 md:text-base ${
              storeIsOpen 
                ? 'bg-primary hover:bg-primary/90' 
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
            onClick={() => {
              if (storeIsOpen) {
                navigate('/cart');
              } else {
                animatedToast.error('Loja fechada no momento', {
                  description: 'Não é possível finalizar pedidos quando a loja está fechada.'
                });
              }
            }}
            disabled={!storeIsOpen}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            {storeIsOpen ? `Ver Carrinho (${getTotalItems()})` : `Carrinho (${getTotalItems()}) - Loja Fechada`}
          </Button>
        </div>
      )}

      {/* Modal de Detalhes do Produto */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedProduct(null);
          }}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
};

export default Storefront;