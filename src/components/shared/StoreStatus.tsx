import React from 'react';
import { useStoreSettings } from '@/hooks/useStoreSettings';

interface StoreStatusProps {
  className?: string;
  showText?: boolean;
}

export const StoreStatus = ({ className = '', showText = true }: StoreStatusProps) => {
  const { data: storeSettings } = useStoreSettings();

  // Helper para acessar configurações (camelCase ou snake_case)
  const getStoreSetting = (camelCase: string, snakeCase: string) => {
    return storeSettings?.[camelCase] || storeSettings?.[snakeCase] || '';
  };

  // Função para verificar se a loja está aberta
  const isStoreOpen = () => {
    if (!storeSettings) return false;
    
    const now = new Date();
    const currentDay = now.getDay(); // 0 = domingo, 1 = segunda, etc.
    const currentTime = now.getHours() * 100 + now.getMinutes(); // Ex: 14:30 = 1430
    
    // Mapear dias da semana
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
    const dayName = dayNames[currentDay];
    
    // Verificar se está fechado hoje
    const isClosed = getStoreSetting(`${dayName}Closed`, `${dayName}_closed`) === 'true';
    if (isClosed) return false;
    
    // Pegar horários de abertura e fechamento
    const openTime = getStoreSetting(`${dayName}Open`, `${dayName}_open`);
    const closeTime = getStoreSetting(`${dayName}Close`, `${dayName}_close`);
    
    if (!openTime || !closeTime) {
      // Fallback: se não tem horário específico, usar horário padrão (8h às 18h)
      return currentTime >= 800 && currentTime <= 1800;
    }
    
    // Converter horários para números (ex: "08:00" -> 800)
    const openTimeNum = parseInt(openTime.replace(':', ''));
    const closeTimeNum = parseInt(closeTime.replace(':', ''));
    
    // Verificar se está dentro do horário
    return currentTime >= openTimeNum && currentTime <= closeTimeNum;
  };

  const storeIsOpen = isStoreOpen();

  // Debug apenas quando o status muda
  const [lastStatus, setLastStatus] = React.useState<boolean | null>(null);
  
  React.useEffect(() => {
    if (lastStatus !== storeIsOpen) {
      setLastStatus(storeIsOpen);
    }
  }, [storeIsOpen, lastStatus]);

  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
      storeIsOpen 
        ? 'bg-green-100 text-green-800 border border-green-200' 
        : 'bg-red-100 text-red-800 border border-red-200'
    } ${className}`}>
      <div className={`w-2 h-2 rounded-full ${
        storeIsOpen ? 'bg-green-500' : 'bg-red-500'
      }`} />
      {showText && (storeIsOpen ? 'Aberto' : 'Fechado')}
    </div>
  );
};

export default StoreStatus;