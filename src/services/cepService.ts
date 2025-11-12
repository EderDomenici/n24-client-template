import { logger } from '@/lib/logger';

export interface CepData {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

/**
 * Buscar endereço pelo CEP usando a API ViaCEP (gratuita)
 */
export const fetchAddressByCep = async (cep: string): Promise<CepData | null> => {
  try {
    // Remover caracteres não numéricos
    const cleanCep = cep.replace(/\D/g, '');
    
    // Validar formato do CEP
    if (cleanCep.length !== 8) {
      logger.warn('CEP inválido:', cep);
      return null;
    }

    logger.info('🔍 Buscando CEP:', cleanCep);
    
    const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    
    if (!response.ok) {
      throw new Error('Erro ao buscar CEP');
    }

    const data: CepData = await response.json();
    
    // ViaCEP retorna { erro: true } quando o CEP não existe
    if (data.erro) {
      logger.warn('CEP não encontrado:', cleanCep);
      return null;
    }

    logger.info('✅ CEP encontrado:', data);
    return data;
  } catch (error) {
    logger.error('❌ Erro ao buscar CEP:', error);
    return null;
  }
};

/**
 * Formatar CEP para exibição (12345-678)
 */
export const formatCep = (cep: string): string => {
  const cleanCep = cep.replace(/\D/g, '');
  return cleanCep.replace(/(\d{5})(\d{3})/, '$1-$2');
};

/**
 * Gerar link do Google Maps com o endereço completo
 */
export const generateMapsLink = (address: {
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}): string => {
  const parts = [
    address.street,
    address.number,
    address.complement,
    address.neighborhood,
    address.city,
    address.state,
    address.zipCode
  ].filter(Boolean);

  const fullAddress = parts.join(', ');
  
  // Encode para URL
  const encodedAddress = encodeURIComponent(fullAddress);
  
  // Google Maps URL
  return `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
};

/**
 * Gerar link do Waze com o endereço completo
 */
export const generateWazeLink = (address: {
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}): string => {
  const parts = [
    address.street,
    address.number,
    address.complement,
    address.neighborhood,
    address.city,
    address.state,
    address.zipCode
  ].filter(Boolean);

  const fullAddress = parts.join(', ');
  
  // Encode para URL
  const encodedAddress = encodeURIComponent(fullAddress);
  
  // Waze URL
  return `https://waze.com/ul?q=${encodedAddress}&navigate=yes`;
};
