import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ message: string }>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('super_admin_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp > Date.now() / 1000) {
          setUser({
            id: payload.id,
            email: payload.email || '',
            name: payload.username || payload.email || '',
            role: payload.role,
          });
        } else {
          localStorage.removeItem('super_admin_token');
        }
      } catch (error) {
        localStorage.removeItem('super_admin_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login(email, password);
      
      // Check if the response indicates failure
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Login failed');
      }
      
      const { token, superAdmin, message } = response.data;
    
      localStorage.setItem('super_admin_token', token);
      setUser({
        id: superAdmin.id,
        email: superAdmin.email,
        name: superAdmin.username,
        role: 'super_admin',
      });
      return { message: message || 'Login successful' };
    } catch (error: any) {
      // Handle different error scenarios
      if (error.response?.data?.success === false) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('super_admin_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};