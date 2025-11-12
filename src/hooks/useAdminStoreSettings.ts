import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import settingsService from '@/services/settingsService';
import { StoreDataFormData } from '@/lib/validators';

interface SettingsResponse {
  [key: string]: string;
}

export const useStoreSettings = () => {
  return useQuery<StoreDataFormData>({
    queryKey: ['adminStoreSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      // Mapear o objeto de settings (key-value) para um objeto StoreDataFormData
      // Supõe-se que as chaves da API correspondem aos nomes dos campos do formulário
      return {
        storeName: settings.storeName || '',
        address: settings.address || '',
        phone: settings.phone || '',
        storeEmail: settings.storeEmail || '',
      };
    },
  });
};

export const useUpdateStoreSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (storeData: StoreDataFormData) => {
      // Mapear o objeto StoreDataFormData para um objeto de settings (key-value)
      const settingsToUpdate: SettingsResponse = {
        storeName: storeData.storeName,
        address: storeData.address,
        phone: storeData.phone,
        storeEmail: storeData.storeEmail,
      };
      return settingsService.updateSettings(settingsToUpdate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStoreSettings'] });
      toast.success('Dados da loja atualizados com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar dados da loja.', {
        description: error.message || 'Verifique os dados e tente novamente.',
      });
    },
  });
};
