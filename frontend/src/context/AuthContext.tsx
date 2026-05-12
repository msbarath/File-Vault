import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/client';

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  fileCount?: number;
  totalSize?: number;
  folderCount?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>(null!);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await api.get<User>('/auth/profile');
      setUser(data);
    } catch {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
    }
  }, []);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      refreshProfile().finally(() => setLoading(false));
    } else {
      delete api.defaults.headers.common['Authorization'];
      setLoading(false);
    }
  }, [token, refreshProfile]);

  // Listen to SSE to keep profile stats live
  const sseAbortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!token) return;
    let active = true;
    const connect = async () => {
      while (active) {
        sseAbortRef.current = new AbortController();
        try {
          const url = `${import.meta.env.VITE_API_URL || '/api'}/files/events`;
          const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: sseAbortRef.current.signal });
          if (!res.ok || !res.body) { await new Promise((r) => setTimeout(r, 3000)); continue; }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buf = '';
          while (active) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            const chunks = buf.split('\n\n');
            buf = chunks.pop() ?? '';
            for (const chunk of chunks) {
              if (chunk.startsWith('event: file:') || chunk.startsWith('event: folder:')) {
                refreshProfile();
              }
            }
          }
        } catch (err: unknown) {
          if ((err as Error)?.name === 'AbortError') break;
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    };
    connect();
    return () => { active = false; sseAbortRef.current?.abort(); };
  }, [token, refreshProfile]);

  const login = async (email: string, password: string) => {
    const { data } = await api.post<{ token: string; refreshToken: string; user: User }>('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setToken(data.token);
    setUser(data.user);
  };

  const signup = async (name: string, email: string, password: string) => {
    const { data } = await api.post<{ token: string; refreshToken: string; user: User }>('/auth/signup', { name, email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    delete api.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
