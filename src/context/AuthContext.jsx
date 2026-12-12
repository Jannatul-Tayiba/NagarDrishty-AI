import { createContext, useContext, useState } from 'react';
import { loginUser, registerUser, googleLogin } from '../api/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nd_user'));
    } catch {
      return null;
    }
  });

  function persist({ token, user }) {
    localStorage.setItem('nd_token', token);
    localStorage.setItem('nd_user', JSON.stringify(user));
    setUser(user);
  }

  async function login(credentials) {
    persist(await loginUser(credentials));
  }
  async function register(details) {
    persist(await registerUser(details));
  }
  async function googleSignIn(credential) {
    persist(await googleLogin(credential));
  }
  function logout() {
    localStorage.removeItem('nd_token');
    localStorage.removeItem('nd_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, googleSignIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}