import { createContext, useContext, useState } from 'react';
import api from '../service/api';

const AuthContext = createContext(null);

const leerUsuario = () => {
  if (!localStorage.getItem('token')) return null;
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

const mensajeError = (error, porDefecto) => {
  const data = error.response?.data;
  if (data?.error) return data.error;
  if (data && typeof data === 'object') return Object.values(data).join(' ');
  return porDefecto;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(leerUsuario);

  const guardarSesion = (data) => {
    const usuario = { nombre: data.nombre, email: data.email, rol: data.rol };
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(usuario));
    setUser(usuario);
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/api/v1/auth/login', { email, password });
      guardarSesion(response.data);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: mensajeError(error, 'No se pudo iniciar sesión.') };
    }
  };

  const register = async ({ name, email, password }) => {
    try {
      const response = await api.post('/api/v1/auth/register', { nombre: name, email, password });
      guardarSesion(response.data);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: mensajeError(error, 'No se pudo crear la cuenta.') };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAdmin: user?.rol === 'ADMIN',
        isVendedor: user?.rol === 'VENDEDOR',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);