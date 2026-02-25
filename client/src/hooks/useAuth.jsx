import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
  withCredentials: true,
});

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchMe() {
      try {
        const res = await api.get('/api/me');
        if (!cancelled) {
          setUser(res.data.user);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    fetchMe();
    return () => {
      cancelled = true;
    };
  }, []);

  const loginWithGitHub = useCallback(() => {
    window.location.href = '/auth/github';
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      window.location.reload();
    }
  }, []);

  return { user, loading, loginWithGitHub, logout, api };
}

