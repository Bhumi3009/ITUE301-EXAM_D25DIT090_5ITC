import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// keep login across page refresh
const saved = () => {
  try {
    return JSON.parse(localStorage.getItem('sp_auth')) || { customer: null, token: null, role: null };
  } catch (e) {
    return { customer: null, token: null, role: null };
  }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(saved);

  const login = (customer, token) => {
    const next = { customer, token, role: customer.role };
    setAuth(next);
    localStorage.setItem('sp_auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem('sp_auth');
  };

  return (
    <AuthContext.Provider value={{ customer: auth.customer, token: auth.token, role: auth.role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
