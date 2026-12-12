import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile, AuthState } from '../types/user';
import { authService } from '../services/auth.service';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, goal: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem('forgefit_token'),
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const initAuth = async () => {
      if (state.token) {
        try {
          const user = await authService.getCurrentUser();
          setState({
            user,
            token: state.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch {
          localStorage.removeItem('forgefit_token');
          setState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();
  }, [state.token]);

  const login = async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const { user, token } = await authService.login({ email, password });
      localStorage.setItem('forgefit_token', token);
      setState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed';
      setState(prev => ({ ...prev, isLoading: false, error: errorMsg }));
      throw err;
    }
  };

  const register = async (fullName: string, email: string, password: string, goal: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const { user, token } = await authService.register({ fullName, email, password, goal });
      localStorage.setItem('forgefit_token', token);
      setState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Registration failed';
      setState(prev => ({ ...prev, isLoading: false, error: errorMsg }));
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('forgefit_token');
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
