'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FiCopy, FiUser, FiMail, FiLock, FiLogIn, FiHome, FiCheck, FiZap, FiStar, FiShield } from 'react-icons/fi';

export default function TestAccountsPage() {
  const [copiedField, setCopiedField] = useState<string>('');

  const contas = [
    {
      tipo: 'Professor Premium',
      email: 'professor@teste.com',
      senha: '123456',
      role: 'teacher',
      descricao: 'Acesso completo a recursos de professor',
      avatar: '👨‍🏫',
      cor: 'from-lime-500 to-lime-600',
      features: ['Criar treinos', 'Gerenciar alunos', 'Analytics avançados']
    },
    {
      tipo: 'Aluno Ativo',
      email: 'aluno@teste.com',
      senha: '123456',
      role: 'student',
      descricao: 'Experiência completa do aluno',
      avatar: '🏋️‍♂️',
      cor: 'from-blue-500 to-blue-600',
      features: ['Ver treinos', 'Acompanhar progresso', 'Chat com professor']
    },
    {
      tipo: 'Aluna Premium',
      email: 'aluna@teste.com',
      senha: '123456',
      role: 'student',
      descricao: 'Perfil feminino com histórico completo',
      avatar: '💪',
      cor: 'from-pink-500 to-pink-600',
      features: ['Treinos personalizados', 'Métricas detalhadas', 'Comunidade']
    },
    {
      tipo: 'Usuário Demo',
      email: 'teste@teste.com',
      senha: '123456',
      role: 'student',
      descricao: 'Conta geral para testes e demonstrações',
      avatar: '🎯',
      cor: 'from-purple-500 to-purple-600',
      features: ['Acesso básico', 'Funcionalidades essenciais', 'Modo exploração']
    }
  ];

  const copiarCredencial = async (texto: string, field: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiedField(field);
      toast.success('Copiado para a área de transferência!');
      setTimeout(() => setCopiedField(''), 2000);
    } catch (error) {
      toast.error('Erro ao copiar. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-lime-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-16">
          <Link href="/" className="inline-flex items-center space-x-3 group mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-lime-500 to-lime-600 rounded-xl flex items-center justify-center shadow-lg shadow-lime-500/25 group-hover:shadow-lime-500/40 transition-all duration-300">
              <span className="text-black font-black text-xl">F</span>
            </div>
            <span className="text-2xl font-black text-white">FitCoach Pro</span>
          </Link>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-lime-500/10 to-lime-600/10 backdrop-blur-sm border border-lime-500/20 rounded-2xl px-6 py-3 mb-6">
              <FiZap className="w-5 h-5 text-lime-400" />
              <span className="text-lime-400 font-bold">Modo Demo Ativo</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6">
              Contas de <span className="bg-gradient-to-r from-lime-400 to-lime-600 bg-clip-text text-transparent">Teste</span>
            </h1>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Explore todas as funcionalidades do FitCoach Pro usando nossas contas de demonstração pré-configuradas
            </p>
          </div>

          {/* Features Highlight */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <div className="flex items-center gap-2 bg-gymGray-800/50 backdrop-blur-sm rounded-full px-4 py-2 border border-gymGray-600/30">
              <FiShield className="w-4 h-4 text-lime-400" />
              <span className="text-sm text-gray-300">Sem cadastro necessário</span>
            </div>
            <div className="flex items-center gap-2 bg-gymGray-800/50 backdrop-blur-sm rounded-full px-4 py-2 border border-gymGray-600/30">
              <FiStar className="w-4 h-4 text-lime-400" />
              <span className="text-sm text-gray-300">Acesso completo</span>
            </div>
            <div className="flex items-center gap-2 bg-gymGray-800/50 backdrop-blur-sm rounded-full px-4 py-2 border border-gymGray-600/30">
              <FiZap className="w-4 h-4 text-lime-400" />
              <span className="text-sm text-gray-300">Dados pré-configurados</span>
            </div>
          </div>
        </div>

        {/* Accounts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-16">
          {contas.map((conta, index) => (
            <div key={index} className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg rounded-2xl border border-gymGray-600/30 shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-500 overflow-hidden group">
              {/* Card Header */}
              <div className={`bg-gradient-to-r ${conta.cor} p-6 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full transform translate-x-8 -translate-y-8"></div>
                <div className="relative z-10">
                  <div className="text-4xl mb-3">{conta.avatar}</div>
                  <h3 className="text-xl font-black text-white mb-1">{conta.tipo}</h3>
                  <p className="text-white/80 text-sm">{conta.descricao}</p>
                </div>
              </div>

              {/* Features */}
              <div className="p-6 pb-4">
                <div className="mb-6">
                  <h4 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
                    <FiStar className="w-4 h-4" />
                    Funcionalidades
                  </h4>
                  <ul className="space-y-2">
                    {conta.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-400">
                        <div className="w-1.5 h-1.5 bg-lime-400 rounded-full"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Credentials */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">
                      Email
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gymGray-900/50 border border-gymGray-600/50 rounded-lg px-3 py-2.5 flex items-center gap-2">
                        <FiMail className="w-4 h-4 text-gray-400" />
                        <code className="text-lime-400 font-mono text-sm flex-1 truncate">
                          {conta.email}
                        </code>
                      </div>
                      <button
                        onClick={() => copiarCredencial(conta.email, `email-${index}`)}
                        className="p-2.5 bg-gymGray-700 hover:bg-gymGray-600 rounded-lg border border-gymGray-600 transition-all duration-200 group"
                      >
                        {copiedField === `email-${index}` ? (
                          <FiCheck className="w-4 h-4 text-lime-400" />
                        ) : (
                          <FiCopy className="w-4 h-4 text-gray-400 group-hover:text-white" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">
                      Senha
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gymGray-900/50 border border-gymGray-600/50 rounded-lg px-3 py-2.5 flex items-center gap-2">
                        <FiLock className="w-4 h-4 text-gray-400" />
                        <code className="text-lime-400 font-mono text-sm">
                          {conta.senha}
                        </code>
                      </div>
                      <button
                        onClick={() => copiarCredencial(conta.senha, `senha-${index}`)}
                        className="p-2.5 bg-gymGray-700 hover:bg-gymGray-600 rounded-lg border border-gymGray-600 transition-all duration-200 group"
                      >
                        {copiedField === `senha-${index}` ? (
                          <FiCheck className="w-4 h-4 text-lime-400" />
                        ) : (
                          <FiCopy className="w-4 h-4 text-gray-400 group-hover:text-white" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Login Button */}
              <div className="p-6 pt-0">
                <Link
                  href="/login"
                  className={`w-full bg-gradient-to-r ${conta.cor} text-white font-bold py-3 px-4 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group`}
                >
                  <FiLogIn className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                  Fazer Login
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Instructions */}
        <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg rounded-2xl border border-gymGray-600/30 shadow-2xl p-8 mb-12">
          <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-lime-500 to-lime-600 rounded-lg flex items-center justify-center">
              <FiZap className="w-4 h-4 text-black" />
            </div>
            Como usar as contas de teste
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-bold text-sm">1</span>
              </div>
              <div>
                <h3 className="text-white font-bold mb-2">Escolha uma conta</h3>
                <p className="text-gray-300 text-sm">Selecione o tipo de usuário que deseja testar (professor ou aluno)</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-bold text-sm">2</span>
              </div>
              <div>
                <h3 className="text-white font-bold mb-2">Copie as credenciais</h3>
                <p className="text-gray-300 text-sm">Use os botões de copiar para obter email e senha rapidamente</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-gradient-to-r from-lime-500 to-lime-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-black font-bold text-sm">3</span>
              </div>
              <div>
                <h3 className="text-white font-bold mb-2">Faça login</h3>
                <p className="text-gray-300 text-sm">Acesse a plataforma e explore todas as funcionalidades</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-3 bg-gymGray-800/50 backdrop-blur-sm text-white font-medium px-6 py-3 rounded-xl border border-gymGray-600/30 hover:bg-gymGray-700/50 hover:border-gymGray-500/30 transition-all duration-300 group"
          >
            <FiHome className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-200" />
            Voltar para a página inicial
          </Link>
        </div>
      </div>
    </div>
  );
}