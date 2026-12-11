import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const signin = async (credentials) => {
    setLoading(true);
    setErrors([]);
    try {
      const res = await api.post('/auth/login', credentials);
      const userData = {
        id: res.data.id,
        nombre: res.data.nombre,
        email: res.data.email,
        rol: res.data.rol,
      };
      setUser(userData);
      setToken(res.data.token);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', res.data.token);
      return true;
    } catch (error) {
      const msg = error.response?.data?.message;
      setErrors(Array.isArray(msg) ? msg : [msg || 'Error al iniciar sesión']);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Continuar limpieza local aunque el token haya expirado
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        errors,
        setErrors,
        loading,
        signin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};