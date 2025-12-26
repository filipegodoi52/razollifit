'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthProvider';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn, FiZap } from 'react-icons/fi';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login } = useAuth();
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const session = await login(data.email, data.password);
      toast.success('Login realizado com sucesso!');
      router.push(session.role === 'teacher' ? '/teacher' : '/student');
    } catch (error: any) {
      toast.error(error?.message || 'Credenciais inválidas. Tente novamente.');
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
          <Link href="/" className="inline-block mb-6">
            <Image 
              src="/Diego Razolli Fit.png" 
              alt="Razolli Fit" 
              width={220} 
              height={80}
              className="mx-auto object-contain hover:scale-105 transition-transform duration-300"
              priority
            />
          </Link>
          
          <h2 className="text-3xl font-bold text-white mb-3">Bem-vindo de volta!</h2>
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

        </div>

        <div className="mt-8 bg-gradient-to-br from-gymGray-800/60 to-gymGray-700/60 backdrop-blur-sm rounded-2xl border border-gymGray-600/20 p-6">
          <div className="flex items-center justify-center mb-3">
            <FiZap className="w-5 h-5 text-lime-400 mr-2" />
            <span className="text-lime-400 font-bold">Acesso rápido</span>
          </div>
          <p className="text-sm text-gray-300 text-center">
            Professor padrão:
            <br />
            <span className="font-semibold text-white">diego@razollifit.com</span> · Senha <span className="font-semibold text-white">123456</span>
          </p>
        </div>
      </div>
    </div>
  );
}