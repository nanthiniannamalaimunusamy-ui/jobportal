import { createContext, useContext } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import { toast } from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.me,
    retry: false,
    staleTime: 60 * 1000
  });

  const logout = async () => {
    await authApi.logout();
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    toast.success('Logged out');
  };

  return (
    <AuthContext.Provider
      value={{
        user: meQuery.data?.data || null,
        isAuthenticated: Boolean(meQuery.data?.data),
        isLoading: meQuery.isLoading,
        refetchUser: meQuery.refetch,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
