import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import settingsService from '@/services/settingsService';
import { SupportSettingsFormData } from '@/lib/validators';

interface SettingsResponse {
  [key: string]: string;
}

const mapApiToForm = (settings: SettingsResponse): SupportSettingsFormData => {
  return {
    supportEmail: settings.supportEmail || '',
    supportPhone: settings.supportPhone || '',
    supportUrl: settings.supportUrl || '',
  };
};

const mapFormToApi = (formData: SupportSettingsFormData): SettingsResponse => {
  return {
    supportEmail: formData.supportEmail || '',
    supportPhone: formData.supportPhone || '',
    supportUrl: formData.supportUrl || '',
  };
};

export const useSupportSettings = () => {
  return useQuery<SupportSettingsFormData>({
    queryKey: ['adminSupportSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      return mapApiToForm(settings);
    },
  });
};

export const useUpdateSupportSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: SupportSettingsFormData) => {
      const settingsToUpdate = mapFormToApi(formData);
      return settingsService.updateSettings(settingsToUpdate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSupportSettings'] });
      toast.success('Configurações de suporte atualizadas com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar configurações de suporte.', {
        description: error.message || 'Verifique os dados e tente novamente.',
      });
    },
  });
};
