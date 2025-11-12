import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import userService from '@/services/userService';
import { User } from '@/types'; // User é o tipo de retorno da API
import { UserFormData } from '@/lib/validators'; // UserFormData para os dados do formulário

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userData: UserFormData) => userService.createUser(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      toast.success('Usuário criado com sucesso!');
    },
    onError: (error: any) => {
      // Extrair mensagem específica do backend
      let errorMessage = 'Erro ao criar usuário.';
      let errorDescription = 'Verifique os dados e tente novamente.';
      
      if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
        errorDescription = error.response.data.details || '';
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage, {
        description: errorDescription,
      });
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userData }: { id: number; userData: Partial<UserFormData> }) =>
      userService.updateUser(id, userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      toast.success('Usuário atualizado com sucesso!');
    },
    onError: (error: any) => {
      // Extrair mensagem específica do backend
      let errorMessage = 'Erro ao atualizar usuário.';
      let errorDescription = 'Verifique os dados e tente novamente.';
      
      if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
        errorDescription = error.response.data.details || '';
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage, {
        description: errorDescription,
      });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      toast.success('Usuário excluído com sucesso!');
    },
    onError: (error: any) => {
      // Extrair mensagem específica do backend
      let errorMessage = 'Erro ao excluir usuário.';
      let errorDescription = 'Tente novamente mais tarde.';
      
      if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
        errorDescription = error.response.data.details || '';
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage, {
        description: errorDescription,
      });
    },
  });
};
