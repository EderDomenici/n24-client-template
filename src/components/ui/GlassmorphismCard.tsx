import React from 'react';
import { cn } from '../../lib/utils'; // Importar cn para utilitários de classe

interface GlassmorphismCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'subtle' | 'strong';
}

const GlassmorphismCard: React.FC<GlassmorphismCardProps> = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        "backdrop-blur-md bg-white/10 border border-gray-700 shadow-lg rounded-lg",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassmorphismCard;
