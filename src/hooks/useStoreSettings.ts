import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import settingsService from '@/services/settingsService';

export interface StoreSettings {
  // Campos em camelCase (preferidos)
  storeName?: string;
  storeAddress?: string;
  storePhone?: string;
  storeEmail?: string;
  openingHours?: string;
  deliveryFee?: string;
  pixKey?: string;
  pixKeyType?: string; // cpf, cnpj, email, phone, random
  minOrderValue?: string;
  maxDeliveryDistance?: string;
  allowPickup?: string; // 'true' | 'false'
  pickupAddress?: string;
  
  // Campos em snake_case (vindos da API)
  store_name?: string;
  store_address?: string;
  store_phone?: string;
  store_email?: string;
  opening_hours?: string;
  delivery_fee?: string;
  pix_key?: string;
  pix_key_type?: string;
  min_order_value?: string;
  max_delivery_distance?: string;
  allow_pickup?: string;
  pickup_address?: string;
  
  [key: string]: string | undefined;
}

export const useStoreSettings = () => {
  return useQuery<StoreSettings, Error>({
    queryKey: ['storeSettings'],
    queryFn: async () => {
      const settings = await settingsService.getSettings();
      return settings as StoreSettings;
    },
    staleTime: 30 * 60 * 1000, // 30 minutos - configurações mudam raramente
    gcTime: 60 * 60 * 1000, // 1 hora
    refetchOnWindowFocus: false, // Não refetch ao focar na janela
    refetchOnMount: false, // Não refetch ao montar se já tem cache
  });
};

export const useUpdateStoreSettings = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (settings: StoreSettings) => settingsService.updateSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeSettings'] });
    },
  });
};