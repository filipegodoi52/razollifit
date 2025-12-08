'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthProvider';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn, FiZap, FiUser } from 'react-icons/fi';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  role: z.enum(['teacher', 'student'])
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login } = useAuth();
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { role: 'student' }
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      await login(data.email, data.password, data.role);
      toast.success('Login realizado com sucesso!');
      router.push(data.role === 'teacher' ? '/teacher' : '/student');
    } catch (error: any) {
      toast.error('Erro no login. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-lime-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-1000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-3 group mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-lime-500 to-lime-600 rounded-xl flex items-center justify-center shadow-lg shadow-lime-500/25 group-hover:shadow-lime-500/40 transition-all duration-300">
              <span className="text-black font-black text-xl">F</span>
            </div>
            <span className="text-2xl font-black text-white">FitCoach Pro</span>
          </Link>
          
          <h1 className="text-4xl font-black text-white mb-3">Bem-vindo de volta!</h1>
          <p className="text-gray-400 text-lg">Entre na sua conta para continuar</p>
        </div>

        {/* Login Form */}
        <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg rounded-2xl border border-gymGray-600/30 shadow-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  className="w-full bg-gymGray-800/50 border border-gymGray-600 rounded-xl pl-12 pr-4 py-4 text-white placeholder-gray-400 focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 focus:outline-none transition-all duration-300"
                  placeholder="seu@email.com"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">
                Senha
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full bg-gymGray-800/50 border border-gymGray-600 rounded-xl pl-12 pr-12 py-4 text-white placeholder-gray-400 focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 focus:outline-none transition-all duration-300"
                  placeholder="Sua senha"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">
                Tipo de usuário
              </label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select 
                  className="w-full bg-gymGray-800/50 border border-gymGray-600 rounded-xl pl-12 pr-4 py-4 text-white focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 focus:outline-none transition-all duration-300 appearance-none"
                  {...register('role')}
                >
                  <option value="student">Aluno</option>
                  <option value="teacher">Professor</option>
                </select>
              </div>
              {errors.role && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            <div className="flex justify-between items-center">
              <Link
                href="/reset-password"
                className="text-lime-400 hover:text-lime-300 font-medium text-sm transition-colors duration-200"
              >
                Esqueci minha senha
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold py-4 px-6 rounded-xl hover:from-lime-400 hover:to-lime-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 shadow-lg shadow-lime-500/25 flex items-center justify-center gap-3"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
              ) : (
                <>
                  <FiLogIn className="w-5 h-5" />
                  Entrar
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-400 mb-4">
              Não tem uma conta?{' '}
              <Link href="/register" className="text-lime-400 hover:text-lime-300 font-semibold transition-colors duration-200">
                Cadastre-se gratuitamente
              </Link>
            </p>
          </div>
        </div>

        {/* Demo Section */}
        <div className="mt-8 bg-gradient-to-br from-gymGray-800/60 to-gymGray-700/60 backdrop-blur-sm rounded-2xl border border-gymGray-600/20 p-6">
          <div className="flex items-center justify-center mb-3">
            <FiZap className="w-5 h-5 text-lime-400 mr-2" />
            <span className="text-lime-400 font-bold">Modo Demo</span>
          </div>
          <p className="text-sm text-gray-300 text-center mb-3">
            Teste o aplicativo sem cadastro
          </p>
          <Link 
            href="/contas-teste" 
            className="block text-center text-lime-400 hover:text-lime-300 font-medium text-sm transition-colors duration-200"
          >
            Ver contas de teste disponíveis →
          </Link>
        </div>
      </div>
    </div>
  );
}