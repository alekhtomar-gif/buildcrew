import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { TOKEN_STORAGE_KEY, getApiErrorMessage } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authActionLoading, setAuthActionLoading] = useState(false);

  const loadCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async ({ email, password }) => {
    setAuthActionLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      return data.user;
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Login failed'));
      throw err;
    } finally {
      setAuthActionLoading(false);
    }
  };

  const register = async (payload) => {
    setAuthActionLoading(true);
    try {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setUser(data.user);
      toast.success(`Welcome to BuildCrew, ${data.user.name}!`);
      return data.user;
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Registration failed'));
      throw err;
    } finally {
      setAuthActionLoading(false);
    }
  };

  const demoLogin = async (role) => {
    const credentials =
      role === 'creator'
        ? { email: 'creator@college.edu', password: '123456' }
        : { email: 'student@college.edu', password: '123456' };
    return login(credentials);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    toast.success('Signed out successfully');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authActionLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        demoLogin,
        logout,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
