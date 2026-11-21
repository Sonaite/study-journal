import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const usuarioSalvo = sessionStorage.getItem('user_session');
      return usuarioSalvo ? JSON.parse(usuarioSalvo) : null;
    } catch {
      return null;
    }
  });

  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState(null);

  useEffect(() => {
    let active = true;

    authService.sessao()
      .then((usuario) => {
        if (active) {
          setSessionError(null);
          setUser(usuario);
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          setUser(null);
          return;
        }
        console.error('Não foi possível validar a sessão:', error);
        setSessionError(error.message);
        setUser(null);
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    await authService.logout();
    setSessionError(null);
    setUser(null);
  };

  const updateUser = (nextUser) => {
    setSessionError(null);
    setUser(nextUser);
  };

  const resetDados = async () => {
    await logout();
  };

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('user_session', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('user_session');
    }
  }, [user]);

  return (
    <AppContext.Provider value={{
      user, setUser: updateUser,
      sessionLoading,
      sessionError,
      logout,
      resetDados
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);