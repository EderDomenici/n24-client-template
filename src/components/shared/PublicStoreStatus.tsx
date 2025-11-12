import React from 'react';
import { useStoreConfig } from '@/hooks/usePublicStoreSettings';

interface PublicStoreStatusProps {
  className?: string;
  showText?: boolean;
}

export const PublicStoreStatus = ({ className = '', showText = true }: PublicStoreStatusProps) => {
  const { getConfig, isStoreOpen, isLoading } = useStoreConfig();

  if (isLoading) {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <div className="w-2 h-2 rounded-full bg-muted animate-pulse" />
        {showText && <span className="text-xs text-muted-foreground">Carregando...</span>}
      </div>
    );
  }

  const storeIsOpen = isStoreOpen();
  const storeName = getConfig('store_name', 'Loja');

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className={`w-2 h-2 rounded-full ${storeIsOpen ? 'bg-green-500' : 'bg-red-500'}`} />
      {showText && (
        <span className={`text-xs font-medium ${storeIsOpen ? 'text-green-600' : 'text-red-600'}`}>
          {storeIsOpen ? 'Aberto' : 'Fechado'}
        </span>
      )}
    </div>
  );
};

export default PublicStoreStatus;