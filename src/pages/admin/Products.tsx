import React, { useState } from 'react';
import { Product } from '@/types';
import { Plus, Search, Filter, Package, Edit, Trash2, Tag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminProducts, useDeleteProduct, useCreateProduct, useCreateProductSilent, useUpdateProduct, useUploadProductImage, useUploadProductImageSilent } from '@/hooks/useProducts';
import { useQueryClient } from '@tanstack/react-query';
import { logger } from '@/lib/logger';
import { animatedToast } from '@/components/ui/animated-toast';
import { cn } from '@/lib/utils';
import CreateProductModal from '../../components/admin/products/CreateProductModal';
import EditProductModal from '../../components/admin/products/EditProductModal';
import AdminProductCard from '../../components/admin/products/AdminProductCard';
import AdminProductDetailsModal from '../../components/admin/products/AdminProductDetailsModal';
import CategoryManagementModal from '../../components/admin/categories/CategoryManagementModal';

const Products: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showFloatingMenu, setShowFloatingMenu] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { data: products, isLoading, error } = useAdminProducts();
  const deleteProductMutation = useDeleteProduct();
  const createProductMutation = useCreateProduct();
  const createProductSilentMutation = useCreateProductSilent();
  const updateProductMutation = useUpdateProduct();
  const uploadProductImageMutation = useUploadProductImage();
  const uploadProductImageSilentMutation = useUploadProductImageSilent();
  const queryClient = useQueryClient();

  // Filtrar produtos baseado na busca
  const filteredProducts = products?.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getStockStatus = (inStock: number) => {
    if (inStock === 0) return { status: 'danger', text: 'Sem estoque' };
    if (inStock <= 5) return { status: 'warning', text: 'Estoque baixo' };
    return { status: 'success', text: 'Em estoque' };
  };

  // Função para selecionar a imagem correta baseada no breakpoint
  const getResponsiveImage = (imgUrl: Product['imgUrl'], size: 'mobile' | 'desktop' = 'mobile') => {
    if (!imgUrl || typeof imgUrl !== 'object') return null;

    // Mobile: usar thumbnail (200x200) ou medium (600x600) se não houver thumbnail
    if (size === 'mobile') {
      return imgUrl['200x200'] || imgUrl['600x600'] || imgUrl.original;
    }

    // Desktop: usar medium (600x600) ou large (800x800) se não houver medium
    return imgUrl['600x600'] || imgUrl['800x800'] || imgUrl.original;
  };

  const handleCreateProduct = () => {
    setShowCreateModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setShowDetailsModal(true);
  };

  const handleDeleteProduct = async (productId: number, productName: string) => {
    logger.info('handleDeleteProduct chamado:', { productId, productName });

    if (window.confirm(`Tem certeza que deseja deletar o produto "${productName}"?`)) {
      logger.info('Usuário confirmou a exclusão');

      try {
        logger.info('Iniciando exclusão do produto:', productId);
        await deleteProductMutation.mutateAsync(productId);
        logger.info('Produto deletado com sucesso');
        animatedToast.success(`Produto "${productName}" deletado com sucesso!`);
      } catch (error) {
        // Error handled by UI feedback

        // Mostrar erro mais específico se disponível
        if (error && typeof error === 'object' && 'response' in error) {
          const axiosError = error as { response?: { data?: { error?: string; message?: string } } };
          const errorMessage = axiosError.response?.data?.error || axiosError.response?.data?.message || 'Erro ao deletar produto. Tente novamente.';
          animatedToast.error(errorMessage);
        } else {
          animatedToast.error('Erro ao deletar produto. Tente novamente.');
        }
      }
    } else {
      logger.info('Usuário cancelou a exclusão');
    }
  };

  const handleCreateSubmit = async (data: any) => {
    try {
      logger.info('Criando produto:', data);

      const apiData = {
        name: String(data.name || ''),
        description: String(data.description || ''),
        price: Number(data.price) || 0,
        inStock: Number(data.inStock) || 0,
        brand: String(data.brand || ''),
        isActive: Boolean(data.isActive ?? true),
        categoryId: Number(data.categoryId) || undefined,
      };

      // Criar produto SEM invalidar queries automaticamente
      const createResponse = await createProductSilentMutation.mutateAsync(apiData as any);
      logger.info('Produto criado:', createResponse);

      // Extrair o produto da resposta (pode estar em .data)
      const createdProduct = createResponse.data || createResponse;

      // Se há imagem, fazer upload
      if (data.imageFile && createdProduct?.id) {
        logger.info('Fazendo upload da imagem...');
        await uploadProductImageSilentMutation.mutateAsync({
          productId: createdProduct.id,
          imageFile: data.imageFile
        });
        logger.info('Upload da imagem concluído');
      }

      // Agora invalidar as queries manualmente para atualizar a lista
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });

      animatedToast.success('Produto criado com sucesso!');

    } catch (error) {
      // Error handled by UI feedback

      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string; details?: any[] } } };
        const errorMessage = axiosError.response?.data?.error || 'Erro ao criar produto. Tente novamente.';
        animatedToast.error(errorMessage);
      } else {
        animatedToast.error('Erro ao criar produto. Tente novamente.');
      }
    }
  };

  const handleEditSubmit = async (data: any) => {
    if (!editingProduct) return;

    try {
      logger.info('Atualizando produto:', data);

      // Primeiro, atualizar os dados do produto (se houver alterações)
      const apiData: any = {};
      if (data.name !== undefined) apiData.name = String(data.name);
      if (data.description !== undefined) apiData.description = String(data.description);
      if (data.price !== undefined) apiData.price = Number(data.price);
      if (data.inStock !== undefined) apiData.inStock = Number(data.inStock);
      if (data.brand !== undefined) apiData.brand = String(data.brand);
      if (data.isActive !== undefined) apiData.isActive = Boolean(data.isActive);
      if (data.categoryId !== undefined) apiData.categoryId = Number(data.categoryId);

      // Atualizar dados do produto se houver alterações
      if (Object.keys(apiData).length > 0) {
        await updateProductMutation.mutateAsync({
          productId: editingProduct.id,
          productData: apiData
        });
      }

      // Fazer upload da imagem separadamente se houver uma nova imagem
      if (data.imageFile) {
        await uploadProductImageMutation.mutateAsync({
          productId: editingProduct.id,
          imageFile: data.imageFile
        });
      }

      animatedToast.success('Produto atualizado com sucesso!');

    } catch (error) {
      // Error handled by UI feedback

      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string; details?: any[] } } };
        const errorMessage = axiosError.response?.data?.error || 'Erro ao atualizar produto. Tente novamente.';
        animatedToast.error(errorMessage);
      } else {
        animatedToast.error('Erro ao atualizar produto. Tente novamente.');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 py-2">
        <Skeleton className="h-12 w-full" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <>
      {/* MOBILE VERSION - Busca + Lista */}
      <div className="md:hidden space-y-4 py-2">
        {/* Header com busca */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-foreground">Produtos</h1>
          </div>

          {/* Busca */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-10"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
            >
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {/* Filtros (se expandido) */}
          {showFilters && (
            <Card className="bg-muted/50">
              <CardContent className="p-3">
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className="cursor-pointer">Todos</Badge>
                  <Badge variant="outline" className="cursor-pointer">Em estoque</Badge>
                  <Badge variant="outline" className="cursor-pointer">Sem estoque</Badge>
                  <Badge variant="outline" className="cursor-pointer">Essências</Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Lista de produtos */}
        <div className="space-y-3">
          {filteredProducts.map((product) => (
            <AdminProductCard
              key={product.id}
              product={product}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              onViewDetails={handleViewDetails}
              isDeleting={deleteProductMutation.isPending}
            />
          ))}
        </div>

        {/* Estado vazio */}
        {filteredProducts.length === 0 && (
          <Card className="bg-muted/20">
            <CardContent className="p-8 text-center">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">Nenhum produto encontrado</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm ? 'Tente buscar por outro termo' : 'Adicione seu primeiro produto'}
              </p>
              <Button className="bg-gradient-primary" onClick={handleCreateProduct}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Produto
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* DESKTOP VERSION - Completa */}
      <div className="hidden md:block space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gerenciar Produtos</h1>
            <p className="text-muted-foreground">Controle seu catálogo de produtos</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setShowCategoryModal(true)}
              className="border-orange-500 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/20"
            >
              <Tag className="h-4 w-4 mr-2" />
              Categorias
            </Button>
            <Button className="bg-gradient-primary hover:opacity-90" onClick={handleCreateProduct}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Produto
            </Button>
          </div>
        </div>

        {/* Busca e filtros desktop */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos por nome ou marca..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filtros
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Grid de produtos desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <AdminProductCard
              key={product.id}
              product={product}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              onViewDetails={handleViewDetails}
              isDeleting={deleteProductMutation.isPending}
            />
          ))}
        </div>
      </div>

      {/* Floating Action Menu - Mobile */}
      <div className="md:hidden">
        {/* Menu expandido */}
        {showFloatingMenu && (
          <>
            {/* Overlay para fechar o menu */}
            <div 
              className="fixed inset-0 z-30 bg-black/20" 
              onClick={() => setShowFloatingMenu(false)}
            />
            
            {/* Opções do menu */}
            <div className="fixed bottom-36 right-4 z-40 space-y-3">
              <Button
                onClick={() => {
                  setShowCategoryModal(true);
                  setShowFloatingMenu(false);
                }}
                className="h-auto px-4 py-3 rounded-full bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/25 flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-200"
              >
                <Tag className="h-4 w-4 text-white" />
                <span className="text-white font-medium text-sm">Categorias</span>
              </Button>
              
              <Button
                onClick={() => {
                  handleCreateProduct();
                  setShowFloatingMenu(false);
                }}
                className="h-auto px-4 py-3 rounded-full bg-gradient-primary hover:opacity-90 shadow-lg shadow-primary/25 flex items-center gap-2 animate-in slide-in-from-bottom-1 duration-200"
              >
                <Plus className="h-4 w-4 text-white" />
                <span className="text-white font-medium text-sm">Produto</span>
              </Button>
            </div>
          </>
        )}

        {/* Botão principal */}
        <Button
          onClick={() => setShowFloatingMenu(!showFloatingMenu)}
          className={cn(
            "fixed bottom-24 right-4 z-40 h-12 w-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-200",
            showFloatingMenu 
              ? "bg-red-500 hover:bg-red-600 shadow-red-500/25 rotate-45" 
              : "bg-gradient-primary hover:opacity-90 shadow-primary/25"
          )}
        >
          <Plus className="h-5 w-5 text-white" />
        </Button>
      </div>

      {/* Create Product Modal */}
      <CreateProductModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateSubmit}
      />

      {/* Edit Product Modal */}
      <EditProductModal
        key={editingProduct?.id || 'edit-modal'} // Force re-render when product changes
        isOpen={showEditModal && !!editingProduct}
        onClose={() => {
          setShowEditModal(false);
          setEditingProduct(null);
        }}
        product={editingProduct || {} as Product}
        onSubmit={handleEditSubmit}
      />

      {/* Product Details Modal */}
      {selectedProduct && (
        <AdminProductDetailsModal
          product={selectedProduct}
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedProduct(null);
          }}
          onEdit={(product) => {
            setShowDetailsModal(false);
            setSelectedProduct(null);
            handleEditProduct(product);
          }}
        />
      )}

      {/* Category Management Modal */}
      <CategoryManagementModal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
      />
    </>
  );
};

export default Products;