import { toast as sonnerToast } from 'sonner';
import { CheckCircle, XCircle, AlertCircle, Info, ShoppingCart, Heart } from 'lucide-react';

interface ToastOptions {
  title?: string;
  description?: string;
  duration?: number;
  haptic?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Função para vibração sem hook
const triggerVibration = (pattern: number[]) => {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};

export const animatedToast = {
  success: (message: string, options?: ToastOptions) => {
    if (options?.haptic) {
      triggerVibration([100, 50, 100]); // Padrão de sucesso
    }

    return sonnerToast.success(message, {
      description: options?.description,
      duration: options?.duration || 3000,
      icon: <CheckCircle className="h-4 w-4 text-secondary animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300',
      action: options?.action ? {
        label: options.action.label,
        onClick: options.action.onClick
      } : undefined
    });
  },

  error: (message: string, options?: ToastOptions) => {
    if (options?.haptic) {
      triggerVibration([200, 100, 200]); // Padrão de erro
    }

    return sonnerToast.error(message, {
      description: options?.description,
      duration: options?.duration || 4000,
      icon: <XCircle className="h-4 w-4 text-destructive animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300',
      action: options?.action ? {
        label: options.action.label,
        onClick: options.action.onClick
      } : undefined
    });
  },

  warning: (message: string, options?: ToastOptions) => {
    if (options?.haptic) {
      triggerVibration([150]);
    }

    return sonnerToast.warning(message, {
      description: options?.description,
      duration: options?.duration || 3500,
      icon: <AlertCircle className="h-4 w-4 text-tobacco-gold animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  },

  info: (message: string, options?: ToastOptions) => {
    return sonnerToast.info(message, {
      description: options?.description,
      duration: options?.duration || 3000,
      icon: <Info className="h-4 w-4 text-primary animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  },

  // Toasts específicos do N24
  addedToCart: (productName: string, options?: { viewCart?: () => void }) => {
    triggerVibration([100]);

    return sonnerToast.success(`${productName} adicionado!`, {
      description: 'Item adicionado ao carrinho com sucesso',
      duration: 2500,
      icon: <ShoppingCart className="h-4 w-4 text-secondary animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300',
      action: options?.viewCart ? {
        label: 'Ver Carrinho',
        onClick: options.viewCart
      } : undefined
    });
  },

  removedFromCart: (productName: string) => {
    triggerVibration([50]);

    return sonnerToast.info(`${productName} removido`, {
      description: 'Item removido do carrinho',
      duration: 2000,
      icon: <XCircle className="h-4 w-4 text-muted-foreground animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  },

  orderSuccess: (orderNumber?: string) => {
    triggerVibration([100, 50, 100, 50, 200]);

    return sonnerToast.success('Pedido finalizado!', {
      description: orderNumber ? `Pedido #${orderNumber} enviado via WhatsApp` : 'Pedido enviado via WhatsApp',
      duration: 4000,
      icon: <CheckCircle className="h-4 w-4 text-secondary animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  },

  offline: () => {
    return sonnerToast.warning('Modo Offline', {
      description: 'Alguns recursos podem estar limitados',
      duration: 3000,
      icon: <AlertCircle className="h-4 w-4 text-tobacco-gold animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  },

  online: () => {
    triggerVibration([100]);

    return sonnerToast.success('Conectado!', {
      description: 'Conexão restaurada',
      duration: 2000,
      icon: <CheckCircle className="h-4 w-4 text-secondary animate-in zoom-in-50 duration-200" />,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  },

  favorite: (productName: string, isFavorite: boolean) => {
    triggerVibration([50]);

    const message = isFavorite ? 'Adicionado aos favoritos' : 'Removido dos favoritos';
    const icon = isFavorite 
      ? <Heart className="h-4 w-4 text-red-500 animate-in zoom-in-50 duration-200 fill-current" />
      : <Heart className="h-4 w-4 text-muted-foreground animate-in zoom-in-50 duration-200" />;

    return sonnerToast.info(message, {
      description: productName,
      duration: 2000,
      icon,
      className: 'animate-in slide-in-from-top-2 duration-300'
    });
  }
};