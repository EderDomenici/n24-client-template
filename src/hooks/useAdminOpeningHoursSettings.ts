import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import settingsService from '@/services/settingsService';
import { OpeningHoursFormData } from '@/lib/validators';

interface SettingsResponse {
  [key: string]: string;
}

const mapApiToForm = (settings: SettingsResponse): OpeningHoursFormData => {
  const formData: OpeningHoursFormData = {};
  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  daysOfWeek.forEach(day => {
    const openTimeKey = `${day}OpenTime`;
    const closeTimeKey = `${day}CloseTime`;

    const openTime = settings[openTimeKey] || null;
    const closeTime = settings[closeTimeKey] || null;

    if (openTime && closeTime) {
      formData[day as keyof OpeningHoursFormData] = { openTime, closeTime };
    } else {
      formData[day as keyof OpeningHoursFormData] = { openTime: null, closeTime: null };
    }
  });
  return formData;
};

const mapFormToApi = (formData: OpeningHoursFormData): SettingsResponse => {
  const settings: SettingsResponse = {};
  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  daysOfWeek.forEach(day => {
    const dayData = formData[day as keyof OpeningHoursFormData];
    if (dayData?.openTime && dayData?.closeTime) {
      settings[`${day}OpenTime`] = dayData.openTime;
      settings[`${day}CloseTime`] = dayData.closeTime;
    } else {
      // Se o dia estiver fechado, podemos enviar null ou remover as chaves, dependendo da API
      // Por simplicidade, vamos enviar null se não houver horário
      settings[`${day}OpenTime`] = null;
      settings[`${day}CloseTime`] = null;
    }
  });
  return settings;
};

export const useOpeningHoursSettings = () => {
  return useQuery<OpeningHoursFormData>({
    queryKey: ['adminOpeningHoursSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      return mapApiToForm(settings);
    },
  });
};

export const useUpdateOpeningHoursSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: OpeningHoursFormData) => {
      const settingsToUpdate = mapFormToApi(formData);
      return settingsService.updateSettings(settingsToUpdate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOpeningHoursSettings'] });
      toast.success('Horários de funcionamento atualizados com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar horários de funcionamento.', {
        description: error.message || 'Verifique os dados e tente novamente.',
      });
    },
  });
};
