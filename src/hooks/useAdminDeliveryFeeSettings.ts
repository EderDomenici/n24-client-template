import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import settingsService from '@/services/settingsService';
import { DeliveryFeeFormData } from '@/lib/validators';

interface SettingsResponse {
  [key: string]: string;
}

const mapApiToForm = (settings: SettingsResponse): DeliveryFeeFormData => {
  return {
    deliveryFee: parseFloat(settings.deliveryFee || '0'),
    freeDeliveryThreshold: settings.freeDeliveryThreshold ? parseFloat(settings.freeDeliveryThreshold) : undefined,
  };
};

const mapFormToApi = (formData: DeliveryFeeFormData): SettingsResponse => {
  const settings: SettingsResponse = {
    deliveryFee: formData.deliveryFee.toString(),
  };
  if (formData.freeDeliveryThreshold !== undefined) {
    settings.freeDeliveryThreshold = formData.freeDeliveryThreshold.toString();
  }
  return settings;
};

export const useDeliveryFeeSettings = () => {
  return useQuery<DeliveryFeeFormData>({
    queryKey: ['adminDeliveryFeeSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      return mapApiToForm(settings);
    },
  });
};

export const useUpdateDeliveryFeeSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: DeliveryFeeFormData) => {
      const settingsToUpdate = mapFormToApi(formData);
      return settingsService.updateSettings(settingsToUpdate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminDeliveryFeeSettings'] });
      toast.success('Taxa de entrega atualizada com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar taxa de entrega.', {
        description: error.message || 'Verifique os dados e tente novamente.',
      });
    },
  });
};
