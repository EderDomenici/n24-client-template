import api from './api';
import { Category } from '@/types';

// Interface para parâmetros de busca
interface CategorySearchParams {
  page?: number;
  limit?: number;
  search?: string;
}

// Interface para resposta paginada
interface CategoryResponse {
  data: Category[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Interface para criar/atualizar categoria
interface CreateCategoryData {
  name: string;
  slug?: string;
}

interface UpdateCategoryData {
  name?: string;
  slug?: string;
}

// ===== ENDPOINTS ADMIN (Protegidos) =====

// Listar categorias (Admin)
export const getAdminCategories = async (params?: CategorySearchParams): Promise<CategoryResponse> => {
  const response = await api.get('/admin/categories', { params });
  return response.data;
};

// Buscar categoria específica (Admin)
export const getAdminCategory = async (id: number): Promise<Category> => {
  const response = await api.get(`/admin/categories/${id}`);
  return response.data;
};

// Criar categoria (Admin)
export const createCategory = async (data: CreateCategoryData): Promise<Category> => {
  const response = await api.post('/admin/categories', data);
  return response.data.data;
};

// Atualizar categoria (Admin)
export const updateCategory = async (id: number, data: UpdateCategoryData): Promise<Category> => {
  const response = await api.put(`/admin/categories/${id}`, data);
  return response.data.data;
};

// Deletar categoria (Admin)
export const deleteCategory = async (id: number): Promise<void> => {
  await api.delete(`/admin/categories/${id}`);
};

// ===== ENDPOINTS PÚBLICOS (Storefront) =====

// Listar categorias públicas (Storefront)
export const getCategories = async (params?: CategorySearchParams): Promise<CategoryResponse> => {
  const response = await api.get('/categories', { params });
  return response.data;
};

// ===== HELPERS =====

// Buscar todas as categorias sem paginação (útil para selects)
export const getAllCategories = async (): Promise<Category[]> => {
  const response = await getCategories({ limit: 100 }); // Limite menor e mais realista
  return response.data;
};

// Buscar todas as categorias admin sem paginação
export const getAllAdminCategories = async (): Promise<Category[]> => {
  const response = await getAdminCategories({ limit: 100 });
  return response.data;
};
