import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Preferences } from '@capacitor/preferences';

/**
 * AuthContext demonstrates key React concepts:
 * 1. Context API Pattern - Centralized state management for authentication
 * 2. Custom Hooks Pattern - useAuth hook for component consumption
 * 3. Provider Pattern - AuthProvider wraps app components
 * 4. State Management - Local state with persistence
 * 5. Effect Hook - Side effects for data persistence
 * 6. Callback Hook - Memoized functions for performance
 */

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: {
    notifications: boolean;
    theme: 'light' | 'dark' | 'auto';
    language: string;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Effect Hook - Load user data on app start
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const { value } = await Preferences.get({ key: 'user' });
        if (value) {
          setUser(JSON.parse(value));
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadUserData();
  }, []);

  // Callback Hook - Memoized login function
  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock authentication logic
      if (email && password) {
        const userData: User = {
          id: Date.now().toString(),
          name: email.split('@')[0],
          email,
          preferences: {
            notifications: true,
            theme: 'auto',
            language: 'es'
          }
        };
        
        await Preferences.set({ key: 'user', value: JSON.stringify(userData) });
        setUser(userData);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await Preferences.remove({ key: 'user' });
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  const updateUser = useCallback(async (userData: Partial<User>): Promise<void> => {
    if (!user) return;
    
    const updatedUser = { ...user, ...userData };
    await Preferences.set({ key: 'user', value: JSON.stringify(updatedUser) });
    setUser(updatedUser);
  }, [user]);

  const register = useCallback(async (userData: Omit<User, 'id'> & { password: string }): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newUser: User = {
        ...userData,
        id: Date.now().toString()
      };
      
      // Remove password from stored data
      const { password, ...userWithoutPassword } = userData;
      await Preferences.set({ key: 'user', value: JSON.stringify(newUser) });
      setUser(newUser);
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    updateUser,
    register
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom Hook Pattern - Encapsulates context consumption logic
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
