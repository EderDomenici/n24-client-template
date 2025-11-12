import { useState } from 'react';
import { Search, Package, AlertCircle, TrendingUp, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAdminProducts } from '@/hooks/useProducts';
import { StockAdjustmentModal } from '@/components/admin/products/StockAdjustmentModal';
import { Product } from '@/types';

export default function Stock() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'low' | 'out'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);

  const { data: products, isLoading, error } = useAdminProducts();

  // Filtrar produtos
  const filteredProducts = (products || []).filter((product: Product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesFilter = true;
    if (filterType === 'low') {
      matchesFilter = product.inStock > 0 && product.inStock <= 10;
    } else if (filterType === 'out') {
      matchesFilter = product.inStock === 0;
    }

    return matchesSearch && matchesFilter;
  });

  // Ordenar por estoque (menor primeiro)
  const sortedProducts = [...filteredProducts].sort((a, b) => a.inStock - b.inStock);

  const handleAdjustStock = (product: Product) => {
    setSelectedProduct(product);
    setIsStockModalOpen(true);
  };

  const getStockBadge = (stock: number) => {
    if (stock === 0) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Sem Estoque
        </Badge>
      );
    }
    if (stock <= 10) {
      return (
        <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Estoque Baixo
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
        Estoque OK
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando estoque...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Package className="h-8 w-8 text-destructive mx-auto mb-4" />
          <p className="text-destructive">Erro ao carregar estoque</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Controle de Estoque</h1>
          <p className="text-muted-foreground">
            Gerencie o estoque dos seus produtos
          </p>
        </div>
      </div>

      {/* Estatísticas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button
          onClick={() => setFilterType('all')}
          className={`bg-card border rounded-lg p-4 text-left transition-all hover:shadow-md ${
            filterType === 'all' ? 'ring-2 ring-blue-500 shadow-lg' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total de Produtos</p>
              <p className="text-2xl font-bold">{(products || []).length}</p>
            </div>
            <Package className="h-8 w-8 text-blue-500" />
          </div>
        </button>

        <button
          onClick={() => setFilterType('low')}
          className={`bg-card border rounded-lg p-4 text-left transition-all hover:shadow-md ${
            filterType === 'low' ? 'ring-2 ring-amber-500 shadow-lg' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Estoque Baixo</p>
              <p className="text-2xl font-bold text-amber-500">
                {(products || []).filter((p: Product) => p.inStock > 0 && p.inStock <= 10).length}
              </p>
            </div>
            <AlertCircle className="h-8 w-8 text-amber-500" />
          </div>
        </button>

        <button
          onClick={() => setFilterType('out')}
          className={`bg-card border rounded-lg p-4 text-left transition-all hover:shadow-md ${
            filterType === 'out' ? 'ring-2 ring-red-500 shadow-lg' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Sem Estoque</p>
              <p className="text-2xl font-bold text-red-500">
                {(products || []).filter((p: Product) => p.inStock === 0).length}
              </p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
        </button>

        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Valor em Estoque</p>
              <p className="text-2xl font-bold text-green-500">
                R$ {(products || [])
                  .reduce((total: number, p: Product) => total + (p.price * p.inStock), 0)
                  .toFixed(2)
                  .replace('.', ',')}
              </p>
            </div>
            <svg className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Filtros e Busca */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-2 justify-end">
          {/* Badge de filtro ativo */}
          {filterType !== 'all' && (
            <Badge variant="secondary" className="flex items-center gap-2">
              <Filter className="w-3 h-3" />
              {filterType === 'low' ? 'Estoque Baixo' : 'Sem Estoque'}
              <button
                onClick={() => setFilterType('all')}
                className="ml-1 hover:text-destructive"
              >
                ×
              </button>
            </Badge>
          )}
          
          {/* Toggle de busca */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={isSearchOpen ? "bg-primary/10 border-primary/30" : ""}
          >
            <Search className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Campo de busca expansível */}
        {isSearchOpen && (
          <div className="relative animate-in slide-in-from-top-2 duration-300">
            <Input
              placeholder="Buscar por nome ou marca..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Lista de Produtos - Desktop */}
      <div className="hidden md:block">
        <div className="bg-card border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold">Produto</th>
                <th className="text-left p-4 font-semibold">Marca</th>
                <th className="text-center p-4 font-semibold">Estoque Atual</th>
                <th className="text-center p-4 font-semibold">Status</th>
                <th className="text-center p-4 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.length > 0 ? (
                sortedProducts.map((product: Product) => (
                  <tr key={product.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {product.imgUrl?.['200x200'] ? (
                          <img
                            src={product.imgUrl['200x200']}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <Package className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">ID: {product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-sm">{product.brand || '-'}</p>
                    </td>
                    <td className="p-4 text-center">
                      <p className={`text-2xl font-bold ${
                        product.inStock === 0 ? 'text-red-500' :
                        product.inStock <= 10 ? 'text-amber-500' :
                        'text-green-500'
                      }`}>
                        {product.inStock}
                      </p>
                    </td>
                    <td className="p-4 text-center">
                      {getStockBadge(product.inStock)}
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={() => handleAdjustStock(product)}
                      >
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Ajustar
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhum produto encontrado</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lista de Produtos - Mobile */}
      <div className="md:hidden space-y-3">
        {sortedProducts.length > 0 ? (
          sortedProducts.map((product: Product) => (
            <div key={product.id} className="bg-card border rounded-lg p-4">
              <div className="flex gap-3 mb-3">
                {product.imgUrl?.['200x200'] ? (
                  <img
                    src={product.imgUrl['200x200']}
                    alt={product.name}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                    <Package className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{product.name}</h3>
                  <p className="text-sm text-muted-foreground">{product.brand || 'Sem marca'}</p>
                  <div className="mt-2">
                    {getStockBadge(product.inStock)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">Estoque</p>
                  <p className={`text-2xl font-bold ${
                    product.inStock === 0 ? 'text-red-500' :
                    product.inStock <= 10 ? 'text-amber-500' :
                    'text-green-500'
                  }`}>
                    {product.inStock}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => handleAdjustStock(product)}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Ajustar
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum produto encontrado</h3>
            <p className="text-muted-foreground">
              {searchTerm ? 'Tente buscar por outro termo' : 'Ainda não há produtos cadastrados'}
            </p>
          </div>
        )}
      </div>

      {/* Modal de Ajuste de Estoque */}
      {selectedProduct && (
        <StockAdjustmentModal
          isOpen={isStockModalOpen}
          onClose={() => {
            setIsStockModalOpen(false);
            setSelectedProduct(null);
          }}
          product={{
            id: selectedProduct.id,
            name: selectedProduct.name,
            inStock: selectedProduct.inStock
          }}
        />
      )}
    </div>
  );
}
