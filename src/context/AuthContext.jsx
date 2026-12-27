import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { authService } from '../services/api';

const TOKEN_KEY = 'tp_token';
const USER_KEY = 'tp_user';
const POINTS_KEY = 'tp_points';
const BIO_PREFIX = 'tp_bio_';

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadStoredPoints() {
  try {
    const raw = localStorage.getItem(POINTS_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 50;
  } catch {
    return 50;
  }
}

function loadStoredBio(userId) {
  if (!userId) return '';
  try {
    return localStorage.getItem(`${BIO_PREFIX}${userId}`) || '';
  } catch {
    return '';
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => loadStoredUser());
  const [points, setPoints] = useState(() => loadStoredPoints());
  const [bio, setBio] = useState(() => loadStoredBio(loadStoredUser()?._id));
  const [loading, setLoading] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setBio('');
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    setBio(loadStoredBio(nextUser?._id));
  }, []);

  // Listen for 401 events dispatched by the Axios response interceptor
  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('tp:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('tp:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true);
      try {
        const data = await authService.login({ email, password });
        persistSession(data.token, data.user);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const signup = useCallback(
    async ({ username, email, password }) => {
      setLoading(true);
      try {
        const data = await authService.signup({ username, email, password });
        persistSession(data.token, data.user);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const addPoints = useCallback((amount) => {
    setPoints((prev) => {
      const next = Math.max(0, prev + amount);
      try {
        localStorage.setItem(POINTS_KEY, String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const updateBio = useCallback(
    (nextBio) => {
      setBio(nextBio);
      if (!user?._id) return;
      try {
        localStorage.setItem(`${BIO_PREFIX}${user._id}`, nextBio);
      } catch {
        // Ignore storage error
      }
    },
    [user]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      points,
      bio,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      signup,
      logout: clearSession,
      addPoints,
      updateBio,
    }),
    [token, user, points, bio, loading, login, signup, clearSession, addPoints, updateBio]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}
