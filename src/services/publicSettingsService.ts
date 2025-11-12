import api from '@/lib/axios';

/**
 * Interface para configurações públicas da loja
 * 
 * IMPORTANTE: Esta interface contém APENAS dados que podem ser expostos publicamente
 * para clientes no storefront. Dados sensíveis como chaves PIX, configurações 
 * administrativas, etc. NÃO devem estar aqui.
 * 
 * Dados incluídos:
 * - Informações básicas da loja (nome, telefone público, endereço)
 * - Horários de funcionamento (clientes precisam saber quando está aberto)
 * - Configurações de entrega (taxas, valores mínimos)
 * - Status atual da loja (aberto/fechado)
 */
export interface PublicStoreSettings {
  // Dados básicos da loja (públicos)
  store_name?: string;
  store_phone?: string;
  pickup_address?: string;
  whatsapp_number?: string;
  
  // Configurações de entrega (públicas)
  delivery_fee?: string;
  free_delivery_minimum?: string;
  min_order_value?: string;
  max_delivery_distance?: string;
  allow_pickup?: string; // 'true' | 'false'
  
  // Status e horários (públicos)
  opening_hours?: string;
  store_status?: 'open' | 'closed' | 'busy';
  
  // Horários de funcionamento (públicos - clientes precisam saber)
  monday_open?: string;
  monday_close?: string;
  monday_closed?: string;
  tuesday_open?: string;
  tuesday_close?: string;
  tuesday_closed?: string;
  wednesday_open?: string;
  wednesday_close?: string;
  wednesday_closed?: string;
  thursday_open?: string;
  thursday_close?: string;
  thursday_closed?: string;
  friday_open?: string;
  friday_close?: string;
  friday_closed?: string;
  saturday_open?: string;
  saturday_close?: string;
  saturday_closed?: string;
  sunday_open?: string;
  sunday_close?: string;
  sunday_closed?: string;
}

const publicSettingsService = {
  getPublicSettings: async (): Promise<PublicStoreSettings> => {
    try {
      // Usar endpoint público que retorna APENAS dados não sensíveis
      const response = await api.get<Record<string, string>>('/settings/public');
      
      // O endpoint público deve retornar apenas dados que podem ser expostos publicamente:
      // - Nome da loja
      // - Telefone/WhatsApp público
      // - Endereço (se público)
      // - Horários de funcionamento
      // - Taxas de entrega
      // - Valores mínimos de pedido
      // - Status da loja (aberto/fechado)
      
      return {
        // Dados básicos da loja (públicos)
        store_name: response.data.store_name || 'N24 Tabacaria',
        store_phone: response.data.store_phone || '',
        pickup_address: response.data.store_address || '',
        whatsapp_number: response.data.store_phone || response.data.whatsapp_number || '',
        
        // Configurações de entrega (públicas)
        delivery_fee: response.data.delivery_fee || '5.00',
        free_delivery_minimum: response.data.free_delivery_minimum || '50.00',
        min_order_value: response.data.min_order_value || '15.00',
        max_delivery_distance: response.data.max_delivery_distance || '10',
        allow_pickup: response.data.allow_pickup || 'true',
        
        // Status da loja (público)
        store_status: response.data.store_status || 'open',
        opening_hours: 'Conforme horário de funcionamento',
        
        // Horários de funcionamento (públicos - clientes precisam saber)
        monday_open: response.data.monday_open || '',
        monday_close: response.data.monday_close || '',
        monday_closed: response.data.monday_closed || 'false',
        tuesday_open: response.data.tuesday_open || '',
        tuesday_close: response.data.tuesday_close || '',
        tuesday_closed: response.data.tuesday_closed || 'false',
        wednesday_open: response.data.wednesday_open || '',
        wednesday_close: response.data.wednesday_close || '',
        wednesday_closed: response.data.wednesday_closed || 'false',
        thursday_open: response.data.thursday_open || '',
        thursday_close: response.data.thursday_close || '',
        thursday_closed: response.data.thursday_closed || 'false',
        friday_open: response.data.friday_open || '',
        friday_close: response.data.friday_close || '',
        friday_closed: response.data.friday_closed || 'false',
        saturday_open: response.data.saturday_open || '',
        saturday_close: response.data.saturday_close || '',
        saturday_closed: response.data.saturday_closed || 'false',
        sunday_open: response.data.sunday_open || '',
        sunday_close: response.data.sunday_close || '',
        sunday_closed: response.data.sunday_closed || 'true',
      } as PublicStoreSettings;
      
    } catch (error) {
      // Fallback: valores padrão seguros para garantir que a loja funcione
      
      return {
        // Dados padrão seguros
        store_name: 'N24 Tabacaria',
        store_phone: '',
        pickup_address: 'Consulte pelo WhatsApp',
        whatsapp_number: '',
        
        // Configurações padrão de entrega
        delivery_fee: '5.00',
        free_delivery_minimum: '50.00',
        min_order_value: '15.00',
        max_delivery_distance: '10',
        allow_pickup: 'true',
        
        // Status padrão
        store_status: 'open',
        opening_hours: 'Segunda a Sábado, 9h às 18h',
        
        // Horários padrão (aberto segunda a sábado, fechado domingo)
        monday_open: '09:00',
        monday_close: '18:00',
        monday_closed: 'false',
        tuesday_open: '09:00',
        tuesday_close: '18:00',
        tuesday_closed: 'false',
        wednesday_open: '09:00',
        wednesday_close: '18:00',
        wednesday_closed: 'false',
        thursday_open: '09:00',
        thursday_close: '18:00',
        thursday_closed: 'false',
        friday_open: '09:00',
        friday_close: '18:00',
        friday_closed: 'false',
        saturday_open: '09:00',
        saturday_close: '18:00',
        saturday_closed: 'false',
        sunday_open: '',
        sunday_close: '',
        sunday_closed: 'true',
      } as PublicStoreSettings;
    }
  },
};

export default publicSettingsService;