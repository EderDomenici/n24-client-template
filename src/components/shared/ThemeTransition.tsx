import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeTransitionProps {
  isTransitioning: boolean;
  targetTheme: 'light' | 'dark';
  onTransitionComplete: () => void;
}

const ThemeTransition = ({ isTransitioning, targetTheme, onTransitionComplete }: ThemeTransitionProps) => {
  const [phase, setPhase] = useState<'idle' | 'fadeOut' | 'fadeIn'>('idle');

  useEffect(() => {
    if (isTransitioning) {
      setPhase('fadeOut');
      
      // Fase 1: Fade out (300ms)
      const fadeOutTimer = setTimeout(() => {
        onTransitionComplete();
        setPhase('fadeIn');
        
        // Fase 2: Fade in (300ms)
        const fadeInTimer = setTimeout(() => {
          setPhase('idle');
        }, 300);
        
        return () => clearTimeout(fadeInTimer);
      }, 300);
      
      return () => clearTimeout(fadeOutTimer);
    }
  }, [isTransitioning, onTransitionComplete]);

  if (phase === 'idle') return null;

  return (
    <div className={`
      fixed inset-0 z-[9999] pointer-events-none
      flex items-center justify-center
      transition-all duration-300 ease-in-out
      ${phase === 'fadeOut' 
        ? 'bg-background opacity-100' 
        : 'bg-background opacity-0'
      }
    `}>
      {/* Ícone animado no centro */}
      <div className={`
        relative p-6 rounded-full
        transition-all duration-500 ease-out
        ${phase === 'fadeOut' 
          ? 'scale-100 opacity-100' 
          : 'scale-150 opacity-0'
        }
        ${targetTheme === 'dark' 
          ? 'bg-gradient-to-br from-blue-500/20 to-purple-600/20 shadow-2xl shadow-blue-500/25' 
          : 'bg-gradient-to-br from-yellow-400/20 to-orange-500/20 shadow-2xl shadow-yellow-500/25'
        }
      `}>
        {targetTheme === 'dark' ? (
          <Moon className={`
            h-8 w-8 text-blue-400
            transition-all duration-700 ease-out
            ${phase === 'fadeOut' ? 'rotate-0 scale-100' : 'rotate-180 scale-125'}
          `} />
        ) : (
          <Sun className={`
            h-8 w-8 text-yellow-500
            transition-all duration-700 ease-out
            ${phase === 'fadeOut' ? 'rotate-0 scale-100' : 'rotate-180 scale-125'}
          `} />
        )}
        
        {/* Efeito de pulso */}
        <div className={`
          absolute inset-0 rounded-full
          transition-all duration-1000 ease-out
          ${phase === 'fadeOut' 
            ? 'scale-100 opacity-30' 
            : 'scale-200 opacity-0'
          }
          ${targetTheme === 'dark' 
            ? 'bg-blue-500/30' 
            : 'bg-yellow-500/30'
          }
        `} />
      </div>
      
      {/* Partículas decorativas */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`
              absolute w-1 h-1 rounded-full
              transition-all duration-1000 ease-out
              ${targetTheme === 'dark' ? 'bg-blue-400/60' : 'bg-yellow-500/60'}
              ${phase === 'fadeOut' 
                ? 'opacity-100 scale-100' 
                : 'opacity-0 scale-0'
              }
            `}
            style={{
              left: `${20 + i * 10}%`,
              top: `${30 + (i % 2) * 40}%`,
              animationDelay: `${i * 100}ms`,
              transform: phase === 'fadeOut' 
                ? `translate(${Math.sin(i) * 20}px, ${Math.cos(i) * 20}px)` 
                : `translate(${Math.sin(i) * 60}px, ${Math.cos(i) * 60}px)`
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ThemeTransition;