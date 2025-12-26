"use client";
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FiEye, FiEyeOff, FiLock, FiCheckCircle } from 'react-icons/fi';
import { supabase } from '@/lib/supabase';
import toast from 'react-hot-toast';

const schema = z.object({
  password: z.string().min(6, 'A nova senha deve ter pelo menos 6 caracteres'),
  confirmPassword: z.string()
}).refine((values) => values.password === values.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword']
});

type FormValues = z.infer<typeof schema>;

type RecoveryState = 'loading' | 'ready' | 'error' | 'success';

function UpdatePasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState<RecoveryState>('loading');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(schema)
  });

  useEffect(() => {
    let mounted = true;
    const initialiseSession = async () => {
      try {
        const code = searchParams?.get('code');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            throw error;
          }
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          throw new Error('Sessão de recuperação inválida ou expirada.');
        }

        if (mounted) {
          setState('ready');
        }
      } catch (error) {
        console.error('Erro ao validar recuperação de senha:', error);
        if (mounted) {
          setState('error');
        }
      }
    };

    void initialiseSession();

    return () => {
      mounted = false;
    };
  }, [searchParams]);

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: values.password });
      if (error) {
        throw error;
      }

      await supabase.auth.signOut();
      toast.success('Senha atualizada com sucesso!');
      setState('success');
      reset();
    } catch (error) {
      console.error('Erro ao atualizar senha:', error);
      toast.error('Não foi possível redefinir a senha. Solicite um novo link.');
      setState('ready');
    }
    setSubmitting(false);
  };

  if (state === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gymDark text-gray-200">
        <div className="space-y-2 text-center">
          <div className="w-10 h-10 border-2 border-lime-500/60 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>Validando link de recuperação...</p>
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gymDark px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-lime-500">Razolli Fit</h1>
            <p className="text-gray-300 mt-2">Link inválido ou expirado</p>
          </div>

          <div className="bg-gymGray p-6 rounded-lg">
            <p className="text-gray-300">
              O link de recuperação não é válido ou já foi utilizado. Solicite um novo link para redefinir sua senha.
            </p>
          </div>

          <Link href="/reset-password" className="btn-primary inline-block">
            Solicitar novo link
          </Link>
        </div>
      </div>
    );
  }

  if (state === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gymDark px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="flex flex-col items-center space-y-3">
            <FiCheckCircle className="w-12 h-12 text-lime-500" />
            <h1 className="text-3xl font-bold text-white">Senha redefinida!</h1>
            <p className="text-gray-300">
              Sua senha foi atualizada. Faça login novamente com as novas credenciais.
            </p>
          </div>
          <Link href="/login" className="btn-primary inline-flex items-center gap-2 justify-center">
            Ir para o login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gymDark px-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-lime-500">Razolli Fit</h1>
          <p className="text-gray-300 mt-2">Definir nova senha</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nova senha</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="input pl-10 pr-12"
                placeholder="Digite a nova senha"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Confirmar senha</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type={showConfirmation ? 'text' : 'password'}
                className="input pl-10 pr-12"
                placeholder="Repita a nova senha"
                {...register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmation(!showConfirmation)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                title={showConfirmation ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showConfirmation ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={submitting}
          >
            {submitting ? 'Redefinindo...' : 'Redefinir senha'}
          </button>
        </form>

        <div className="text-center text-sm text-gray-300">
          Problemas com o link?{' '}
          <Link href="/reset-password" className="text-lime-500 hover:underline">
            Solicitar novo
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark">
        <div className="text-white">Carregando...</div>
      </div>
    }>
      <UpdatePasswordContent />
    </Suspense>
  );
}
