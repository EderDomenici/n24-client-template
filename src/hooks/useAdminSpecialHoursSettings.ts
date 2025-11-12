import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import settingsService from '@/services/settingsService';
import { SpecialHoursStringFormData } from '@/lib/validators';

interface SettingsResponse {
  [key: string]: string;
}

export const useSpecialHoursSettings = () => {
  return useQuery<SpecialHoursStringFormData>({
    queryKey: ['adminSpecialHoursSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      // Assumindo que a API retorna a string JSON sob a chave 'specialHours'
      return {
        specialHoursJson: settings.specialHours || '',
      };
    },
  });
};

export const useUpdateSpecialHoursSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: SpecialHoursStringFormData) => {
      const settingsToUpdate: SettingsResponse = {
        // Assumindo que a API espera a string JSON sob a chave 'specialHours'
        specialHours: formData.specialHoursJson || '',
      };
      return settingsService.updateSettings(settingsToUpdate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSpecialHoursSettings'] });
      toast.success('Horários atípicos atualizados com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar horários atípicos.', {
        description: error.message || 'Verifique os dados e tente novamente.',
      });
    },
  });
};
