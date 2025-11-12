import React from 'react';
import { cn } from '@/lib/utils';

interface CheckoutProgressProps {
  currentStep: 1 | 2 | 3;
  className?: string;
}

const CheckoutProgress = ({ currentStep, className }: CheckoutProgressProps) => {
  const steps = [
    { number: 1, label: 'Carrinho', short: 'Cart' },
    { number: 2, label: 'Entrega', short: 'Dados' },  
    { number: 3, label: 'Revisão', short: 'Final' }
  ];

  return (
    <div className={cn('w-full py-2', className)}>
      {/* Versão compacta para telas pequenas */}
      <div className="flex items-center justify-center px-4">
        <div className="flex items-center gap-2 max-w-[280px] w-full">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              {/* Step */}
              <div className="flex flex-col items-center flex-1 min-w-0">
                <div className={cn(
                  'flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold mb-1',
                  step.number <= currentStep
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}>
                  {step.number}
                </div>
                
                <span className={cn(
                  'text-xs font-medium text-center truncate w-full',
                  step.number <= currentStep
                    ? 'text-primary'
                    : 'text-muted-foreground'
                )}>
                  {step.short}
                </span>
              </div>
              
              {/* Connector */}
              {index < steps.length - 1 && (
                <div className="flex items-center pb-4">
                  <div className={cn(
                    'h-0.5 w-6',
                    step.number < currentStep
                      ? 'bg-primary'
                      : 'bg-muted'
                  )} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CheckoutProgress;