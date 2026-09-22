import React, { createContext, useContext, useEffect, useState } from 'react';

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

  const logout = () => setUser(null);

  const resetDados = () => {
    logout();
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
      user, setUser,
      logout,
      resetDados
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);