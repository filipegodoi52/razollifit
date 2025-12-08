"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import toast from 'react-hot-toast';

const resetSchema = z.object({
  email: z.string().email('Email inválido')
});

type ResetForm = z.infer<typeof resetSchema>;

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema)
  });

  const onSubmit = async (data: ResetForm) => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, data.email);
      setSent(true);
      toast.success('Email de recuperação enviado!');
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        toast.error('Email não encontrado');
      } else {
        toast.error('Erro ao enviar email. Tente novamente');
      }
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gymDark px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-lime-500">FitCoach Pro</h1>
            <p className="text-gray-300 mt-2">Email enviado!</p>
          </div>

          <div className="bg-gymGray p-6 rounded-lg">
            <p className="text-gray-300">
              Enviamos um link de recuperação para seu email. 
              Verifique sua caixa de entrada (e spam) e siga as instruções.
            </p>
          </div>

          <Link href="/login" className="btn-primary inline-block">
            Voltar para login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gymDark px-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-lime-500">FitCoach Pro</h1>
          <p className="text-gray-300 mt-2">Recuperar senha</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              className="input"
              placeholder="seu@email.com"
              {...register('email')}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Enviando...' : 'Enviar link de recuperação'}
          </button>
        </form>

        <div className="text-center text-sm text-gray-300">
          Lembrou da senha?{' '}
          <Link href="/login" className="text-lime-500 hover:underline">
            Entrar
          </Link>
        </div>
      </div>
    </div>
  );
}