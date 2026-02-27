import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function init() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session || null);
      setUser(data.session?.user || null);
      try {
        localStorage.setItem('optaria_access_token', data.session?.access_token || '');
      } catch {}
      setLoading(false);
    }

    init();

    if (!supabase) return () => {};

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user || null);
      try {
        localStorage.setItem('optaria_access_token', newSession?.access_token || '');
      } catch {}
      setLoading(false);
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  const api = useMemo(() => {
    return {
      session,
      user,
      loading,
      async signInWithPassword({ email, password }) {
        if (!supabase) throw new Error('Supabase no configurado');
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        try {
          localStorage.setItem('optaria_access_token', data.session?.access_token || '');
        } catch {}
        return data;
      },
      async signUp({ email, password }) {
        if (!supabase) throw new Error('Supabase no configurado');
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });
        if (error) throw error;
        try {
          localStorage.setItem('optaria_access_token', data.session?.access_token || '');
        } catch {}
        return data;
      },
      async signOut() {
        try {
          localStorage.removeItem('optaria_access_token');
        } catch {}
        if (!supabase) return;
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },
    };
  }, [session, user, loading]);

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
