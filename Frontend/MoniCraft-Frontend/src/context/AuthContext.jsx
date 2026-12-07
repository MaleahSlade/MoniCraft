import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, loginUser, registerUser } from '../api/usersApi';
import { getToken, setToken, removeToken } from '../utils/token';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If a token exists, we're "loading" until the backend confirms who it belongs to
  const [loading, setLoading] = useState(Boolean(getToken()));

  // On page load: do we already have a token? Ask the backend who it is.
  useEffect(() => {
    if (!getToken()) return;
    getMe()
      .then(setUser)
      .catch(() => removeToken()) // bad or expired token -> throw it away
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const { token, user } = await loginUser(credentials);
    setToken(token);
    setUser(user);
    return user;
  };

  const register = async (details) => {
    const { token, user } = await registerUser(details);
    setToken(token);
    setUser(user);
    return user;
  };

  // Used later for GitHub login, where the token arrives in the URL
  const loginWithToken = async (token) => {
    setToken(token);
    const me = await getMe();
    setUser(me);
    return me;
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isLoggedIn: Boolean(user),
    isOwner: user?.classification === 'Site Owner',
    login,
    register,
    loginWithToken,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// A shortcut so components can write: const { user } = useAuth();
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}