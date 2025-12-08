'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthProvider';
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

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400/30 border-t-lime-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  if (user) {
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
              className="inline-flex items-center gap-3 bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-8 py-4 rounded-xl text-lg hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25"
            >
              <FiTarget className="w-6 h-6" />
              Ir para Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark overflow-x-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-lime-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 container mx-auto px-6 py-8">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-gradient-to-r from-lime-500 to-lime-600 rounded-xl flex items-center justify-center shadow-lg shadow-lime-500/25 group-hover:shadow-lime-500/40 transition-all duration-300">
              <span className="text-black font-black text-xl">F</span>
            </div>
            <span className="text-3xl font-black text-white">FitCoach Pro</span>
          </div>
          
          <div className="flex items-center space-x-6">
            <Link 
              href="/login" 
              className="text-gray-300 hover:text-white font-medium px-4 py-2 rounded-lg hover:bg-gymGray-800/50 transition-all duration-300"
            >
              Entrar
            </Link>
            <Link 
              href="/register" 
              className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-6 py-3 rounded-xl hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25"
            >
              Cadastrar
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-6 py-20 text-center">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-black text-white mb-8 leading-tight">
            Transforme seu
            <br />
            <span className="bg-gradient-to-r from-lime-400 via-lime-300 to-lime-500 bg-clip-text text-transparent animate-pulse">
              Treino Digital
            </span>
          </h1>
          
          <p className="text-2xl text-gray-300 mb-16 max-w-3xl mx-auto leading-relaxed">
            A plataforma revolucionária que conecta professores e alunos, 
            oferecendo <span className="text-lime-400 font-bold">treinos personalizados</span>, 
            acompanhamento em tempo real e <span className="text-lime-400 font-bold">resultados extraordinários</span>.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-20">
            <Link 
              href="/register" 
              className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-10 py-5 rounded-xl text-xl hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25 flex items-center gap-3"
            >
              <FiPlay className="w-6 h-6" />
              Começar Agora
            </Link>
            
            <Link 
              href="/contas-teste" 
              className="bg-gymGray-800/90 backdrop-blur-sm text-white font-bold px-10 py-5 rounded-xl text-xl border border-gymGray-600 hover:bg-gymGray-700/90 hover:border-gymGray-500 transition-all duration-300 flex items-center gap-3"
            >
              <FiZap className="w-6 h-6" />
              Testar Demo
            </Link>
          </div>

          {/* Enhanced Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-lime-500 to-lime-600 rounded-2xl flex items-center justify-center shadow-lg shadow-lime-500/25 group-hover:shadow-lime-500/40 transition-all duration-300">
                  <FiUsers className="w-8 h-8 text-black" />
                </div>
              </div>
              <div className="text-4xl font-black text-white mb-2">500+</div>
              <p className="text-gray-400 text-lg">Professores Ativos</p>
            </div>
            
            <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-all duration-300">
                  <FiTrendingUp className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="text-4xl font-black text-white mb-2">2.5k+</div>
              <p className="text-gray-400 text-lg">Alunos Engajados</p>
            </div>
            
            <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-500/25 group-hover:shadow-pink-500/40 transition-all duration-300">
                  <FiStar className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="text-4xl font-black text-white mb-2">4.9</div>
              <p className="text-gray-400 text-lg">Avaliação Média</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 container mx-auto px-6 py-32">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black text-white mb-6">
            Recursos <span className="bg-gradient-to-r from-lime-400 to-lime-600 bg-clip-text text-transparent">Revolucionários</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Descubra as ferramentas que fazem a diferença na sua jornada fitness
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-16 h-16 bg-gradient-to-r from-lime-500 to-lime-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-lime-500/25 group-hover:shadow-lime-500/40 transition-all duration-300">
              <FiUsers className="w-8 h-8 text-black" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Gestão Inteligente</h3>
            <p className="text-gray-300 leading-relaxed">
              Organize e acompanhe o progresso de todos os seus alunos com IA integrada e dashboards avançados.
            </p>
          </div>

          <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-all duration-300">
              <FiTarget className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Treinos Personalizados</h3>
            <p className="text-gray-300 leading-relaxed">
              Crie treinos sob medida com exercícios específicos, progressões automáticas e adaptações em tempo real.
            </p>
          </div>

          <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-pink-500/25 group-hover:shadow-pink-500/40 transition-all duration-300">
              <FiBarChart className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Analytics Avançados</h3>
            <p className="text-gray-300 leading-relaxed">
              Monitore performance, evolução e métricas detalhadas com gráficos interativos e insights preditivos.
            </p>
          </div>

          <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-16 h-16 bg-gradient-to-r from-lime-500 to-lime-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-lime-500/25 group-hover:shadow-lime-500/40 transition-all duration-300">
              <FiMessageCircle className="w-8 h-8 text-black" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Chat em Tempo Real</h3>
            <p className="text-gray-300 leading-relaxed">
              Comunicação instantânea entre professor e aluno com notificações push e histórico completo.
            </p>
          </div>

          <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-lime-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-all duration-300">
              <FiSmartphone className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">App Mobile</h3>
            <p className="text-gray-300 leading-relaxed">
              Acesse tudo pelo celular com sincronização instantânea e modo offline para treinos sem internet.
            </p>
          </div>

          <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg p-8 rounded-2xl border border-gymGray-600/30 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-lime-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-pink-500/25 group-hover:shadow-pink-500/40 transition-all duration-300">
              <FiShield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Segurança Total</h3>
            <p className="text-gray-300 leading-relaxed">
              Dados protegidos com criptografia de ponta, backup automático e conformidade com LGPD.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 container mx-auto px-6 py-32">
        <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg max-w-5xl mx-auto p-12 rounded-3xl border border-gymGray-600/30 shadow-2xl text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-lime-400 to-lime-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-lime-500/25 animate-pulse">
            <FiHeart className="w-12 h-12 text-black" />
          </div>
          <h2 className="text-5xl font-black text-white mb-6">
            Pronto para <span className="bg-gradient-to-r from-lime-400 to-lime-600 bg-clip-text text-transparent">Revolucionar</span> seus Treinos?
          </h2>
          <p className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Junte-se a milhares de professores e alunos que já transformaram 
            suas rotinas de exercícios com nossa plataforma.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link 
              href="/register" 
              className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-12 py-6 rounded-xl text-xl hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-lime-500/25 flex items-center gap-3 justify-center"
            >
              <FiZap className="w-6 h-6" />
              Começar Gratuitamente
            </Link>
            <Link 
              href="/contas-teste" 
              className="bg-gymGray-800/90 backdrop-blur-sm text-white font-bold px-12 py-6 rounded-xl text-xl border border-gymGray-600 hover:bg-gymGray-700/90 hover:border-gymGray-500 transition-all duration-300 flex items-center gap-3 justify-center"
            >
              <FiPlay className="w-6 h-6" />
              Ver Demo Agora
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gymGray-600/30 bg-gymGray-900/80 backdrop-blur-md py-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-6 md:mb-0">
              <div className="w-12 h-12 bg-gradient-to-r from-lime-500 to-lime-600 rounded-xl flex items-center justify-center shadow-lg shadow-lime-500/25">
                <span className="text-black font-black text-xl">F</span>
              </div>
              <div>
                <span className="text-2xl font-black text-white block">FitCoach Pro</span>
                <span className="text-sm text-gray-400">Transformando vidas através do fitness digital</span>
              </div>
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-gray-400 mb-2">
                Desenvolvido com <span className="text-red-400">❤</span> para a comunidade fitness
              </p>
              <p className="text-sm text-gray-500">
                © 2024 FitCoach Pro. Todos os direitos reservados.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
