// Configurações de animações N24
export const animations = {
  // Durações padrão
  duration: {
    fast: 150,
    normal: 200,
    slow: 300,
    slower: 500
  },

  // Easing functions
  easing: {
    easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  },

  // Variantes de entrada
  slideIn: {
    fromTop: 'animate-in slide-in-from-top-2 duration-200',
    fromBottom: 'animate-in slide-in-from-bottom-2 duration-200',
    fromLeft: 'animate-in slide-in-from-left-2 duration-200',
    fromRight: 'animate-in slide-in-from-right-2 duration-200'
  },

  // Variantes de saída
  slideOut: {
    toTop: 'animate-out slide-out-to-top-2 duration-200',
    toBottom: 'animate-out slide-out-to-bottom-2 duration-200',
    toLeft: 'animate-out slide-out-to-left-2 duration-200',
    toRight: 'animate-out slide-out-to-right-2 duration-200'
  },

  // Fade
  fade: {
    in: 'animate-in fade-in duration-200',
    out: 'animate-out fade-out duration-200'
  },

  // Scale
  scale: {
    in: 'animate-in zoom-in-95 duration-200',
    out: 'animate-out zoom-out-95 duration-200'
  },

  // Combinações comuns
  modal: 'animate-in fade-in-0 zoom-in-95 duration-200',
  drawer: 'animate-in slide-in-from-bottom-2 duration-300',
  toast: 'animate-in slide-in-from-top-2 fade-in-0 duration-200',
  button: 'transition-all duration-150 ease-out',
  card: 'transition-all duration-200 ease-out hover:scale-[1.02]',
  loading: 'animate-pulse'
};

// Hook para animações programáticas
export const useAnimation = () => {
  const animate = (element: HTMLElement, animation: string, duration = 200) => {
    return new Promise<void>((resolve) => {
      element.style.animation = animation;
      element.style.animationDuration = `${duration}ms`;
      
      const handleAnimationEnd = () => {
        element.removeEventListener('animationend', handleAnimationEnd);
        element.style.animation = '';
        resolve();
      };
      
      element.addEventListener('animationend', handleAnimationEnd);
    });
  };

  const vibrate = (pattern: number | number[] = 100) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  return { animate, vibrate };
};