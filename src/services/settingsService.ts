import api from '@/lib/axios';

const BASE_URL = '/admin/settings';

interface SettingsResponse {
  [key: string]: string; // A API retorna um objeto de pares chave-valor
}

const settingsService = {
  getSettings: async (): Promise<SettingsResponse> => {
    const response = await api.get<SettingsResponse>(BASE_URL);
    return response.data;
  },

  updateSettings: async (settings: SettingsResponse): Promise<SettingsResponse> => {
    const response = await api.put<SettingsResponse>(BASE_URL, settings);
    return response.data;
  },
};

export default settingsService;
