"use client";
import { ReactNode, createContext, useContext, useState } from 'react';

export type AppUser = {
  uid: string;
  email: string | null;
  role: 'teacher' | 'student';
  displayName?: string | null;
  photoURL?: string | null;
};

type AuthContextType = {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string, role: 'teacher' | 'student') => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
  login: async () => {},
  logout: () => {}
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string, role: 'teacher' | 'student') => {
    setLoading(true);
    
    // Contas de teste predefinidas
    const testAccounts = [
      { email: 'professor@teste.com', password: '123456', role: 'teacher', name: 'Prof. Carlos Silva' },
      { email: 'aluno@teste.com', password: '123456', role: 'student', name: 'João Santos' },
      { email: 'aluna@teste.com', password: '123456', role: 'student', name: 'Maria Oliveira' },
      { email: 'teste@teste.com', password: '123456', role: role, name: role === 'teacher' ? 'Prof. Demo' : 'Aluno Demo' }
    ];
    
    setTimeout(() => {
      const account = testAccounts.find(acc => acc.email === email && acc.password === password);
      
      if (account) {
        setUser({
          uid: 'demo-user-' + Date.now(),
          email: account.email,
          role: account.role as 'teacher' | 'student',
          displayName: account.name,
          photoURL: null
        });
      } else {
        // Se não encontrar conta específica, cria uma genérica
        setUser({
          uid: 'demo-user-' + Date.now(),
          email,
          role,
          displayName: role === 'teacher' ? 'Prof. Demo' : 'Aluno Demo',
          photoURL: null
        });
      }
      setLoading(false);
    }, 1000);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
