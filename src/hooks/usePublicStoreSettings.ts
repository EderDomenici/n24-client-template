import { useQuery } from '@tanstack/react-query';
import publicSettingsService, { PublicStoreSettings } from '@/services/publicSettingsService';

export const usePublicStoreSettings = () => {
  return useQuery<PublicStoreSettings, Error>({
    queryKey: ['publicStoreSettings'],
    queryFn: publicSettingsService.getPublicSettings,
    staleTime: 5 * 60 * 1000, // 5 minutos - configurações mudam raramente
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false, // Não refetch ao focar na janela
    refetchOnMount: false, // Não refetch ao montar se já tem cache
    retry: 1, // Tentar apenas 1 vez se falhar (fallback será usado)
  });
};

// Helper para acessar configurações com fallback
export const useStoreConfig = () => {
  const { data: settings } = usePublicStoreSettings();

  const getConfig = (key: keyof PublicStoreSettings, defaultValue: string = ''): string => {
    return settings?.[key] || defaultValue;
  };

  const isStoreOpen = (): boolean => {
    if (!settings) {
      return true; // Assumir aberto se não conseguir carregar
    }

    // Verificar status direto da API (calculado no backend)
    const status = settings.store_status;
    if (status === 'closed') {
      return false;
    }

    // Implementar lógica de horário de funcionamento como backup
    const now = new Date();
    const currentDay = now.getDay(); // 0 = domingo, 1 = segunda, etc.
    const currentTime = now.getHours() * 100 + now.getMinutes(); // Ex: 14:30 = 1430

    // Mapear dias da semana com tipagem correta
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
    const dayKey = dayNames[currentDay];

    // Verificar se está fechado hoje - usando as chaves corretas da interface
    const closedKey = `${dayKey}_closed` as keyof PublicStoreSettings;
    const isClosedToday = getConfig(closedKey, 'false') === 'true';
    if (isClosedToday) {
      // Store closed today
      return false;
    }

    // Verificar horário de funcionamento - usando as chaves corretas da interface
    const openKey = `${dayKey}_open` as keyof PublicStoreSettings;
    const closeKey = `${dayKey}_close` as keyof PublicStoreSettings;
    const openTime = getConfig(openKey, '');
    const closeTime = getConfig(closeKey, '');

    if (openTime && closeTime) {
      const [openHour, openMin] = openTime.split(':').map(Number);
      const [closeHour, closeMin] = closeTime.split(':').map(Number);

      const openTimeNum = openHour * 100 + openMin;
      const closeTimeNum = closeHour * 100 + closeMin;

      const isWithinHours = currentTime >= openTimeNum && currentTime <= closeTimeNum;

      // Store hours validation completed

      return isWithinHours;
    }

    // Se não tem horário configurado, considerar aberto
    return true;
  };

  const getDeliveryFee = (subtotal: number): number => {
    const fee = parseFloat(getConfig('delivery_fee', '5.00'));
    const freeMinimum = parseFloat(getConfig('free_delivery_minimum', '50.00'));

    return subtotal >= freeMinimum ? 0 : fee;
  };

  const isPickupAllowed = (): boolean => {
    return getConfig('allow_pickup', 'true') === 'true';
  };

  const getMinOrderValue = (): number => {
    return parseFloat(getConfig('min_order_value', '15.00'));
  };

  return {
    settings,
    getConfig,
    isStoreOpen,
    getDeliveryFee,
    isPickupAllowed,
    getMinOrderValue,
    isLoading: !settings
  };
};