import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getProducts, 
  getPublicProducts, 
  createProduct,
  createProductWithImage,
  updateProduct, 
  deleteProduct, 
  getProductById,
  uploadProductImage 
} from '@/services/productService';
import { Product } from '@/types';

const STALE_TIME_PRODUCTS = 1000 * 60 * 2; // 2 minutos
const GC_TIME_PRODUCTS = 1000 * 60 * 5; // 5 minutos

// Interface para parâmetros de produtos públicos
interface PublicProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  ordination?: string;
  categoryId?: number;
  categorySlug?: string;
}

// Hook para produtos públicos (storefront)
export const usePublicProducts = (params?: PublicProductsParams) => {
  return useQuery<Product[], Error>({
    queryKey: ['publicProducts', params],
    queryFn: () => getPublicProducts(params),
    staleTime: STALE_TIME_PRODUCTS, // Sem cache
    gcTime: GC_TIME_PRODUCTS, // Renomeado de cacheTime para gcTime
    refetchOnMount: true,
  });
};

// Hook para produtos admin
export const useAdminProducts = () => {
  return useQuery<Product[], Error>({
    queryKey: ['adminProducts'],
    queryFn: getProducts,
    staleTime: STALE_TIME_PRODUCTS, // Sem cache
    gcTime: GC_TIME_PRODUCTS, // Renomeado de cacheTime para gcTime
    refetchOnMount: true,
  });
};

// Hook para produto específico
export const useProduct = (productId: number) => {
  return useQuery<Product, Error>({
    queryKey: ['product', productId],
    queryFn: () => getProductById(productId),
    enabled: !!productId,
  });
};

// Hook para criar produto
export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (productData: Omit<Product, 'id'>) => createProduct(productData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });
};

// Hook para criar produto SEM invalidação automática
export const useCreateProductSilent = () => {
  return useMutation({
    mutationFn: (productData: Omit<Product, 'id'>) => createProduct(productData),
  });
};

// Hook para criar produto com imagem
export const useCreateProductWithImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productData, imageFile }: { productData: Omit<Product, 'id'>; imageFile?: File }) => 
      createProductWithImage(productData, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });
};

// Hook para atualizar produto
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ productId, productData }: { productId: number; productData: Partial<Product> }) =>
      updateProduct(productId, productData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['product', data.id] });
    },
  });
};

// Hook para deletar produto
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (productId: number) => deleteProduct(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });
};

// Hook para upload de imagem
export const useUploadProductImage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ productId, imageFile }: { productId: number; imageFile: File }) =>
      uploadProductImage(productId, imageFile),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['product', data.id] });
    },
  });
};

// Hook para upload de imagem SEM invalidação automática
export const useUploadProductImageSilent = () => {
  return useMutation({
    mutationFn: ({ productId, imageFile }: { productId: number; imageFile: File }) =>
      uploadProductImage(productId, imageFile),
  });
};
