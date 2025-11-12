import { useQuery } from '@tanstack/react-query';
import userService from '@/services/userService';
import { User } from '@/types';

export const useAdminUsers = () => {
  const {
    data: users,
    isLoading,
    isError,
    refetch,
  } = useQuery<User[]> ({
    queryKey: ['adminUsers'],
    queryFn: userService.getUsers,
  });

  return { users, isLoading, isError, refetch };
};
