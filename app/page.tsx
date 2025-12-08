'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthProvider';
import { useEffect, useState } from 'react';
import { 
  FiPlay, 
  FiUsers, 
  FiTrendingUp, 
  FiStar, 
  FiTarget,
  FiZap,
  FiAward,
  FiMessageCircle,
  FiBarChart,
  FiHeart,
  FiShield,
  FiSmartphone
} from 'react-icons/fi';

export default function HomePage() {
  const { user, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Show landing page during SSR and initial load to prevent hydration mismatch
  if (!mounted || loading) {
    return <LandingPage />;
  }

  // Show dashboard redirect only after client-side hydration
  if (user) {
    return <UserDashboard user={user} />;
  }

  // Show landing page for non-authenticated users
  return <LandingPage />;
}

function UserDashboard({ user }: { user: any }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark">
      <div className="text-center animate-fade-in">
        <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-12 rounded-3xl border border-gymGray-600/30 shadow-2xl max-w-2xl mx-4 hover:shadow-lime-500/10 transition-all duration-500">
          <div className="w-20 h-20 bg-gradient-to-r from-lime-400 to-lime-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-lime-500/25 animate-pulse">
            <FiZap className="w-10 h-10 text-black" />
          </div>
          <h1 className="text-5xl font-black mb-4 bg-gradient-to-r from-lime-400 via-lime-300 to-lime-500 bg-clip-text text-transparent">
            Bem-vindo de volta!
          </h1>
          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            Olá, <span className="text-lime-400 font-bold">{user.email}</span>! 
            <br />Pronto para continuar sua jornada fitness?
          </p>
          <Link 
            href={user.role === 'teacher' ? '/teacher' : '/student'}
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-lime-500 to-lime-600 hover:from-lime-600 hover:to-lime-700 text-black font-bold rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40 gap-2 text-lg"
          >
            <FiPlay className="w-5 h-5" />
            Entrar no {user.role === 'teacher' ? 'Dashboard' : 'Meu Treino'}
          </Link>
        </div>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark">
      {/* Navigation */}
      <nav className="bg-gymGray-800/90 backdrop-blur-lg border-b border-gymGray-600/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-lime-400 to-lime-600 rounded-xl flex items-center justify-center">
                <FiZap className="w-6 h-6 text-black font-bold" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-lime-400 to-lime-500 bg-clip-text text-transparent">
                FitCoach Pro
              </span>
            </div>
            
            <div className="flex space-x-4">
              <Link 
                href="/login" 
                className="text-gray-300 hover:text-lime-400 px-4 py-2 rounded-lg transition-colors duration-200"
              >
                Entrar
              </Link>
              <Link 
                href="/register" 
                className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-semibold px-6 py-2 rounded-lg hover:from-lime-400 hover:to-lime-500 transition-all duration-200 transform hover:scale-105"
              >
                Registrar
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-6xl md:text-7xl font-black mb-8 leading-tight">
              <span className="bg-gradient-to-r from-lime-400 via-lime-300 to-lime-500 bg-clip-text text-transparent">
                Fitness
              </span>
              <br />
              <span className="text-white">Inteligente</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
              A plataforma completa que conecta <span className="text-lime-400 font-semibold">professores</span> e <span className="text-lime-400 font-semibold">alunos</span> para uma experiência fitness revolucionária
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link 
                href="/register" 
                className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-8 py-4 rounded-2xl text-lg hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40 inline-flex items-center gap-3"
              >
                <FiPlay className="w-5 h-5" />
                Começar Agora
              </Link>
              
              <Link 
                href="/login" 
                className="border-2 border-lime-500 text-lime-400 font-bold px-8 py-4 rounded-2xl text-lg hover:bg-lime-500 hover:text-black transform hover:scale-105 transition-all duration-300 inline-flex items-center gap-3"
              >
                <FiUsers className="w-5 h-5" />
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            Por que escolher o <span className="text-lime-400">FitCoach Pro</span>?
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Uma solução completa para transformar a forma como você treina e ensina
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Para Professores */}
          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-lg p-8 rounded-3xl border border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 group">
            <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <FiUsers className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Para Professores</h3>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-center gap-3">
                <FiTarget className="w-5 h-5 text-blue-400" />
                Gerenciar alunos facilmente
              </li>
              <li className="flex items-center gap-3">
                <FiBarChart className="w-5 h-5 text-blue-400" />
                Criar treinos personalizados
              </li>
              <li className="flex items-center gap-3">
                <FiTrendingUp className="w-5 h-5 text-blue-400" />
                Acompanhar evolução
              </li>
              <li className="flex items-center gap-3">
                <FiMessageCircle className="w-5 h-5 text-blue-400" />
                Comunicação direta
              </li>
            </ul>
          </div>

          {/* Para Alunos */}
          <div className="bg-gradient-to-br from-lime-500/20 to-lime-600/20 backdrop-blur-lg p-8 rounded-3xl border border-lime-500/30 hover:border-lime-400/50 transition-all duration-300 group">
            <div className="w-16 h-16 bg-lime-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <FiHeart className="w-8 h-8 text-lime-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Para Alunos</h3>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-center gap-3">
                <FiStar className="w-5 h-5 text-lime-400" />
                Treinos personalizados
              </li>
              <li className="flex items-center gap-3">
                <FiBarChart className="w-5 h-5 text-lime-400" />
                Acompanhe seu progresso
              </li>
              <li className="flex items-center gap-3">
                <FiTarget className="w-5 h-5 text-lime-400" />
                Conquiste objetivos
              </li>
              <li className="flex items-center gap-3">
                <FiMessageCircle className="w-5 h-5 text-lime-400" />
                Suporte do professor
              </li>
            </ul>
          </div>

          {/* Tecnologia */}
          <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-lg p-8 rounded-3xl border border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 group md:col-span-2 lg:col-span-1">
            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <FiSmartphone className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Tecnologia Avançada</h3>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-center gap-3">
                <FiShield className="w-5 h-5 text-purple-400" />
                Dados seguros na nuvem
              </li>
              <li className="flex items-center gap-3">
                <FiSmartphone className="w-5 h-5 text-purple-400" />
                Acesso em qualquer lugar
              </li>
              <li className="flex items-center gap-3">
                <FiZap className="w-5 h-5 text-purple-400" />
                Interface intuitiva
              </li>
              <li className="flex items-center gap-3">
                <FiAward className="w-5 h-5 text-purple-400" />
                Sempre atualizado
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-lime-500/10 to-lime-600/10 backdrop-blur-lg border-y border-lime-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
              Pronto para transformar seus treinos?
            </h2>
            <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
              Junte-se a milhares de professores e alunos que já descobriram o futuro do fitness
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link 
                href="/register" 
                className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-10 py-5 rounded-2xl text-xl hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40 inline-flex items-center gap-3"
              >
                <FiZap className="w-6 h-6" />
                Criar Conta Gratuita
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gymGray-800/50 border-t border-gymGray-600/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-10 h-10 bg-gradient-to-r from-lime-400 to-lime-600 rounded-xl flex items-center justify-center">
                <FiZap className="w-6 h-6 text-black font-bold" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-lime-400 to-lime-500 bg-clip-text text-transparent">
                FitCoach Pro
              </span>
            </div>
            
            <div className="flex space-x-6 text-gray-400">
              <Link href="/login" className="hover:text-lime-400 transition-colors">
                Login
              </Link>
              <Link href="/register" className="hover:text-lime-400 transition-colors">
                Registro
              </Link>
              <span className="hover:text-lime-400 transition-colors">
                Suporte
              </span>
            </div>
          </div>
          
          <div className="border-t border-gymGray-600/30 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 FitCoach Pro. Todos os direitos reservados.</p>
            <p className="text-sm mt-2">Transformando o fitness com tecnologia.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}