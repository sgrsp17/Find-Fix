import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export function useRequireAuth() {
  const { isAuthenticated, isLoading, user, token, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated]);

  return { isAuthenticated, isLoading, user, token, logout };
}
