import { Product } from '@/types';
import api from './api';
import { logger } from '@/lib/logger';

interface ProductResponse {
  id: string;
  name: string;
  price: string | number;
  image: string;
  category?: string;
  brand?: string;
  inStock: number;
  description?: string;
  [key: string]: unknown;
}

// Admin functions
export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get('/admin/products');
  // Handle inconsistent API responses: data might be a direct array or nested in a .data property
  const productsArray = Array.isArray(response.data) 
    ? response.data 
    : (response.data && Array.isArray(response.data.data)) 
      ? response.data.data 
      : [];
  
  return productsArray.map((product: ProductResponse) => {
    // Processar estoque de forma mais robusta
    let stockValue = product.inStock;
    if (typeof stockValue === 'string') {
      stockValue = parseInt(stockValue) || 0;
    } else if (typeof stockValue !== 'number') {
      stockValue = 10; // Valor padrão se não encontrar
    }
    
    return {
      ...product,
      price: parseFloat(String(product.price)),
      inStock: stockValue,
      available: stockValue > 0
    };
  });
};

export const uploadProductImage = async (productId: number, imageFile: File): Promise<Product> => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const { data } = await api.patch(`/admin/products/${productId}/image`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const createProduct = async (productData: Omit<Product, 'id'>): Promise<Product> => {
  const { data } = await api.post('/admin/products', productData);
  return data;
};

export const createProductWithImage = async (productData: Omit<Product, 'id'>, imageFile?: File): Promise<Product> => {
  logger.info('🔄 Criando produto com imagem...', { productData, hasImage: !!imageFile });
  
  // Primeiro criar o produto
  const createResponse = await api.post('/admin/products', productData);
  logger.info('✅ Produto criado:', createResponse.data);
  
  const createdProduct = createResponse.data.data || createResponse.data;
  
  // Se há imagem, fazer upload
  if (imageFile && createdProduct.id) {
    logger.info('📸 Fazendo upload da imagem para produto:', createdProduct.id);
    
    const formData = new FormData();
    formData.append('image', imageFile);
    
    const uploadResponse = await api.patch(`/admin/products/${createdProduct.id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    logger.info('✅ Upload da imagem concluído:', uploadResponse.data);
    
    const updatedProduct = uploadResponse.data.data || uploadResponse.data;
    return updatedProduct;
  }
  
  logger.info('📦 Retornando produto sem imagem');
  return createdProduct;
};

export const updateProduct = async (productId: number, productData: Partial<Product>): Promise<Product> => {
  const { data } = await api.put(`/admin/products/${productId}`, productData);
  return data;
};

export const deleteProduct = async (productId: number): Promise<void> => {
  await api.delete(`/admin/products/${productId}`);
};

export const getProductById = async (productId: number): Promise<Product> => {
  const { data } = await api.get(`/admin/products/${productId}`);
  return { ...data, price: parseFloat(String(data.price)) };
};

// Interface para parâmetros de busca de produtos públicos
interface PublicProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  ordination?: string;
  categoryId?: number;
  categorySlug?: string;
}

// Public functions
export const getPublicProducts = async (params?: PublicProductsParams): Promise<Product[]> => {
  const response = await api.get('/products', { params });
  
  // O backend retorna { data: products[], meta: {...} }
  const productsArray = Array.isArray(response.data.data) ? response.data.data : [];
  
  logger.info('🔍 Produtos recebidos da API:', productsArray.length);
  
  return productsArray.map((product: any) => {
    // Processar URL da imagem - tentar ambos os formatos (camelCase e snake_case)
    let imageUrl = null;
    const rawImageUrl = product.imgUrl?.original || product.imgUrl?.thumbnail || product.img_url;
    
    if (rawImageUrl) {
      imageUrl = rawImageUrl;
      // Se não começar com http, adicionar o base URL da API
      if (!imageUrl.startsWith('http')) {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        imageUrl = `${API_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
      }
    }
    
    // Processar disponibilidade - usar inStock se disponível, senão available
    let isAvailable = true;
    let displayStock = 10;
    
    if (product.inStock !== undefined) {
      // Se a API retorna inStock (como visto no DevTools)
      const stockValue = typeof product.inStock === 'number' ? product.inStock : 
                        typeof product.inStock === 'string' ? parseInt(product.inStock) || 0 : 0;
      displayStock = stockValue;
      isAvailable = stockValue > 0;
    } else if (product.available !== undefined) {
      // Se a API retorna apenas available (como deveria ser)
      isAvailable = product.available;
      displayStock = isAvailable ? 10 : 0;
    }
    
    return {
      id: product.id,
      name: product.name,
      description: product.description || null,
      price: parseFloat(String(product.price)),
      brand: product.brand,
      category: product.category || null,
      isActive: true, // Se chegou aqui, está ativo
      inStock: displayStock, // Estoque real ou valor para exibição
      available: isAvailable, // Disponibilidade calculada
      imgUrl: imageUrl ? {
        thumbnail: imageUrl,
        medium: imageUrl,
        large: imageUrl,
        original: imageUrl
      } : null,
      createdAt: product.created_at || new Date().toISOString(),
      updatedAt: product.updated_at || new Date().toISOString(),
      deletedAt: null
    };
  });
};