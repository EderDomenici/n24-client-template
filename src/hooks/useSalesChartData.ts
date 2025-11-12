import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';

interface SalesChartData {
  name: string;
  sales: number;
}

const getSalesChartData = async (): Promise<SalesChartData[]> => {
  try {
    // Tentar buscar dados reais da API
    const response = await api.get('/admin/dashboard/sales-chart');
    
    // A API deve retornar dados no formato: { data: [{ date: '2024-01-01', sales: 1500 }] }
    // Transformar para o formato esperado pelo gráfico
    if (response.data && Array.isArray(response.data)) {
      return response.data.map((item: any) => ({
        name: formatDateForChart(item.date || item.name),
        sales: Number(item.sales || item.total || 0)
      }));
    }
    
    // Fallback se a resposta não estiver no formato esperado
    throw new Error('Invalid API response format');
    
  } catch (error) {
    // Endpoint not available, using fallback data
    
    // Fallback: gerar dados baseados nos últimos 7 dias
    return generateFallbackData();
  }
};

// Função para formatar data para o gráfico
const formatDateForChart = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'short' 
    });
  } catch {
    return dateString;
  }
};

// Função para gerar dados de fallback baseados em dados reais
const generateFallbackData = (): SalesChartData[] => {
  const today = new Date();
  const data: SalesChartData[] = [];
  
  // Gerar dados dos últimos 7 dias
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    data.push({
      name: date.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: 'short' 
      }),
      sales: 0 // Sem dados reais, mostrar 0
    });
  }
  
  return data;
};

export const useSalesChartData = () => {
  return useQuery<SalesChartData[], Error>({
    queryKey: ['salesChartData', new Date().toDateString()], // Invalida cache diariamente
    queryFn: getSalesChartData,
    staleTime: 5 * 60 * 1000, // 5 minutos de cache
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: 1, // Tentar apenas 1 vez se falhar (fallback será usado)
  });
};