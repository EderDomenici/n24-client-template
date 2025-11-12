import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSalesChartData } from '../../../hooks/useSalesChartData';
import { Skeleton } from '@/components/ui/skeleton';

const SalesChart: React.FC = () => {
  const { data, isLoading, error } = useSalesChartData();

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="text-center">
          <div className="text-destructive text-sm font-medium mb-1">
            Erro ao carregar dados do gráfico
          </div>
          <div className="text-muted-foreground text-xs">
            Verifique sua conexão
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid 
            strokeDasharray="3 3" 
            className="opacity-30"
            stroke="hsl(var(--border))"
          />
          <XAxis 
            dataKey="name" 
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <YAxis 
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--popover-foreground))',
              fontSize: '12px'
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Legend 
            wrapperStyle={{ 
              fontSize: '12px', 
              color: 'hsl(var(--muted-foreground))' 
            }}
          />
          <Bar 
            dataKey="sales" 
            fill="hsl(var(--primary))"
            radius={[4, 4, 0, 0]}
            name="Vendas (R$)"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalesChart;
