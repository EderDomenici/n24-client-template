import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getCategories, 
  getAllCategories,
  getAdminCategories,
  getAllAdminCategories,
  getAdminCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '@/services/categoryService';
import { Category } from '@/types';
import { animatedToast } from '@/components/ui/animated-toast';

// ===== QUERIES =====

// Hook para categorias públicas (storefront)
export const useCategories = (params?: { page?: number; limit?: number; search?: string }) => {
  return useQuery({
    queryKey: ['categories', params],
    queryFn: () => getCategories(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};

// Hook para todas as categorias públicas (sem paginação)
export const useAllCategories = () => {
  return useQuery({
    queryKey: ['categories', 'all'],
    queryFn: getAllCategories,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
};

// Hook para categorias admin (protegido)
export const useAdminCategories = (params?: { page?: number; limit?: number; search?: string }) => {
  return useQuery({
    queryKey: ['admin', 'categories', params],
    queryFn: () => getAdminCategories(params),
    staleTime: 5 * 60 * 1000,
  });
};

// Hook para todas as categorias admin (sem paginação) - útil para selects
export const useAllAdminCategories = () => {
  return useQuery({
    queryKey: ['admin', 'categories', 'all'],
    queryFn: getAllAdminCategories,
    staleTime: 10 * 60 * 1000,
  });
};

// Hook para categoria específica (admin)
export const useAdminCategory = (id: number) => {
  return useQuery({
    queryKey: ['admin', 'categories', id],
    queryFn: () => getAdminCategory(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// ===== MUTATIONS =====

// Hook para criar categoria
export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCategory,
    onSuccess: (data) => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      
      animatedToast.success('Categoria criada!', {
        description: `A categoria "${data.name}" foi criada com sucesso.`
      });
    },
    onError: (error: any) => {
      animatedToast.error('Erro ao criar categoria', {
        description: error.response?.data?.message || 'Tente novamente mais tarde.'
      });
    }
  });
};

// Hook para atualizar categoria
export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { name?: string; slug?: string } }) => 
      updateCategory(id, data),
    onSuccess: (data, variables) => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories', variables.id] });
      
      animatedToast.success('Categoria atualizada!', {
        description: `A categoria "${data.name}" foi atualizada com sucesso.`
      });
    },
    onError: (error: any) => {
      animatedToast.error('Erro ao atualizar categoria', {
        description: error.response?.data?.message || 'Tente novamente mais tarde.'
      });
    }
  });
};

// Hook para deletar categoria
export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: (_, categoryId) => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.removeQueries({ queryKey: ['admin', 'categories', categoryId] });
      
      animatedToast.success('Categoria removida!', {
        description: 'A categoria foi removida com sucesso.'
      });
    },
    onError: (error: any) => {
      animatedToast.error('Erro ao remover categoria', {
        description: error.response?.data?.message || 'Tente novamente mais tarde.'
      });
    }
  });
};
