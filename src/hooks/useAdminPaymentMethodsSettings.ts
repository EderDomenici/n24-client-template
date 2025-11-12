import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import settingsService from '@/services/settingsService';
import { PaymentMethodsFormData } from '@/lib/validators';

interface SettingsResponse {
  [key: string]: string;
}

const mapApiToForm = (settings: SettingsResponse): PaymentMethodsFormData => {
  return {
    pixEnabled: settings.pixEnabled === 'true',
    cardEnabled: settings.cardEnabled === 'true',
    cashEnabled: settings.cashEnabled === 'true',
  };
};

const mapFormToApi = (formData: PaymentMethodsFormData): SettingsResponse => {
  return {
    pixEnabled: formData.pixEnabled.toString(),
    cardEnabled: formData.cardEnabled.toString(),
    cashEnabled: formData.cashEnabled.toString(),
  };
};

export const usePaymentMethodsSettings = () => {
  return useQuery<PaymentMethodsFormData>({
    queryKey: ['adminPaymentMethodsSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      return mapApiToForm(settings);
    },
  });
};

export const useUpdatePaymentMethodsSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: PaymentMethodsFormData) => {
      const settingsToUpdate = mapFormToApi(formData);
      return settingsService.updateSettings(settingsToUpdate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPaymentMethodsSettings'] });
      toast.success('Métodos de pagamento atualizados com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar métodos de pagamento.', {
        description: error.message || 'Verifique os dados e tente novamente.',
      });
    },
  });
};
