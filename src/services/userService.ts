import api from '@/lib/axios';
import { User } from '@/types';

const BASE_URL = '/admin/users'; // Corrigido para /admin/users

const userService = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get<{ data: User[]; meta: { total: number; page: number; limit: number } }>(BASE_URL);
    return response.data.data; // Retornar apenas o array de usuários
  },

  getUserById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`${BASE_URL}/${id}`);
    return response.data;
  },

  createUser: async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> => {
    const response = await api.post<User>(BASE_URL, userData);
    return response.data;
  },

  updateUser: async (id: number, userData: Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>): Promise<User> => {
    const response = await api.put<User>(`${BASE_URL}/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`${BASE_URL}/${id}`);
  },
};

export default userService;
