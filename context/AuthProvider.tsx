"use client";
import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export type AppUser = {
  uid: string;
  email: string | null;
  role: 'teacher' | 'student';
  displayName?: string | null;
  photoURL?: string | null;
  name?: string | null;
};

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  role: 'teacher' | 'student';
};

type AuthContextType = {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AppUser>;
  register: (payload: RegisterPayload) => Promise<AppUser>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error('Auth context não inicializado');
  },
  register: async () => {
    throw new Error('Cadastro desativado');
  },
  logout: () => {}
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sessão existente no Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user);
      } else {
        setLoading(false);
      }
    });

    // Escutar mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserProfile(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (authUser: SupabaseUser) => {
    try {
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error) {
        console.error('Erro ao carregar perfil:', error);
        setLoading(false);
        return;
      }

      const appUser: AppUser = {
        uid: profile.id,
        email: profile.email,
        role: profile.role as 'teacher' | 'student',
        displayName: profile.name,
        name: profile.name,
        photoURL: null
      };

      setUser(appUser);
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<AppUser> => {
    setLoading(true);
    
    try {
      console.log('🔐 Tentando login com:', email);
      
      // 🔥 MODO LOCAL - Bypass temporário enquanto Supabase está fora
      const isDev = process.env.NODE_ENV === 'development';
      const localUsers = [
        { email: 'teste@teste.com', password: '123456', role: 'teacher' as const, name: 'Professor Teste' },
        { email: 'aluno@teste.com', password: '123456', role: 'student' as const, name: 'Aluno Teste' },
        { email: 'diego@razollifit.com', password: '123456', role: 'teacher' as const, name: 'Diego Razolli' },
      ];
      
      const localUser = localUsers.find(u => u.email === email && u.password === password);
      
      if (isDev && localUser) {
        console.log('✅ Login local bem-sucedido (modo offline)');
        const appUser: AppUser = {
          uid: `local-${localUser.role}-${Date.now()}`,
          email: localUser.email,
          role: localUser.role,
          displayName: localUser.name,
          name: localUser.name,
          photoURL: null
        };
        
        setUser(appUser);
        setLoading(false);
        return appUser;
      }
      
      // Tentar Supabase normalmente
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Erro no Supabase Auth:', error);
        setLoading(false);
        throw new Error('Email ou senha incorretos. Verifique suas credenciais.');
      }

      if (!data.user) {
        console.error('❌ Nenhum usuário retornado');
        setLoading(false);
        throw new Error('Erro ao fazer login. Tente novamente.');
      }

      console.log('✅ Auth sucesso, buscando perfil para ID:', data.user.id);

      // Carregar perfil do usuário
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) {
        console.error('❌ Erro ao buscar perfil:', profileError);
        setLoading(false);
        throw new Error('Perfil do usuário não encontrado. Entre em contato com o professor.');
      }

      if (!profile) {
        console.error('❌ Perfil vazio');
        setLoading(false);
        throw new Error('Perfil do usuário não encontrado.');
      }

      console.log('✅ Perfil encontrado:', { id: profile.id, role: profile.role, blocked: profile.is_blocked });

      // Verificar se aluno está bloqueado
      if (profile.role === 'student' && profile.is_blocked) {
        setLoading(false);
        await supabase.auth.signOut();
        throw new Error('Acesso bloqueado. Entre em contato com seu professor.');
      }

      const appUser: AppUser = {
        uid: profile.id,
        email: profile.email,
        role: profile.role as 'teacher' | 'student',
        displayName: profile.name,
        name: profile.name,
        photoURL: null
      };

      console.log('✅ Login completo:', appUser.role);
      setUser(appUser);
      setLoading(false);
      return appUser;
    } catch (error: any) {
      console.error('❌ Erro no processo de login:', error);
      setLoading(false);
      throw error;
    }
  };

  const register = async (_payload: RegisterPayload): Promise<AppUser> => {
    setLoading(false);
    throw new Error('Cadastro desativado. Entre em contato com o administrador.');
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
